"""Compare six-stat OUTSCALE ratings against the prior version on matched and regenerated screened shops."""

import argparse
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from datetime import date, timedelta
from functools import partial
from hashlib import sha256
import json
from pathlib import Path
from random import Random

from calendar_audit import (
    Board, HERE, SUITES, card_summary, describe_board, evaluate, load_inputs, matched, misses,
    read_json, shuffled_cycles, spread, summarize,
)
from screen import screen_day, shortfall
from solver import score_team
from six_matched import load_six


BASELINE = HERE.parent / "ratings-v5.json"
SUITES = {name: SUITES[name] for name in ("training", "fresh")}
SUITES["combat-holdout"] = (date(2034, 1, 1), 120)
SUITES["unseen"] = (date(2032, 1, 1), 120)
MAX_ATTEMPTS = 576


def screen_selected(pair, roster, encounters, ratings):
    try:
        return screen_day(pair, roster, encounters, ratings)
    except RuntimeError as error:
        if not str(error).endswith(f"no all-green optimum in {MAX_ATTEMPTS} tries"):
            raise
        day, encounter = pair
        return Board(day, encounter, 0, ()), None, MAX_ATTEMPTS


def baseline_rows(pool, days, roster, encounters, ratings, cache):
    signature = sha256(json.dumps([roster, encounters, ratings, days]).encode()).hexdigest()
    if cache and cache.exists():
        data = read_json(cache)
        if data["signature"] == signature:
            return [
                (Board(board["day"], board["encounter"], board["budget"], tuple(board["cards"])), result, attempt)
                for board, result, attempt in data["rows"]
            ]
    run = partial(screen_selected, roster=roster, encounters=encounters, ratings=ratings)
    rows = list(pool.map(run, days))
    if cache:
        data = {"signature": signature, "rows": [[asdict(board), result, attempt] for board, result, attempt in rows]}
        cache.write_text(json.dumps(data) + "\n")
    return rows


def count_attempts(result, attempt):
    return MAX_ATTEMPTS if result is None or shortfall(result) else attempt


def cohorts(rows, roster):
    green = []
    core = []
    full = []
    for row in rows:
        _, result, _ = row
        failures = misses(result)
        if result["green"]:
            green.append(row)
        if not set(failures).difference({"substitute"}):
            core.append(row)
        if not failures:
            full.append(row)
    report = {}
    for label, group in (("all", rows), ("green", green), ("core", core), ("full", full)):
        boards = [board for board, _, _ in group]
        results = [result for _, result, _ in group]
        cards = card_summary(boards, results, roster)
        report[label] = {
            "days": len(group), "cards": cards,
            "recruits_seen": sum(card["seen"] > 0 for card in cards.values()),
            "recruits_optimal": sum(card["optimal"] > 0 for card in cards.values()),
            "recruits_near": sum(card["near"] > 0 for card in cards.values()),
            "never_optimal": [key for key, card in cards.items() if not card["optimal"]],
            "never_near": [key for key, card in cards.items() if not card["near"]],
            "forced_instances": sum(card["forced"] for card in cards.values()),
        }
    return report


def summarize_rows(rows, roster, regenerating):
    selected = [(board, result, attempt) for board, result, attempt in rows if result is not None]
    failures = [{"day": board.day, "encounter": board.encounter} for board, result, _ in rows if result is None]
    summary = summarize([result for _, result, _ in selected]) if selected else {"days": 0}
    summary.update(scheduled_days=len(rows), unselected=failures, cohorts=cohorts(selected, roster))
    if regenerating:
        attempts = [count_attempts(result, attempt) for _, result, attempt in rows]
        summary.update(candidates=sum(attempts), attempts=spread(attempts), exhausted=attempts.count(MAX_ATTEMPTS))
    return summary


def report_rows(rows, roster, regenerating):
    report = summarize_rows(rows, roster, regenerating)
    by_encounter = defaultdict(list)
    for row in rows:
        by_encounter[row[0].encounter].append(row)
    report["by_encounter"] = {
        encounter: summarize_rows(group, roster, regenerating) for encounter, group in sorted(by_encounter.items())
    }
    report["boards"] = [
        dict(describe_board(board, result), attempts=count_attempts(result, attempt))
        if regenerating else describe_board(board, result)
        for board, result, attempt in rows if result is not None
    ]
    return report


