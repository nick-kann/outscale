"""Compare OUTSCALE proposal 6 on v7 shops and independently screened calendars."""

import argparse
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import date, timedelta
from functools import partial
from hashlib import sha256
import json
from os import cpu_count
from pathlib import Path
from random import Random

from calendar_audit import (
    Board, HERE, SUITES, card_summary, evaluate, load_inputs, matched,
    read_json, shuffled_cycles, spread, summarize, tier,
)
from six_matched import load_six, profile_summary
from six_screen import MAX_ATTEMPTS, baseline_rows, count_attempts, fixed_kraken, screen_selected


ROOT = HERE.parent
BASELINE_ROSTER = ROOT / "roster.json"
BASELINE_RATINGS = ROOT / "ratings-v7.json"
ENCOUNTERS = HERE / "encounters-v7.json"


def load_models(roster_path, ratings_path):
    baseline, first, encounters, _ = load_inputs([ROOT / "ratings-v5.json"])
    fixtures = read_json(ENCOUNTERS)
    baseline_model = read_json(BASELINE_RATINGS)
    jobs, baseline_ratings = load_six(baseline, encounters, baseline_model, fixtures, combat=True)

    old_data = read_json(BASELINE_ROSTER)
    candidate_data = read_json(roster_path)
    candidate_model = read_json(ratings_path)
    if candidate_data["version"] != "proposal-6" or candidate_model["rosterVersion"] != "proposal-6":
        raise ValueError("Expected a proposal-6 roster and matching ratings")
    if old_data.keys() != candidate_data.keys():
        raise ValueError("Proposal 6 must retain the proposal 5 groups")

    candidate = {}
    slot_map = {}
    for group in old_data.keys() - {"version"}:
        if len(candidate_data[group]) != len(old_data[group]):
            raise ValueError(f"Proposal 6 must retain all slots in {group}")
    # Preserve proposal 5 draw order so the same random sample denotes the same slots.
    for group, old_cards in old_data.items():
        if group == "version":
            continue
        for old, card in zip(old_cards, candidate_data[group], strict=True):
            price = card["price"]
            if type(price) is not int or not 2 <= price <= 7 or tier(price) != tier(old["price"]):
                raise ValueError(f"{card['id']} must retain the price tier of {old['id']}")
            slot_map[old["id"]] = card["id"]
            candidate[card["id"]] = card
    if len(candidate) != len(baseline):
        raise ValueError("Expected 72 unique proposal-6 recruits")
    if any(entry.get("bossOnly") and entry["id"] in candidate for entry in fixtures):
        raise ValueError("Boss-only characters cannot appear as recruits")
    # load_six's six-stat and encounter validators are shared with the proposal 5 audit.
    _, candidate_ratings = load_six(candidate, encounters, candidate_model, fixtures,
                                    combat=True, roster_version=candidate_data["version"])
    return (baseline_model["version"], baseline, baseline_ratings), (
        candidate_model["version"], candidate, candidate_ratings
    ), jobs, first, slot_map, encounters


def summarize_rows(rows, roster, *, screened=False):
    selected = [(board, result) for board, result, _ in rows if result is not None]
    results = [result for _, result in selected]
    report = summarize(results) if results else {"days": 0}
    cards = card_summary([board for board, _ in selected], results, roster)
    groups = defaultdict(list)
    for board, result in selected:
        groups[board.encounter].append(result)
    report.update(
        scheduled_days=len(rows),
        unselected=[board.day for board, result, _ in rows if result is None],
        green=sum(result["green"] for result in results),
        recruits_optimal=sum(bool(card["optimal"]) for card in cards.values()),
        recruits_near=sum(bool(card["near"]) for card in cards.values()),
        never_optimal=[key for key, card in cards.items() if not card["optimal"]],
        never_near=[key for key, card in cards.items() if not card["near"]],
        by_encounter={key: summarize(group) for key, group in sorted(groups.items())},
        cards=cards,
    )
    if screened and rows:
        attempts = [count_attempts(result, attempt) for _, result, attempt in rows]
        report.update(candidates=sum(attempts), attempts=spread(attempts),
                      exhausted=attempts.count(MAX_ATTEMPTS))
    return report


def rescore(row, slot_map, roster, jobs, ratings):
    board, _, _ = row
    candidate = Board(board.day, board.encounter, board.budget, tuple(slot_map[key] for key in board.cards))
    return candidate, evaluate(candidate, roster, jobs, ratings), None


