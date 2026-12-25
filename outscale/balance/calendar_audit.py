"""Measure prototype ratings against matched, unscreened OUTSCALE shops."""

import argparse
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import date, timedelta
import json
from pathlib import Path
import random
from statistics import median
from time import perf_counter

from solver import solve


HERE = Path(__file__).resolve().parent
STAT_ORDER = ("power", "speed", "defense", "skill", "intelligence", "tactics", "support")
SUITES = {"training": (date(2027, 1, 1), 365), "holdout": (date(2029, 1, 1), 120),
          "fresh": (date(2030, 1, 1), 120)}
TIER_SIZES = {"cheap": 8, "mid": 6, "premium": 4}
SCREENS = ("green", "score", "approach", "ties", "near", "substitute")


@dataclass(frozen=True)
class Board:
    day: str
    encounter: str
    budget: int
    cards: tuple


def read_json(path):
    return json.loads(path.read_text())


def tier(price):
    if price <= 3:
        return "cheap"
    if price <= 5:
        return "mid"
    return "premium"


def load_inputs(rating_paths):
    models = [read_json(path) for path in rating_paths]
    # The first four rating files predate explicit roster versions.
    versions = {model.get("rosterVersion", "proposal-4") for model in models}
    if len(versions) != 1:
        raise ValueError("Matched shops require a single roster version. Screen different rosters separately.")
    historical = versions == {"proposal-4"}
    roster_data = read_json(HERE / "roster-v4.json" if historical else HERE.parent / "roster.json")
    if roster_data["version"] not in versions:
        raise ValueError("No matching roster for these ratings")
    first = [card["id"] for card in roster_data["first"]]
    recruits = [card for group, cards in roster_data.items() if group != "version" for card in cards]
    roster = {card["id"]: card for card in recruits}
    if len(recruits) != 72 or len(roster) != 72 or len(first) != 18:
        raise ValueError("Expected 72 unique recruits with 18 in the first shop")
    if any(type(card["price"]) is not int or not 2 <= card["price"] <= 7 for card in recruits):
        raise ValueError("Recruit prices must be integers from 2 to 7")
    if Counter(tier(card["price"]) for card in recruits) != {
        name: size * 4 for name, size in TIER_SIZES.items()
    }:
        raise ValueError("Expected 32 cheap, 24 mid and 16 premium recruits")
    if Counter(tier(roster[key]["price"]) for key in first) != TIER_SIZES:
        raise ValueError("Expected an 8/6/4 first shop")

    encounter_data = read_json(HERE / "encounters.json")
    if not historical and any(e.get("bossOnly") and e["id"] in roster for e in encounter_data):
        raise ValueError("Boss-only characters cannot be recruits")
    encounters = {entry["id"]: entry["phases"] for entry in encounter_data}
    if len(encounters) != len(encounter_data) or "kraken" not in encounters:
        raise ValueError("Expected unique encounter IDs including kraken")
    for key, phases in encounters.items():
        if len(phases) != 4 or any(
            len(weights) != len(STAT_ORDER)
            or any(type(weight) is not int or weight < 0 for weight in weights)
            or sorted(weight for weight in weights if weight) not in ([3, 3], [1, 2, 3], [2, 2, 2])
            for weights in phases
        ):
            raise ValueError(f"{key} needs two opening phases, a middle and a finale with valid weights")

    ratings = {}
    for path, data in zip(rating_paths, models, strict=True):
        version = data["version"]
        if version in ratings:
            raise ValueError(f"Repeated ratings version {version}")
        if tuple(name.casefold() for name in data["stats"]) != STAT_ORDER:
            raise ValueError(f"Unexpected stat order in {path}")
        if data["ratings"].keys() != roster.keys() or any(
            len(values) != len(STAT_ORDER)
            or any(type(value) is not int or not 1 <= value <= 7 for value in values)
            for values in data["ratings"].values()
        ):
            raise ValueError(f"Expected seven 1–7 ratings for every recruit in {path}")
        ratings[version] = data["ratings"]
    return roster, first, encounters, ratings


def shuffled_cycles(items, rng):
    while True:
        cycle = list(items)
        rng.shuffle(cycle)
        yield from cycle


def reachable_budget(roster, cards, preferred):
    """OG allows underspending, but a shop must permit exact spend without premium cards."""
    reachable = {0}
    for key in cards:
        price = roster[key]["price"]
        if price <= 5:
            reachable |= {cost + price for cost in reachable if cost + price <= 14}
    return next(value for value in (preferred, 12, 13, 14) if value in reachable)


