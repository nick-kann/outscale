"""Exact solver for the commercial OUTSCALE Team Draft balance experiments."""

import argparse
import json
import math
import random
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
from time import perf_counter


# src/team-draft/team.js uses these fit units for the current public draft.
FIT_UNITS = (0, 20, 40, 60, 80, 90, 95, 100)
PHASE_CAP = 150
CLEAR_SCORE = 120
NEAR = 10
SUBSTITUTE = 13


@lru_cache(maxsize=1024)
def _shares(weighted_units, max_rank):
    # 10 tenths / (20 fit units * 2 weight divisor), then 1/8 per backup.
    divisors = (4 * 8**rank for rank in range(max_rank))
    return tuple((weighted_units + divisor // 2) // divisor for divisor in divisors)


def _phase_groups(prices, weighted_fits, budget):
    """Enumerate all affordable groups in fit order, carrying the rank forward."""
    max_rank = min(len(prices), budget // min(prices, default=1))
    cards = [(1 << index, prices[index], _shares(weighted_fits[index], max_rank))
             for index in sorted(range(len(prices)), key=weighted_fits.__getitem__, reverse=True)
             if prices[index] <= budget]
    groups = [(0, 0, 0)]
    size = len(cards)

    def visit(start, cost, mask, score, rank):
        for index in range(start, size):
            bit, price, shares = cards[index]
            new_cost = cost + price
            if new_cost <= budget:
                new_mask = mask | bit
                new_score = min(PHASE_CAP, score + shares[rank])
                groups.append((new_score, new_cost, new_mask))
                visit(index + 1, new_cost, new_mask, new_score, rank + 1)

    visit(0, 0, 0, 0, 0)
    return groups


def solve(prices, ratings, phases, budget):
    """Return exact scores and lineup statistics in tenths, with shop-index masks.

    ``phases`` is [opening A, opening B, middle, finale], in the seven-stat order.
    Each assignment counts once at the higher of its two opening scores.
    ``scores`` contains independent opening maxima. ``og_scores`` contains the
    maximum for each opening among assignments where it strictly beats the other.
    """
    if (len(prices) != len(ratings) or any(price < 1 for price in prices)
            or len(phases) != 4 or budget < 0):
        raise ValueError("Expected matching shop prices and ratings, four phases, and a nonnegative budget")

    if len(prices) >= 3:
        # Any group above this cost leaves one phase empty. If two phases
        # cannot reach the reported scores or masks, avoid enumerating it.
        group_budget = max(0, budget - sum(sorted(prices)[:2]))
        covered = _solve(prices, ratings, phases, budget, group_budget)
        empty_phase_bound = 2 * PHASE_CAP
        if covered["best"] - SUBSTITUTE > empty_phase_bound and min(covered["og_scores"]) > empty_phase_bound:
            return covered
    return _solve(prices, ratings, phases, budget, budget)


def _solve(prices, ratings, phases, budget, group_budget):
    groups = [
        _phase_groups(prices, [sum(weight * FIT_UNITS[rating] for weight, rating in zip(weights, card, strict=True))
                              for card in ratings], group_budget)
        for weights in phases
    ]
    alternate = {mask: score for score, _, mask in groups[1]}
    openings = sorted(
        ((max(score, alternate[mask]), cost, mask, score, alternate[mask]) for score, cost, mask in groups[0]),
        key=lambda group: (-group[0], group[1]),
    )
    finales = sorted(groups[3], key=lambda group: (-group[0], group[1]))
    finales_by_budget = [tuple(group for group in finales if group[1] <= limit) for limit in range(budget + 1)]
    best_finale = [groups[0][0] for groups in finales_by_budget]
    middles_by_budget = [
        sorted(((score + best_finale[limit - cost], score, cost, mask)
                for score, cost, mask in groups[2] if cost <= limit), reverse=True)
        for limit in range(budget + 1)
    ]

    full_mask = (1 << len(prices)) - 1
    cheap_mask = sum(1 << index for index, price in enumerate(prices) if price <= 3)
    premium_mask = sum(1 << index for index, price in enumerate(prices) if price >= 6)
    histogram = [0] * (3 * PHASE_CAP + 1)
    unions = [0] * len(histogram)
    intersections = [full_mask] * len(histogram)
    green_intersections = [full_mask] * len(histogram)
    affordable = [False] * len(histogram)
    premium = [False] * len(histogram)
    solo = [False] * len(histogram)
    cheap_pair = [False] * len(histogram)

    best = -1
    primary_best = alternate_best = 0
    primary_win = alternate_win = 0
    sample = (0, 0, 0)
    sample_opening = 0
    green = False
    for opening_score, cost_a, mask_a, score_a, score_b in openings:
        # Keep every possible near-best score and every possible improvement to
        # an opening's individual maxima, even when it trails overall.
        required = min(best - SUBSTITUTE - opening_score, primary_best - score_a + 1, alternate_best - score_b + 1)
        if score_a != score_b:
            prior_win = primary_win if score_a > score_b else alternate_win
            required = min(required, prior_win - opening_score + 1)

        remaining = budget - cost_a
        for shared_upper, middle_score, cost_b, mask_b in middles_by_budget[remaining]:
            if shared_upper < required:
                break
            if mask_a & mask_b:
                continue
            used = mask_a | mask_b
            for finale_score, _, mask_c in finales_by_budget[remaining - cost_b]:
                shared = middle_score + finale_score
                if shared < required:
                    break
                if mask_c & used or not (used | mask_c):
                    continue

                primary = score_a + shared
                secondary = score_b + shared
                primary_best = max(primary_best, primary)
                alternate_best = max(alternate_best, secondary)
                if primary > secondary:
                    primary_win = max(primary_win, primary)
                elif secondary > primary:
                    alternate_win = max(alternate_win, secondary)

                total = opening_score + shared
                if total < best - SUBSTITUTE:
                    continue
                mask = used | mask_c
                histogram[total] += 1
                unions[total] |= mask
                intersections[total] &= mask
                if mask & premium_mask:
                    premium[total] = True
                else:
                    affordable[total] = True
                solo[total] |= bool(mask_a and mask_b and mask_c and mask.bit_count() == 3)
                if not cheap_pair[total]:
                    cheap_pair[total] = ((mask_a & cheap_mask).bit_count() >= 2
                                         or (mask_b & cheap_mask).bit_count() >= 2
                                         or (mask_c & cheap_mask).bit_count() >= 2)
                all_green = min(opening_score, middle_score, finale_score) >= CLEAR_SCORE
                if all_green:
                    green_intersections[total] &= mask
                if total > best or (total == best and all_green and not green):
                    best = total
                    green = all_green
                    sample = (mask_a, mask_b, mask_c)
                    sample_opening = int(score_b > score_a)

    best = max(0, best)
    near_start = max(0, best - NEAR)
    substitute_start = max(0, best - SUBSTITUTE)
    any_mask = 0
    all_mask = all_mask_13 = green_all_mask_13 = full_mask if histogram[best] else 0
    for score in range(substitute_start, best + 1):
        all_mask_13 &= intersections[score]
        green_all_mask_13 &= green_intersections[score]
        if score >= near_start:
            any_mask |= unions[score]
            all_mask &= intersections[score]

    return {
        "best": best,
        "green": green,
        "gap": abs(primary_best - alternate_best),
        "ties": histogram[best],
        "near": sum(histogram[near_start:best + 1]),
        "any_mask": any_mask,
        "all_mask": all_mask,
        "all_mask_13": all_mask_13,
        "green_all_mask_13": green_all_mask_13,
        "optimal_mask": unions[best],
        "scores": (primary_best, alternate_best),
        "og_scores": (primary_win, alternate_win),
        "og_gap": best - min(primary_win, alternate_win),
        "lineup": sample,
        "opening": sample_opening,
        "affordable": any(affordable[near_start:best + 1]),
        "premium": any(premium[near_start:best + 1]),
        "substitute": not all_mask_13,
        "solo": any(solo[near_start:best + 1]),
        "cheap_pair": any(cheap_pair[near_start:best + 1]),
    }


def score_team(prices, ratings, phases, budget, assignments, opening):
    """Direct scorer for verification, accepting three groups of shop indices."""
    picks = tuple(card for group in assignments for card in group)
    if (opening not in (0, 1) or len(assignments) != 3 or not picks
            or len(set(picks)) != len(picks) or any(not 0 <= card < len(prices) for card in picks)
            or sum(prices[card] for card in picks) > budget):
        return None

    fit = (0, 1, 2, 3, 4, 4.5, 4.75, 5)
    scores = []
    for group, weights in zip(assignments, (phases[opening], phases[2], phases[3]), strict=True):
        fits = sorted((sum(weight * fit[rating] for weight, rating in zip(weights, ratings[card], strict=True)) / 2
                       for card in group), reverse=True)
        contributions = (math.floor(10 * value / 8**rank + 0.5) for rank, value in enumerate(fits))
        scores.append(min(150, sum(contributions)))
    return tuple(scores)


def _exhaustive(prices, ratings, phases, budget):
    """Visit every legal nonempty assignment and score both approaches directly."""
    groups = ([], [], [])
    records = defaultdict(list)
    clear_records = defaultdict(list)
    maxima = [0, 0]
    strict_maxima = [0, 0]
    best = 0
    count = 0
    green = False

    def walk(start, remaining):
        nonlocal best, count, green
        for card in range(start, len(prices)):
            price = prices[card]
            if price > remaining:
                continue
            for group in groups:
                group.append(card)
                scores = [score_team(prices, ratings, phases, budget, groups, opening) for opening in (0, 1)]
                totals = tuple(map(sum, scores))
                count += 1
                total = max(totals)
                for index, score in enumerate(totals):
                    maxima[index] = max(maxima[index], score)
                    if score > totals[1 - index]:
                        strict_maxima[index] = max(strict_maxima[index], score)
                clears = any(score == total and all(value >= 120 for value in phase_scores)
                             for score, phase_scores in zip(totals, scores))
                if total > best:
                    best, green = total, clears
                elif total == best:
                    green |= clears
                if total >= best - 13:
                    records[total].append(tuple(tuple(group) for group in groups))
                    if clears:
                        clear_records[total].append(records[total][-1])
                walk(card + 1, remaining - price)
                group.pop()

    walk(0, budget)
    optimal = records[best]
    nearest = [groups for total in range(best - 10, best + 1) for groups in records[total]]
    substitutes = [groups for total in range(best - 13, best + 1) for groups in records[total]]

    def draft_sets(lineups):
        return [set(card for group in lineup for card in group) for lineup in lineups]

    def bitmask(cards):
        return sum(1 << card for card in cards)

    near_sets = draft_sets(nearest)
    substitute_sets = draft_sets(substitutes)
    clear_sets = draft_sets(lineup for score in range(best - 13, best + 1) for lineup in clear_records[score])
    forced = bitmask(set.intersection(*substitute_sets)) if substitute_sets else 0
    return {
        "best": best,
        "green": green,
        "gap": abs(maxima[0] - maxima[1]),
        "ties": len(optimal),
        "near": len(nearest),
        "any_mask": bitmask(set.union(set(), *near_sets)),
        "all_mask": bitmask(set.intersection(*near_sets)) if near_sets else 0,
        "all_mask_13": forced,
        "green_all_mask_13": bitmask(set(range(len(prices))).intersection(*clear_sets)) if count else 0,
        "optimal_mask": bitmask(set.union(set(), *draft_sets(optimal))),
        "scores": tuple(maxima),
        "og_scores": tuple(strict_maxima),
        "og_gap": best - min(strict_maxima),
        "affordable": any(all(prices[card] < 6 for card in draft) for draft in near_sets),
        "premium": any(any(prices[card] >= 6 for card in draft) for draft in near_sets),
        "substitute": not forced,
        "solo": any(all(len(group) == 1 for group in lineup) for lineup in nearest),
        "cheap_pair": any(sum(prices[card] <= 3 for card in group) >= 2 for lineup in nearest for group in lineup),
    }, count


def _default_fixtures():
    directory = Path(__file__).resolve().parent
    roster = json.loads((directory.parent / "roster.json").read_text())
    ratings = json.loads((directory.parent / "ratings-v5.json").read_text())["ratings"]
    encounters = json.loads((directory / "encounters.json").read_text())
    encounters = {encounter["id"]: encounter for encounter in encounters}
    all_cards = [card for batch in roster.values() if isinstance(batch, list) for card in batch]
    rng = random.Random(20261223)

    def fixture(name, shop, encounter, budget):
        return {"name": name, "prices": [card["price"] for card in shop],
                "ratings": [ratings[card["id"]] for card in shop], "phases": encounter["phases"], "budget": budget}

    yield fixture("first 18, Kraken", roster["first"], encounters["kraken"], 12)
    for budget, encounter_id in ((13, "eclipse"), (14, "leviathan")):
        encounter = encounters[encounter_id]
        shop = []
        for count, tier in ((8, (2, 3)), (6, (4, 5)), (4, (6, 7))):
            eligible = [card for card in all_cards if card["price"] in tier and card["id"] != encounter["id"]]
            shop.extend(rng.sample(eligible, count))
        rng.shuffle(shop)
        yield fixture(f"mixed 18, {encounter['id']}", shop, encounter, budget)

    tied = fixture("identical openings", roster["first"][:5], encounters["kraken"], 12)
    tied["phases"] = tied["phases"].copy()
    tied["phases"][1] = tied["phases"][0]
    yield tied


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", nargs="?", const="", metavar="FIXTURES",
                        help="compare both openings with exhaustive scoring; optionally supply a JSON array of cases")
    args = parser.parse_args()
    if args.verify is None:
        parser.error("provide --verify to run the exhaustive comparison")

    cases = json.loads(Path(args.verify).read_text()) if args.verify else _default_fixtures()
    for case in cases:
        inputs = {key: case[key] for key in ("prices", "ratings", "phases", "budget")}
        start = perf_counter()
        optimized = solve(**inputs)
        elapsed = perf_counter() - start
        exhaustive, count = _exhaustive(**inputs)
        differences = {key: (optimized[key], value) for key, value in exhaustive.items() if optimized[key] != value}
        if differences:
            raise AssertionError(f"{case['name']}: optimized and exhaustive results differ: {differences}")
        if count:
            picks = [[index for index in range(len(inputs["prices"])) if mask & (1 << index)]
                     for mask in optimized["lineup"]]
            scores = score_team(**inputs, assignments=picks, opening=optimized["opening"])
            if sum(scores) != optimized["best"] or (min(scores) >= 120) != optimized["green"]:
                raise AssertionError(f"{case['name']}: incorrect optimum reveal: {scores}")
        print(f"{case['name']} (${inputs['budget']}) | {count:,} assignments × 2 openings | "
              f"opening maxima {optimized['scores'][0] / 10:g} / {optimized['scores'][1] / 10:g} | "
              f"{elapsed * 1000:.1f} ms optimized", flush=True)


if __name__ == "__main__":
    main()