def fixed_kraken(first, roster, encounters, ratings):
    board = Board("first-shop", "kraken", 14, tuple(first))
    result = evaluate(board, roster, encounters, ratings)
    groups = [[index for index in range(len(first)) if mask & (1 << index)] for mask in result["lineup"]]
    return dict(
        describe_board(board, result),
        phase_scores=score_team(
            [roster[key]["price"] for key in first], [ratings[key] for key in first],
            encounters["kraken"], board.budget, groups, result["opening"],
        ),
        affordable=result["affordable"], premium=result["premium"],
        optimal_cards=[key for index, key in enumerate(first) if result["optimal_mask"] & (1 << index)],
        near_cards=[key for index, key in enumerate(first) if result["any_mask"] & (1 << index)],
        forced_cards=[key for index, key in enumerate(first) if result["all_mask"] & (1 << index)],
    )


def print_summary(label, report):
    all_cards = report["cohorts"]["all"]
    counts = f", {report['candidates']} candidates" if "candidates" in report else ""
    print(
        f"{label}: {report['cohorts']['green']['days']}/{report['scheduled_days']} green, "
        f"{report['cohorts']['core']['days']} core, {report['cohorts']['full']['days']} full, "
        f"{all_cards['recruits_optimal']} optimal recruits, {all_cards['recruits_near']} near, "
        f"{all_cards['forced_instances']} forced picks{counts}",
        flush=True,
    )
    if all_cards["never_optimal"]:
        print(f"  Never optimal: {', '.join(all_cards['never_optimal'])}", flush=True)
    if all_cards["never_near"]:
        print(f"  Never near: {', '.join(all_cards['never_near'])}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=SUITES, default="training")
    parser.add_argument("--days", type=int, help="Use the first N dates of the suite")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--combat", action="store_true", help="Compare Combat v7 against Skill v6")
    parser.add_argument("--ratings", type=Path)
    parser.add_argument("--encounters", type=Path)
    parser.add_argument("--baseline-cache", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    start, count = SUITES[args.suite]
    if args.days is not None:
        if not 1 <= args.days <= count:
            parser.error(f"--days must be in 1–{count}")
        count = args.days

    roster, first, baseline_encounters, versions = load_inputs([BASELINE])
    baseline_version, baseline_ratings = next(iter(versions.items()))
    if args.combat:
        previous = read_json(HERE.parent / "ratings-v6.json")
        baseline_version = previous["version"]
        baseline_encounters, baseline_ratings = load_six(
            roster, baseline_encounters, previous, read_json(HERE / "encounters-v6.json"))
    version = "v7" if args.combat else "v6"
    args.ratings = args.ratings or HERE.parent / f"ratings-{version}.json"
    args.encounters = args.encounters or HERE / f"encounters-{version}.json"
    model = read_json(args.ratings)
    encounters, ratings = load_six(roster, baseline_encounters, model, read_json(args.encounters), combat=args.combat)
    bosses = shuffled_cycles(baseline_encounters, Random(f"outscale-calendar-v1:{start}:proposal-4:boss"))
    days = [(str(start + timedelta(days=index)), next(bosses)) for index in range(count)]

    with ProcessPoolExecutor(args.workers) as pool:
        baseline = baseline_rows(pool, days, roster, baseline_encounters, baseline_ratings, args.baseline_cache)
        baseline_report = report_rows(baseline, roster, regenerating=True)
        print_summary(f"Regenerated {baseline_version}", baseline_report)
        evaluate_candidate = partial(evaluate, roster=roster, encounters=encounters, ratings=ratings)
        selected_baseline = [(board, result) for board, result, _ in baseline if result is not None]
        selected_boards = [board for board, _ in selected_baseline]
        rescored = list(pool.map(evaluate_candidate, selected_boards))
        matched_rows = [(board, result, None) for board, result in zip(selected_boards, rescored, strict=True)]
        matched_report = report_rows(matched_rows, roster, regenerating=False)
        print_summary(f"{version} on {baseline_version} shops", matched_report)
        run = partial(screen_selected, roster=roster, encounters=encounters, ratings=ratings)
        regenerated_report = report_rows(list(pool.map(run, days)), roster, regenerating=True)
        print_summary(f"Regenerated {version}", regenerated_report)

    args.output.write_text(json.dumps({
        "suite": args.suite, "start": days[0][0], "end": days[-1][0], "dates": count,
        "versions": {"baseline": baseline_version, "candidate": model["version"]},
        "candidate_inputs": {
            "ratings": sha256(args.ratings.read_bytes()).hexdigest(),
            "encounters": sha256(args.encounters.read_bytes()).hexdigest(),
        },
        "baseline": baseline_report, "matched": matched_report, "regenerated": regenerated_report,
        "paired_delta": matched([result for _, result in selected_baseline], rescored) if rescored else None,
        "fixed_kraken": {
            "baseline": fixed_kraken(first, roster, baseline_encounters, baseline_ratings),
            "candidate": fixed_kraken(first, roster, encounters, ratings),
        },
    }, indent=2) + "\n")


if __name__ == "__main__":
    main()