def generate_calendar(roster, encounters, start, count, seed):
    rotation = random.Random(f"outscale-calendar-v1:{start}:{seed}:shop")
    bosses = shuffled_cycles(encounters, random.Random(f"outscale-calendar-v1:{start}:{seed}:boss"))
    budgets = shuffled_cycles((12, 13, 14), random.Random(f"outscale-calendar-v1:{start}:{seed}:budget"))
    pool = {name: [key for key, card in roster.items() if tier(card["price"]) == name]
            for name in TIER_SIZES}
    last_seen = {}
    appearances = Counter()
    yesterday = set()
    two_days_ago = set()
    for offset in range(count):
        boss = next(bosses)
        budget = next(budgets)
        shop = []
        repeats = 0
        for name, size in TIER_SIZES.items():
            eligible = [
                key for key in pool[name]
                if key != boss and key not in (yesterday & two_days_ago)
            ]
            most_seen = max(appearances[key] for key in pool[name])
            for _ in range(size):
                choices = [key for key in eligible if repeats < 2 or key not in yesterday]
                weights = []
                for key in choices:
                    age = offset - last_seen.get(key, -7)
                    recency = 0.25 if age == 1 else 1 + min(age, 7) / 2
                    if age >= 7:
                        recency *= 4
                    weights.append(recency * (1 + (most_seen - appearances[key]) / 2))
                pick = rotation.choices(choices, weights=weights)[0]
                eligible.remove(pick)
                shop.append(pick)
                repeats += pick in yesterday

        budget = reachable_budget(roster, shop, budget)
        for key in shop:
            appearances[key] += 1
            last_seen[key] = offset
        two_days_ago, yesterday = yesterday, set(shop)
        yield Board(str(start + timedelta(days=offset)), boss, budget, tuple(shop))


def spread(values):
    return {"min": min(values), "median": median(values), "max": max(values)}


def rotation_summary(boards, roster):
    shops = [set(board.cards) for board in boards]
    appearances = Counter(key for board in boards for key in board.cards)
    overlap = [len(first & second) for first, second in zip(shops, shops[1:])]
    coverage = [len(set.union(*shops[index - 6:index + 1])) for index in range(6, len(shops))]
    excluded = Counter(board.encounter for board in boards)
    return {
        "repeat_counts": dict(sorted(Counter(overlap).items())),
        "mean_repeats": round(sum(overlap) / len(overlap), 3) if overlap else None,
        "independent_uniform_mean_repeats": 4.5,
        "three_day_streaks": sum(len(a & b & c) for a, b, c in zip(shops, shops[1:], shops[2:])),
        "recruits_seen": len(appearances),
        "seven_day_windows": len(coverage),
        "seven_day_full_roster": coverage.count(len(roster)),
        "seven_day_roster_coverage": spread(coverage) if coverage else None,
        "prices": dict(sorted(Counter(roster[key]["price"] for board in boards for key in board.cards).items())),
        "by_tier": {
            name: spread([appearances[key] for key, card in roster.items() if tier(card["price"]) == name])
            for name in TIER_SIZES
        },
        "cards": {
            key: {"name": card["name"], "price": card["price"],
                  "seen": appearances[key], "eligible_days": len(boards) - excluded[key]}
            for key, card in roster.items()
        },
    }


def misses(result, *, green_replacements=False, near_limit=10):
    required = result["green_all_mask_13" if green_replacements else "all_mask_13"]
    return tuple(name for name, failed in zip(SCREENS, (
        not result["green"], result["best"] < 380, result["og_gap"] > 15,
        result["ties"] > 3, result["near"] > near_limit, bool(required),
    )) if failed)


def evaluate(board, roster, encounters, ratings):
    return solve(
        [roster[key]["price"] for key in board.cards],
        [ratings[key] for key in board.cards],
        encounters[board.encounter],
        board.budget,
    )


def summarize(results, *, green_replacements=False):
    failures = [misses(result, green_replacements=green_replacements) for result in results]
    miss_counts = Counter(name for failure in failures for name in failure)
    failure_patterns = Counter("+".join(failure) for failure in failures if failure)
    return {
        "days": len(results),
        "best": spread([result["best"] for result in results]),
        "gap": spread([result["gap"] for result in results]),
        "og_gap": spread([result["og_gap"] for result in results]),
        "ties": spread([result["ties"] for result in results]),
        "near": spread([result["near"] for result in results]),
        "opening_wins": {
            "primary": sum(a > b for a, b in (result["scores"] for result in results)),
            "alternate": sum(a < b for a, b in (result["scores"] for result in results)),
            "tied": sum(a == b for a, b in (result["scores"] for result in results)),
        },
        "literal_gap_over_limit": sum(result["gap"] > 15 for result in results),
        "pass_core": sum(not set(failure).difference({"substitute"}) for failure in failures),
        "pass_all": failures.count(()),
        "misses": {name: miss_counts[name] for name in SCREENS},
        "common_misses": dict(failure_patterns.most_common(5)),
        "affordable": sum(result["affordable"] for result in results),
        "premium": sum(result["premium"] for result in results),
        "both_affordable_and_premium": sum(result["affordable"] and result["premium"] for result in results),
        "solo": sum(result["solo"] for result in results),
        "cheap_pair": sum(result["cheap_pair"] for result in results),
        "both_solo_and_cheap_pair": sum(result["solo"] and result["cheap_pair"] for result in results),
        "must_pick_instances": sum(result["all_mask"].bit_count() for result in results),
    }


