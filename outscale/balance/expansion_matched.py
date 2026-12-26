"""Compare expansion recruits with every same-price slot in frozen Tides 2 shops."""

import argparse
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import timedelta
from functools import partial
import json
from pathlib import Path

from calendar_audit import Board, HERE, evaluate, misses, read_json
from solver import solve
from tides import CALENDARS, DAYS, EPOCH, load


STAT_ORDER = ["Power", "Speed", "Defense", "Combat", "Intelligence", "Tactics"]
MASKS = {
    "optimal": "optimal_mask",
    "near": "any_mask",
    "forced": "all_mask",
    "green_forced": "green_all_mask_13",
}
# Tides visits all twelve encounter variants per block. Preserve that balance in each split.
HOLDOUT_START = 28 * 12


def load_recruits(path, roster):
    model = read_json(path)
    recruits = model["recruits"]
    if model["base"] != "tides-2" or model["stats"] != STAT_ORDER:
        raise ValueError(f"Expected ratings in {STAT_ORDER} order")
    keys = [card["id"] for card in recruits]
    if len(set(keys)) != len(keys) or set(keys).intersection(roster):
        raise ValueError("Expansion ids must be unique and absent from Tides 2")
    prices = {card["price"] for card in roster.values()}
    for card in recruits:
        ratings = card["ratings"]
        if (
            type(card["price"]) is not int or card["price"] not in prices
            or len(ratings) != len(STAT_ORDER)
            or any(type(rating) is not int or not 1 <= rating <= 7 for rating in ratings)
        ):
            raise ValueError(f"Invalid price or rating for {card['id']}")
    return model


def outcome(result, position):
    bit = 1 << position
    failures = misses(result, green_replacements=True)
    return {
        **{metric: bool(result[mask] & bit) for metric, mask in MASKS.items()},
        "all_green_optimum": result["green"],
        "pass": not failures,
        **{f"miss_{key}": True for key in failures},
    }


def test_board(indexed_row, *, roster, ratings, jobs, recruits):
    index, row = indexed_row
    board = Board(str(EPOCH + timedelta(days=index)), (row["boss"], row["middle"]), 14, tuple(row["ids"]))
    baseline = evaluate(board, roster, jobs, ratings)
    if failures := misses(baseline, green_replacements=True):
        raise ValueError(f"Frozen board {board.day} failed {failures}")
    prices = [roster[key]["price"] for key in board.cards]
    original_ratings = [ratings[key] for key in board.cards]
    comparisons = []
    for position, (incumbent, price) in enumerate(zip(board.cards, prices, strict=True)):
        before = outcome(baseline, position)
        for newcomer in recruits.get(price, ()):
            swapped_ratings = original_ratings.copy()
            swapped_ratings[position] = newcomer["ratings"]
            candidate = solve(prices, swapped_ratings, jobs[board.encounter], board.budget)
            comparisons.append((
                newcomer["id"], incumbent, before,
                outcome(candidate, position), candidate["best"] - baseline["best"],
            ))
    return board.day, row["boss"], comparisons


def empty_counts():
    return {
        "pairs": 0, "newcomer": Counter(), "incumbent": Counter(),
        "score_delta_tenths": Counter(),
    }


def add_comparison(counts, before, after, delta):
    counts["pairs"] += 1
    counts["newcomer"].update(after)
    counts["incumbent"].update(before)
    counts["score_delta_tenths"][delta] += 1


def rates(counts):
    pairs = counts["pairs"]
    deltas = counts["score_delta_tenths"]
    return {
        **counts,
        "mean_best_score_delta": round(sum(delta * n for delta, n in deltas.items()) / (10 * pairs), 4),
        "best_score_improved": sum(n for delta, n in deltas.items() if delta > 0),
        "best_score_unchanged": deltas[0],
        "best_score_worsened": sum(n for delta, n in deltas.items() if delta < 0),
        "newcomer_pct": {key: round(n * 100 / pairs, 2) for key, n in counts["newcomer"].items()},
        "incumbent_pct": {key: round(n * 100 / pairs, 2) for key, n in counts["incumbent"].items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profiles", type=Path, default=HERE / "expansion-v3.json")
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    roster, ratings, jobs = load()
    model = load_recruits(args.profiles, roster)
    recruits = defaultdict(list)
    for card in model["recruits"]:
        recruits[card["price"]].append(card)
    rows = read_json(CALENDARS["tides-2"])
    if len(rows) != DAYS:
        raise ValueError(f"Expected {DAYS} Tides 2 boards")

    totals = defaultdict(empty_counts)
    splits = defaultdict(lambda: defaultdict(empty_counts))
    bosses = defaultdict(lambda: defaultdict(empty_counts))
    incumbents = defaultdict(lambda: defaultdict(empty_counts))
    dates = defaultdict(set)
    test = partial(test_board, roster=roster, ratings=ratings, jobs=jobs, recruits=dict(recruits))
    with ProcessPoolExecutor(max_workers=args.workers) as pool:
        for index, (day, boss, comparisons) in enumerate(pool.map(test, enumerate(rows), chunksize=4)):
            split = "first_336" if index < HOLDOUT_START else "last_168"
            for newcomer, incumbent, before, after, delta in comparisons:
                dates[newcomer].add(day)
                add_comparison(totals[newcomer], before, after, delta)
                add_comparison(splits[newcomer][split], before, after, delta)
                add_comparison(bosses[newcomer][boss], before, after, delta)
                add_comparison(incumbents[newcomer][incumbent], before, after, delta)

    print(json.dumps({
        "model": model["version"],
        "reference": "tides-2",
        "from": str(EPOCH),
        "through": str(EPOCH + timedelta(days=DAYS - 1)),
        "dates": len(rows),
        "matched_pairs": sum(counts["pairs"] for counts in totals.values()),
        "recruits": {
            card["id"]: {
                "name": card["name"],
                "price": card["price"],
                "ratings": card["ratings"],
                "eligible_dates": len(dates[card["id"]]),
                **rates(totals[card["id"]]),
                "by_split": {key: rates(value) for key, value in splits[card["id"]].items()},
                "by_boss": {key: rates(value) for key, value in bosses[card["id"]].items()},
                "by_incumbent": {key: rates(value) for key, value in incumbents[card["id"]].items()},
            }
            for card in model["recruits"]
        },
    }, indent=2))


if __name__ == "__main__":
    main()
