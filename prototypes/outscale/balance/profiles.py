"""Audit roster ratings and matched, single-recruit phase choices."""

import argparse
import json
from itertools import combinations
from pathlib import Path
from random import Random
from statistics import correlation, mean

from calendar_audit import load_inputs
from solver import CLEAR_SCORE, FIT_UNITS


ROOT = Path(__file__).resolve().parents[1]
TIERS = ((2, 3, 8), (4, 5, 6), (6, 7, 4))
PHASE_NAMES = ("1A", "1B", "2", "3")
MATCHUPS = (("holmes", "napoleon"), ("piper", "rapunzel"), ("nightingale", "rapunzel"),
            ("earhart", "robin"), ("joan", "mulan"), ("tin", "arthur"),
            ("beowulf", "achilles"), ("pegasus", "bigfoot"))


def load(path):
    return json.loads(path.read_text())


def tiers(cards):
    return [[card for card in cards if low <= card["price"] <= high] for low, high, _ in TIERS]


def fit(ratings, weights):
    units = sum(FIT_UNITS[value] * weight for value, weight in zip(ratings, weights, strict=True))
    return (units + 2) // 4  # Divide by 20 for fit units and by two for weights, then round to tenths.


def best_choices(shop, scores):
    best = max(scores[card] for card in shop)
    return {card for card in shop if scores[card] == best}


def dominates(card, other, ratings):
    a, b = (ratings[entry["id"]] for entry in (card, other))
    return (card["price"] <= other["price"] and all(x >= y for x, y in zip(a, b, strict=True))
            and (card["price"] < other["price"] or a != b))


def audit_ratings(stats, ratings, cards, intelligence, tactics):
    print("Intelligence–Tactics Pearson correlation and tier density (mean / count at 5+)")
    for group in [cards, *tiers(cards)]:
        rows = [ratings[card["id"]] for card in group]
        columns = list(zip(*rows, strict=True))
        prices = sorted({card["price"] for card in group})
        label = "all" if group is cards else "$%s–$%s" % (prices[0], prices[-1])
        density = "  ".join(f"{stat} {mean(values):.2f}/{sum(x >= 5 for x in values)}"
                            for stat, values in zip(stats, columns, strict=True))
        r = correlation(columns[intelligence], columns[tactics])
        print(f"  {label} ({len(group)}), r={r:+.3f}  {density}")

    duplicate_pairs = [(a["id"], b["id"]) for a, b in combinations(cards, 2)
                       if ratings[a["id"]] == ratings[b["id"]]]
    print(f"Identical seven-stat profiles ({len(duplicate_pairs)} pairs): {duplicate_pairs}")
    print("Dominated cards and all alternatives at equal or lower price")
    dominated = 0
    for card in cards:
        alternatives = [other["id"] for other in cards if dominates(other, card, ratings)]
        if alternatives:
            print("  %s ($%s): %s" % (card["name"], card["price"], ", ".join(alternatives)))
            dominated += 1
    print(f"Dominated: {dominated}/{len(cards)}")


def audit_fixtures(fixtures, cards, ratings, stats, intelligence, tactics, seed, draws):
    totals = [[0, 0, 0] for _ in TIERS]
    all_weights = [weights for fixture in fixtures for weights in fixture["phases"]]
    print("Phase coverage (phases using stat / weight dots)")
    print("  " + "  ".join(f"{stat} {sum(w > 0 for w in column)}/{sum(column)}"
                           for stat, column in zip(stats, zip(*all_weights, strict=True), strict=True)))
    print("Solo leads that clear (12+) by tier; matched shop swaps of Intelligence and Tactics")
    for fixture in fixtures:
        boss = fixture.get("boss", fixture["id"])
        groups = [[card["id"] for card in group if card["id"] != boss] for group in tiers(cards)]
        rng = Random(f"{seed}:{fixture['id']}")
        shops = [[rng.sample(group, count) for group, (_, _, count) in zip(groups, TIERS, strict=True)]
                 for _ in range(draws)]
        for phase, weights in zip(PHASE_NAMES, fixture["phases"], strict=True):
            original = {card: fit(row, weights) for card, row in ratings.items()}
            coverage = [sum(original[card] >= CLEAR_SCORE for card in group) for group in groups]
            leaders = ["/".join(sorted(best_choices(group, original))) for group in groups]
            print(f"  {fixture['id']} {phase}: {'/'.join(map(str, coverage))}; "
                  f"tier leaders {' | '.join(leaders)}")
            if bool(weights[intelligence]) == bool(weights[tactics]):
                continue
            swapped = weights.copy()
            swapped[intelligence], swapped[tactics] = weights[tactics], weights[intelligence]
            alternate = {card: fit(row, swapped) for card, row in ratings.items()}
            for groups_in_shop in shops:
                for group, tally in zip(groups_in_shop, totals, strict=True):
                    a, b = best_choices(group, original), best_choices(group, alternate)
                    tally[0] += a != b
                    tally[1] += a.isdisjoint(b)
                    tally[2] += 1
    for (low, high, _), (changed, disjoint, count) in zip(TIERS, totals, strict=True):
        print("  $%s–$%s: changed %s/%s, disjoint %s/%s" %
              (low, high, changed, count, disjoint, count))


def audit_matchups(fixtures, cards, ratings):
    names = {card["id"]: card["name"] for card in cards}
    print("Same-price specialist matchups, largest advantage for each side")
    for first, second in MATCHUPS:
        results = []
        for fixture in fixtures:
            for job, weights in zip(fixture["jobs"], fixture["phases"], strict=True):
                a, b = fit(ratings[first], weights), fit(ratings[second], weights)
                results.append((a - b, a, b, fixture["id"], job))
        print(f"  {names[first]} vs {names[second]}")
        for _, a, b, encounter, job in (max(results), min(results)):
            print(f"    {encounter}, {job}: {a / 10:.1f}–{b / 10:.1f}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ratings", type=Path)
    parser.add_argument("--draws", type=int, default=365, help="Unscreened shops per fixture")
    parser.add_argument("--seed", type=int, default=2027)
    args = parser.parse_args()
    roster, _, _, versions = load_inputs([args.ratings])
    cards = list(roster.values())
    model = load(args.ratings)
    stats, ratings = model["stats"], versions[model["version"]]
    fixtures = load(ROOT / "balance" / "encounters.json")
    stat_keys = [stat.lower() for stat in stats]
    intelligence, tactics = (stat_keys.index(name) for name in ("intelligence", "tactics"))
    print(f"{model['version']}, {args.draws} matched shops per fixture, random seed {args.seed}")
    audit_ratings(stats, ratings, cards, intelligence, tactics)
    audit_fixtures(fixtures, cards, ratings, stats, intelligence, tactics, args.seed, args.draws)
    audit_matchups(fixtures, cards, ratings)


if __name__ == "__main__":
    main()