def card_summary(boards, results, roster):
    card_counts = {key: Counter() for key in roster}
    masks = {
        "near": "any_mask", "forced": "all_mask", "optimal": "optimal_mask",
        "forced_within_13": "all_mask_13",
    }
    for board, result in zip(boards, results):
        for index, key in enumerate(board.cards):
            card_counts[key]["seen"] += 1
            for name, mask in masks.items():
                card_counts[key][name] += bool(result[mask] & (1 << index))
    report = {}
    for key, counts in card_counts.items():
        seen = counts["seen"]
        report[key] = {"seen": seen}
        for name in masks:
            report[key][name] = counts[name]
            report[key][f"{name}_pct"] = round(counts[name] * 100 / seen, 1) if seen else None
    return report


def describe_board(board, result):
    return {
        "day": board.day, "encounter": board.encounter, "budget": board.budget,
        "best": result["best"], "green": result["green"], "opening_scores": result["scores"],
        "og_opening_scores": result["og_scores"], "ties": result["ties"], "near": result["near"],
        "misses": misses(result),
        "best_opening": result["opening"] + 1,
        "best_assignment": [
            [key for index, key in enumerate(board.cards) if mask & (1 << index)]
            for mask in result["lineup"]
        ],
        "shop": board.cards,
    }


def audit_version(boards, fixed_boards, roster, encounters, ratings):
    results = [evaluate(board, roster, encounters, ratings) for board in boards]
    by_budget = defaultdict(list)
    by_encounter = defaultdict(list)
    for board, result in zip(boards, results):
        by_budget[board.budget].append(result)
        by_encounter[board.encounter].append(result)
    cards = card_summary(boards, results, roster)
    report = summarize(results)
    report.update({
        "by_budget": {key: summarize(group) for key, group in sorted(by_budget.items())},
        "by_encounter": {key: summarize(group) for key, group in sorted(by_encounter.items())},
        "cards": cards,
        "never_near": [key for key, card in cards.items() if not card["near"]],
        "at_least_25_pct_forced": [key for key, card in cards.items() if card["seen"] and 4 * card["forced"] >= card["seen"]],
        "at_least_10_pct_optimal": sum(10 * card["optimal"] >= card["seen"] > 0 for card in cards.values()),
        "lowest_best": [
            describe_board(boards[index], results[index])
            for index in sorted(range(len(boards)), key=lambda index: results[index]["best"])[:3]
        ],
        "kraken_first_shop": [
            describe_board(board, evaluate(board, roster, encounters, ratings)) for board in fixed_boards
        ],
    })
    return report, results


def matched(baseline, candidate):
    differences = [after["best"] - before["best"] for before, after in zip(baseline, candidate)]
    return {
        "best_delta": spread(differences),
        "best_rose": sum(delta > 0 for delta in differences),
        "best_fell": sum(delta < 0 for delta in differences),
        "best_or_optimal_cards_changed": sum(
            before["best"] != after["best"] or before["optimal_mask"] != after["optimal_mask"]
            for before, after in zip(baseline, candidate)
        ),
        "screen_pass_gained": sum(bool(misses(before)) and not misses(after)
                                  for before, after in zip(baseline, candidate)),
        "screen_pass_lost": sum(not misses(before) and bool(misses(after))
                                for before, after in zip(baseline, candidate)),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=SUITES, default="training")
    parser.add_argument("--days", type=int, help="Use the first N days of the selected suite")
    parser.add_argument("--seed", default="proposal-4")
    parser.add_argument("--ratings", nargs="+", type=Path, required=True, help="Ratings files, baseline first")
    parser.add_argument("--output", type=Path, help="Write a JSON report")
    args = parser.parse_args()
    start, default_count = SUITES[args.suite]
    count = args.days if args.days is not None else default_count
    if count < 1:
        parser.error("--days must be positive")

    roster, first, encounters, ratings = load_inputs(args.ratings)
    boards = list(generate_calendar(roster, encounters, start, count, args.seed))
    fixed_boards = [Board("first-shop", "kraken", budget, tuple(first)) for budget in (12, 13, 14)]
    report = {
        "suite": args.suite, "start": boards[0].day, "end": boards[-1].day, "days": count,
        "seed": args.seed, "rotation": rotation_summary(boards, roster), "versions": {},
        "matched": {},
    }
    baseline = None
    for version, version_ratings in ratings.items():
        started = perf_counter()
        summary, results = audit_version(boards, fixed_boards, roster, encounters, version_ratings)
        report["versions"][version] = summary
        if baseline is None:
            baseline = results
        else:
            report["matched"][version] = matched(baseline, results)
        print(
            f"{args.suite} {version}: {count} shops in {perf_counter() - started:.2f}s, "
            f"median {summary['best']['median'] / 10:.1f}, "
            f"green {count - summary['misses']['green']}, "
            f"core {summary['pass_core']}, full {summary['pass_all']}, "
            f"never near {len(summary['never_near'])}, misses {summary['misses']}",
            flush=True,
        )
    if args.output:
        args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
