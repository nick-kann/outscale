"""Measure every subset of the three proposal 7 discounts against proposal 6."""

import argparse
from concurrent.futures import ProcessPoolExecutor
from datetime import date, timedelta
from functools import partial
from itertools import combinations, permutations
import json
from pathlib import Path
from random import Random

from calendar_audit import evaluate, read_json, shuffled_cycles, summarize
from profiles import fit
from proposal6 import ROOT, load_models, summarize_rows
from six_screen import fixed_kraken, screen_selected
from solver import CLEAR_SCORE, NEAR


SUITES = {"training": (date(2027, 1, 1), 365), "holdout": (date(2036, 1, 1), 120)}


def report(rows, roster, jobs, ratings, *, screened):
    summary = summarize_rows(rows, roster, screened=screened)
    if summary["unselected"]:
        raise ValueError(f"Missing shops: {summary['unselected']}")
    # Two premium picks can only cover three phases at $14 with $6 + $6 + $2.
    at_14 = [(board, result) for board, result, _ in rows if board.budget == 14]
    pairs, clears, near_clears = set(), set(), set()
    for board, result in at_14:
        cheap = [key for key in board.cards if roster[key]["price"] == 2]
        premium = [key for key in board.cards if roster[key]["price"] == 6]
        fits = {k: [fit(ratings[k], w) for w in jobs[board.encounter]] for k in cheap + premium}
        for a, b in combinations(premium, 2):
            for c in cheap:
                for first, second, last in permutations((a, b, c)):
                    scores = (max(fits[first][:2]), fits[second][2], fits[last][3])
                    near = sum(scores) >= result["best"] - NEAR
                    if near:
                        pairs.add(board.day)
                    if min(scores) >= CLEAR_SCORE:
                        clears.add(board.day)
                        if near:
                            near_clears.add(board.day)
    summary["budget14"] = summarize([result for _, result in at_14]) if at_14 else {}
    summary.update(pair_dates=sorted(pairs), green_pair_dates=sorted(clears),
                   green_near_pair_dates=sorted(near_clears))
    return summary


def run_suite(pool, start, count, original, jobs, ratings, encounters, prices):
    bosses = shuffled_cycles(encounters, Random(f"outscale-calendar-v1:{start}:proposal-4:boss"))
    dates = [(str(start + timedelta(days=i)), next(bosses)) for i in range(count)]
    reports = {}
    baseline = None
    for size in range(len(prices) + 1):
        for ids in combinations(prices, size):
            label = "+".join(ids) or "baseline"
            roster = {**original, **{key: dict(original[key], price=prices[key]) for key in ids}}
            screen = partial(screen_selected, roster=roster, encounters=jobs, ratings=ratings)
            rows = list(pool.map(screen, dates))
            if baseline is None:
                baseline = rows
            changed = set(ids)
            matched = [
                (board, evaluate(board, roster, jobs, ratings) if not changed.isdisjoint(board.cards) else result, None)
                for board, result, _ in baseline
            ]
            fresh = report(rows, roster, jobs, ratings, screened=True)
            fixed = report(matched, roster, jobs, ratings, screened=False) if ids else fresh
            reports[label] = {"matched": fixed, "regenerated": fresh}
            print(start.year, label, "green optima, matched / regenerated", fixed["green"], fresh["green"], flush=True)
    return {"start": dates[0][0], "end": dates[-1][0], "variants": reports}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--workers", type=int, default=6)
    args = parser.parse_args()
    base = ROOT / "roster-v6.json"
    _, (version, original, ratings), jobs, first, slot_map, encounters = load_models(base, ROOT / "ratings-v8.json")
    trial = read_json(ROOT / "prices-v7.json")
    prices = trial["prices"]
    if trial["baseRoster"] != read_json(base)["version"] or trial["ratings"] != version:
        raise ValueError("Mismatched premium trial inputs")
    if any(original[key]["price"] != 7 or price != 6 for key, price in prices.items()):
        raise ValueError("Discounts must be from $7 to $6")
    candidate = {**original, **{key: dict(original[key], price=p) for key, p in prices.items()}}
    shop = [slot_map[key] for key in first]
    kraken = {key: fixed_kraken(shop, roster, jobs, ratings)
              for key, roster in (("baseline", original), ("trial", candidate))}
    solo = {key: [(boss, i) for boss, phases in jobs.items() for i, weights in enumerate(phases)
                  if fit(ratings[key], weights) >= CLEAR_SCORE]
            for key, card in original.items() if card["price"] == 2 or key in prices}
    with ProcessPoolExecutor(args.workers) as pool:
        calendars = {name: run_suite(pool, start, count, original, jobs, ratings, encounters, prices)
                     for name, (start, count) in SUITES.items()}
    args.output.write_text(json.dumps(dict(trial=trial, calendars=calendars, kraken=kraken, solo=solo)) + "\n")


if __name__ == "__main__":
    main()
