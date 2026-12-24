"""Compare six-stat ratings and missions on the original matched raw calendar."""

import argparse
from datetime import date
from itertools import combinations
import json
from pathlib import Path

from calendar_audit import (
    Board, HERE, audit_version, generate_calendar, load_inputs, matched,
    read_json, rotation_summary,
)
from profiles import dominates
from solver import score_team


SUITES = {"training": (date(2027, 1, 1), 365), "validation": (date(2032, 1, 1), 120)}


def profile_summary(roster, ratings):
    same_ratings = [
        [a, b] for a, b in combinations(roster, 2) if ratings[a] == ratings[b]
    ]
    dominated = {}
    for card in roster.values():
        alternatives = [
            other["id"] for other in roster.values() if dominates(other, card, ratings)
        ]
        if alternatives:
            dominated[card["id"]] = alternatives
    return {
        "same_rating_pairs": same_ratings,
        "same_price_and_rating_pairs": [
            [a, b] for a, b in same_ratings if roster[a]["price"] == roster[b]["price"]
        ],
        "dominated": dominated,
    }


def load_six(roster, encounters, model, fixtures, *, combat=False, roster_version="proposal-5"):
    stats = model["stats"]
    if stats != ["Power", "Speed", "Defense", "Combat" if combat else "Skill", "Intelligence", "Tactics"]:
        raise ValueError("Expected the six retained stats in encounter weight order")
    if model["rosterVersion"] != roster_version:
        raise ValueError(f"The candidate must use {roster_version}")
    ratings = model["ratings"]
    if ratings.keys() != roster.keys() or any(
        len(row) != len(stats) or any(type(value) is not int or not 1 <= value <= 7 for value in row)
        for row in ratings.values()
    ):
        raise ValueError("Expected six 1–7 ratings for every recruit")
    six_encounters = {fixture["id"]: fixture["phases"] for fixture in fixtures}
    if six_encounters.keys() != encounters.keys() or len(six_encounters) != len(fixtures):
        raise ValueError("Expected the same unique encounter IDs in both sets")
    for encounter, phases in six_encounters.items():
        if len(phases) != 4 or any(
            len(weights) != len(stats)
            or any(type(weight) is not int or weight < 0 for weight in weights)
            or sorted(weight for weight in weights if weight) not in ([3, 3], [1, 2, 3], [2, 2, 2])
            for weights in phases
        ):
            raise ValueError(f"{encounter} needs four phases with six valid weight dots each")
    return six_encounters, ratings


def sample_phases(fixed_report, roster, encounters, ratings):
    for board in fixed_report:
        cards = board["shop"]
        phases = score_team(
            [roster[key]["price"] for key in cards],
            [ratings[key] for key in cards],
            encounters[board["encounter"]],
            board["budget"],
            [[cards.index(key) for key in phase] for phase in board["best_assignment"]],
            board["best_opening"] - 1,
        )
        board["phase_scores"] = phases


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=SUITES, default="training")
    parser.add_argument("--ratings", type=Path, default=HERE.parent / "ratings-v6.json")
    parser.add_argument("--encounters", type=Path, default=HERE / "encounters-v6.json")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    v5_path = HERE.parent / "ratings-v5.json"
    roster, first, v5_encounters, versions = load_inputs([v5_path])
    v5_model = read_json(v5_path)
    v5_ratings = versions[v5_model["version"]]
    six_model = read_json(args.ratings)
    six_encounters, six_ratings = load_six(roster, v5_encounters, six_model, read_json(args.encounters))
    retained = [v5_model["stats"].index(stat) for stat in six_model["stats"]]
    projected_ratings = {card: [row[index] for index in retained] for card, row in v5_ratings.items()}
    start, count = SUITES[args.suite]
    seed = "proposal-4"
    boards = list(generate_calendar(roster, v5_encounters, start, count, seed))
    fixed_boards = [Board("first-shop", "kraken", budget, tuple(first)) for budget in (12, 13, 14)]
    report = {
        "suite": args.suite, "start": boards[0].day, "end": boards[-1].day,
        "days": count, "seed": seed, "rotation": rotation_summary(boards, roster),
        "versions": {}, "matched_to_v5": {},
    }
    results_by_version = {}
    for name, encounters, ratings in (
        ("v5", v5_encounters, v5_ratings),
        ("six_missions", six_encounters, projected_ratings),
        ("six_final", six_encounters, six_ratings),
    ):
        summary, results = audit_version(boards, fixed_boards, roster, encounters, ratings)
        summary["profiles"] = profile_summary(roster, ratings)
        summary["recruits_near"] = sum(card["near"] > 0 for card in summary["cards"].values())
        summary["recruits_optimal"] = sum(card["optimal"] > 0 for card in summary["cards"].values())
        sample_phases(summary["kraken_first_shop"], roster, encounters, ratings)
        results_by_version[name] = results
        report["versions"][name] = summary
        if name != "v5":
            report["matched_to_v5"][name] = matched(results_by_version["v5"], results)
        print(
            f"{args.suite} {name}: {count} shops, median {summary['best']['median'] / 10:.1f}, "
            f"green {count - summary['misses']['green']}, full {summary['pass_all']}, "
            f"competitive {summary['recruits_near']}, optimal {summary['recruits_optimal']}, "
            f"forced {summary['must_pick_instances']}"
        )
    report["matched_to_six_missions"] = matched(
        results_by_version["six_missions"], results_by_version["six_final"]
    )
    args.output.write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