def print_summary(label, report):
    print(f"{label} | {report['green']}/{report['scheduled_days']} all-green, "
          f"{report.get('pass_all', 0)} full passes, "
          f"{report['recruits_optimal']} optimal and {report['recruits_near']} close recruits, "
          f"{report.get('must_pick_instances', 0)} forced picks", flush=True)


def run_suite(pool, start, count, baseline, candidate, jobs, slot_map, encounters, cache_dir):
    base_version, base_roster, base_ratings = baseline
    candidate_version, roster, ratings = candidate
    bosses = shuffled_cycles(encounters, Random(f"outscale-calendar-v1:{start}:proposal-4:boss"))
    dates = [(str(start + timedelta(days=index)), next(bosses)) for index in range(count)]
    cache = cache_dir / f"v7-{start}-{count}.json" if cache_dir else None
    original = baseline_rows(pool, dates, base_roster, jobs, base_ratings, cache)
    base_report = summarize_rows(original, base_roster, screened=True)
    print_summary(f"{start.year} {base_version} regenerated", base_report)

    selected = [row for row in original if row[1] is not None]
    evaluate_match = partial(rescore, slot_map=slot_map, roster=roster, jobs=jobs, ratings=ratings)
    rescored = list(pool.map(evaluate_match, selected, chunksize=4))
    match_report = summarize_rows(rescored, roster)
    print_summary(f"{start.year} {candidate_version} matched", match_report)

    screen = partial(screen_selected, roster=roster, encounters=jobs, ratings=ratings)
    regenerated = list(pool.map(screen, dates))
    regen_report = summarize_rows(regenerated, roster, screened=True)
    print_summary(f"{start.year} {candidate_version} regenerated", regen_report)
    return {
        "start": dates[0][0], "end": dates[-1][0], "dates": count,
        "baseline": base_report, "matched": match_report, "regenerated": regen_report,
        "paired_delta": matched([row[1] for row in selected], [row[1] for row in rescored]) if selected else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--roster", type=Path, default=ROOT / "roster-v6.json")
    parser.add_argument("--ratings", type=Path, default=ROOT / "ratings-v8.json")
    parser.add_argument("--suite", choices=("both", "training", "holdout"), default="both")
    parser.add_argument("--holdout-start", type=date.fromisoformat, default=date(2035, 1, 1))
    parser.add_argument("--days", type=int, help="Trim each selected suite to its first N dates")
    parser.add_argument("--workers", type=int, default=min(8, cpu_count() or 1))
    parser.add_argument("--baseline-cache", type=Path, help="Directory for reusable v7 screen results")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.workers < 1 or (args.days is not None and args.days < 1):
        parser.error("--workers and --days must be positive")

    baseline, candidate, jobs, first, slot_map, encounters = load_models(args.roster, args.ratings)
    if args.baseline_cache:
        args.baseline_cache.mkdir(parents=True, exist_ok=True)
    suites = {"training": SUITES["training"], "holdout": (args.holdout_start, 120)}
    if args.suite != "both":
        suites = {args.suite: suites[args.suite]}
    with ProcessPoolExecutor(args.workers) as pool:
        calendars = {
            name: run_suite(pool, start, min(count, args.days or count), baseline, candidate,
                            jobs, slot_map, encounters, args.baseline_cache)
            for name, (start, count) in suites.items()
        }

    versions = (("baseline", baseline, first),
                ("candidate", candidate, [slot_map[key] for key in first]))
    report = {
        "versions": {label: model[0] for label, model, _ in versions},
        "inputs": {name: sha256(path.read_bytes()).hexdigest() for name, path in {
            "baseline_roster": BASELINE_ROSTER, "baseline_ratings": BASELINE_RATINGS,
            "candidate_roster": args.roster, "candidate_ratings": args.ratings, "encounters": ENCOUNTERS,
        }.items()},
        "replacements": {old: new for old, new in slot_map.items() if old != new},
        "price_changes": {
            old: [baseline[1][old]["price"], candidate[1][new]["price"]]
            for old, new in slot_map.items() if baseline[1][old]["price"] != candidate[1][new]["price"]
        },
        "profiles": {
            label: dict(profile_summary(model[1], model[2]),
                        prices=dict(sorted(Counter(card["price"] for card in model[1].values()).items())))
            for label, model, _ in versions
        },
        "fixed_kraken": {
            label: fixed_kraken(cards, model[1], jobs, model[2]) for label, model, cards in versions
        },
        "calendars": calendars,
    }
    args.output.write_text(json.dumps(report, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
