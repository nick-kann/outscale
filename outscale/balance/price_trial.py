"""Test $2 Sun Tzu and Billy the Kid separately on fixed Combat v7 shops."""

import argparse
import json
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from dataclasses import replace
from datetime import timedelta
from functools import partial
from random import Random

from calendar_audit import HERE, evaluate, load_inputs, misses, read_json, shuffled_cycles
from screen import screen_day
from six_matched import load_six
from six_screen import SUITES


TARGETS = ("suntzu", "billy")


def compare(boards, roster, encounters, ratings, target):
    if roster[target]["price"] != 3:
        raise ValueError(f"{target} must start at $3 in proposal 5")
    discounted = {**roster, target: {**roster[target], "price": 2}}
    report = {label: {"offers": 0, "$3": Counter(), "$2": Counter(), "best_increased": 0}
              for label in ("all", "$12", "$13", "$14")}
    lost_near_cards = Counter()
    lost_green = []
    for board, baseline in boards:
        if target not in board.cards:
            continue
        candidate = evaluate(board, discounted, encounters, ratings)
        without = replace(board, cards=tuple(card for card in board.cards if card != target))
        alternative = evaluate(without, roster, encounters, ratings)
        bit = 1 << board.cards.index(target)
        assert candidate["best"] >= baseline["best"] >= alternative["best"]

        for label in ("all", f"${board.budget}"):
            group = report[label]
            group["offers"] += 1
            group["best_increased"] += candidate["best"] > baseline["best"]
            for price, result in (("$3", baseline), ("$2", candidate)):
                counts = group[price]
                counts["in_optimum"] += bool(result["optimal_mask"] & bit)
                counts["in_near_best"] += bool(result["any_mask"] & bit)
                counts["required_within_1_point"] += bool(result["all_mask"] & bit)
                counts["required_within_1_3_points"] += bool(result["all_mask_13"] & bit)
                counts["green_optimum"] += result["green"]
                counts["green_optimum_without_recruit"] += (
                    alternative["green"] and alternative["best"] == result["best"]
                )
                counts["competitive_premium"] += result["premium"]
                counts["all_checks"] += not misses(result)

        lost_mask = baseline["any_mask"] & ~candidate["any_mask"]
        lost_near_cards.update(card for index, card in enumerate(board.cards) if lost_mask & (1 << index))
        if baseline["green"] and not candidate["green"]:
            lost_green.append({
                "day": board.day, "encounter": board.encounter, "budget": board.budget,
                "$3_best": baseline["best"] / 10, "$2_best": candidate["best"] / 10,
            })

    return {
        "matched": report,
        "other_recruits_losing_near_best_use": dict(sorted(lost_near_cards.items())),
        "lost_green_optima": lost_green,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=("training", "combat-holdout"), default="training")
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    start, count = SUITES[args.suite]
    roster, _, old_encounters, _ = load_inputs([HERE.parent / "ratings-v5.json"])
    encounters, ratings = load_six(
        roster, old_encounters, read_json(HERE.parent / "ratings-v7.json"),
        read_json(HERE / "encounters-v7.json"), combat=True,
    )
    # Match the v7 benchmark's dates, boss order, and screened $3 shops.
    bosses = shuffled_cycles(old_encounters, Random(f"outscale-calendar-v1:{start}:proposal-4:boss"))
    days = [(str(start + timedelta(days=offset)), next(bosses)) for offset in range(count)]
    screen = partial(screen_day, roster=roster, encounters=encounters, ratings=ratings)
    with ProcessPoolExecutor(args.workers) as pool:
        boards = [(board, result) for board, result, _ in pool.map(screen, days)]

    report = {
        "start": days[0][0], "end": days[-1][0], "screened_shops": len(boards),
        "targets": {target: compare(boards, roster, encounters, ratings, target) for target in TARGETS},
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
