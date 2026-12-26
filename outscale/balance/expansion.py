"""Test an offline expansion against Tides 2 without changing playable challenges."""
import argparse
from collections import Counter
from dataclasses import replace
from datetime import timedelta
import json
from pathlib import Path
from random import Random

import tides
from calendar_audit import Board, HERE, TIER_SIZES, card_summary, evaluate, misses, read_json, summarize, tier
from expansion_matched import load_recruits
from phase_roles import near_assignments
from solver import CLEAR_SCORE


def expand(roster, ratings, trial):
    roster, ratings = roster.copy(), ratings.copy()
    for card in trial["recruits"]:
        roster[card["id"]] = card
        ratings[card["id"]] = card["ratings"]
    assert len(roster) == 90
    for key, card in roster.items():
        for other, rival in roster.items():
            if key != other and card["price"] <= rival["price"]:
                assert any(a < b for a, b in zip(ratings[key], ratings[other])), (key, other)
    return roster, ratings


def pools(roster):
    return {name: [k for k, card in roster.items() if tier(card["price"]) == name]
            for name in TIER_SIZES}


def close_cycle(boards, roster, ratings, jobs):
    """Repair coverage across the wrap using screened swaps in the first and last weeks."""
    n = len(boards)
    tiers = {k: tier(c["price"]) for k, c in roster.items()}
    rng = Random("expansion:wrap")
    tried = set()

    def penalty(gap):
        # One violation for a repeat, or one per seven-day window that misses this recruit.
        return int(gap == 1) + max(0, gap - 7)

    def cost(day, key):
        # Change in violations from inserting a card between its two nearest appearances.
        left, right = (next(i for i in range(1, n) if key in boards[(day + step * i) % n].cards)
                       for step in (-1, 1))
        return penalty(left) + penalty(right) - penalty(left + right)

    for attempt in range(500):
        if all(set(boards[i].cards).isdisjoint(boards[i - 1].cards)
               and set().union(*(boards[i - j].cards for j in range(7))) == roster.keys()
               for i in range(-7, 13)):
            print(f"Closed cycle in {attempt} swaps")
            return
        moves = []
        for day in range(-7, 7):
            cards = boards[day].cards
            costs = {key: cost(day, key) for key in roster}
            for i, old in enumerate(cards):
                for key in roster:
                    if tiers[key] != tiers[old] or key in cards:
                        continue
                    delta = costs[key] - costs[old]
                    if delta <= 0:
                        moves.append((delta, costs[key] == costs[old] == 0, rng.random(), day, i, key))
        # Prefer the largest improvement. A neutral move can free a constrained slot.
        for _, _, _, day, i, key in sorted(moves):
            cards = boards[day].cards
            trial = replace(boards[day], cards=cards[:i] + (key,) + cards[i + 1:])
            if trial in tried:
                continue
            tried.add(trial)
            if not misses(evaluate(trial, roster, jobs, ratings), green_replacements=True):
                boards[day] = trial
                break
        else:
            break
    raise RuntimeError("Unable to close the weekly rotation with screened swaps")


def cover_zeus(boards):
    # Expansion 3 has no single screened swap for Zeus that preserves weekly coverage.
    # Move Apollo three days earlier into a redundant Ares slot to free his place.
    for day, old, new in [(292, "ares", "apollo"), (295, "apollo", "zeus")]:
        board = boards[day]
        assert old in board.cards and new not in board.cards
        boards[day] = replace(board, cards=tuple(new if key == old else key for key in board.cards))


def generate(roster, ratings, jobs, version):
    groups = pools(roster)
    boards = tides.generate(roster, ratings, jobs, groups, close_cycle=False)
    close_cycle(boards, roster, ratings, jobs)
    tides.cover_winners(boards, roster, ratings, jobs, groups)
    if version == "expansion-3":
        cover_zeus(boards)
    return [dict(boss=b.encounter[0], middle=b.encounter[1], ids=b.cards) for b in boards]


def uniform(roster, calendar):
    # Same encounter schedule and tier quotas. No score filtering or rotation rules.
    rng = Random("tides-1:uniform")
    groups = pools(roster)
    return [dict(row, ids=[k for name, n in TIER_SIZES.items() for k in rng.sample(groups[name], n)])
            for row in calendar]


def audit(calendar, roster, ratings, jobs, *, screened):
    boards = [Board(str(tides.EPOCH + timedelta(days=i)), (row["boss"], row["middle"]), 14, tuple(row["ids"]))
              for i, row in enumerate(calendar)]
    assert [b.encounter for b in boards] == tides.schedule(jobs)
    for i, b in enumerate(boards):
        assert len(set(b.cards)) == 18 and Counter(tier(roster[k]["price"]) for k in b.cards) == TIER_SIZES
        if screened:
            assert set(b.cards).isdisjoint(boards[i - 1].cards)
            assert set().union(*(boards[i - j].cards for j in range(7))) == roster.keys()
    results = [evaluate(b, roster, jobs, ratings) for b in boards]
    report = {}
    for label, span in (("cycle", slice(None)), ("year", slice(365)), ("holdout", slice(365, None))):
        sample, scores = boards[span], results[span]
        report[label] = dict(summarize(scores, green_replacements=True),
                             start=sample[0].day, end=sample[-1].day, cards=card_summary(sample, scores, roster))
    if not screened:
        return report

    assert report["cycle"]["pass_all"] == tides.DAYS
    for i, (board, result) in enumerate(zip(boards, results)):
        lines = list(near_assignments(board, result, roster, jobs, ratings))
        assert len(lines) == result["near"]
        leads = {group[0] for line in lines for _, _, group in line}
        green = [line for line in lines if all(s >= CLEAR_SCORE for _, s, _ in line)]
        winners = {key for line in green if sum(s for _, s, _ in line) == result["best"]
                   for _, _, group in line for key in group}
        assert winners
        for label in ("cycle", "year" if i < 365 else "holdout"):
            for k in board.cards:
                card = report[label]["cards"][k]
                card["green_best"] = card.get("green_best", 0) + (k in winners)
                card["lead"] = card.get("lead", 0) + (k in leads)
    report["cycle"]["benchmarks"] = {b.day: r for b, r in zip(boards, results)}
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profiles", type=Path, default=HERE / "expansion-v3.json")
    parser.add_argument("--report", type=Path, required=True)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--calendar", type=Path, help="Audit a previously generated trial calendar")
    source.add_argument("--generate", type=Path, help="Save a new screened trial calendar here")
    args = parser.parse_args()
    base, original, jobs = tides.load()
    trial = load_recruits(args.profiles, base)
    roster, ratings = expand(base, original, trial)
    live = read_json(tides.CALENDARS["tides-2"])
    data = {"expansion": trial, "baseline": audit(live, base, original, jobs, screened=True)}
    for name, pool, stats in (("uniform72", base, original), ("uniform90", roster, ratings)):
        data[name] = audit(uniform(pool, live), pool, stats, jobs, screened=False)
    if args.generate or args.calendar:
        calendar = generate(roster, ratings, jobs, trial["version"]) if args.generate else read_json(args.calendar)
        data["calendar"] = calendar
        data.update(audit(calendar, roster, ratings, jobs, screened=True))
        missing = [k for k, card in data["year"]["cards"].items() if not card["green_best"]]
        print("Missing first-year all-green winners:", missing)
        assert not missing, missing
        if args.generate:
            args.generate.write_text(json.dumps(calendar) + "\n")
    args.report.write_text(json.dumps(data, indent=2) + "\n")


if __name__ == "__main__":
    main()
