"""Generate or audit the frozen 504-shop Tides calendar."""

import argparse
from collections import Counter
from dataclasses import replace
from datetime import date, timedelta
import json
from pathlib import Path
from random import Random

from calendar_audit import (
    Board, HERE, TIER_SIZES, card_summary, evaluate, misses, read_json, rotation_summary,
    summarize, tier,
)
from phase_roles import near_assignments
from premium_screen import report as premium_report
from proposal6 import ROOT, load_models
from six_matched import load_six, profile_summary
from solver import CLEAR_SCORE


EPOCH = date(2026, 12, 23)
DAYS = 504
CALENDARS = {"tides-1": HERE / "tides-v1.json", "tides-2": HERE / "tides-v2.json"}


def load():
    _, (_, roster, ratings), *_ = load_models(ROOT / "roster-v6.json", ROOT / "ratings-v8.json")
    for key in ("anubis", "ra"):
        roster[key]["price"] = 6
    encounters = read_json(HERE / "tides-encounters.json")
    fixtures = []
    for boss in encounters:
        if boss["id"] in roster or len(boss["openings"]) != 2 or len(boss["middles"]) != 3:
            raise ValueError(f"Unexpected Tides encounter: {boss['id']}")
        for index, middle in enumerate(boss["middles"]):
            phases = [*boss["openings"], middle, boss["finale"]]
            fixtures.append({"id": (boss["id"], index), "phases": [phase["weights"] for phase in phases]})
    expected = {(boss, i): None for boss in ("kraken", "cthulhu", "hydra", "fenrir") for i in range(3)}
    jobs, _ = load_six(roster, expected, read_json(ROOT / "ratings-v8.json"), fixtures,
                       combat=True, roster_version="proposal-6")
    if len({tuple(weights) for phases in jobs.values() for weights in phases}) != 24:
        raise ValueError("Each of the 24 named missions needs its own weight pattern")
    return roster, ratings, jobs


def schedule(jobs):
    """Each block of twelve visits every variant. Avoid adjacent bosses across blocks."""
    rng = Random("tides-1:encounters")
    bosses = list(dict.fromkeys(boss for boss, _ in jobs))
    order = []
    for _ in range(DAYS // len(jobs)):
        variants = {boss: rng.sample(range(3), 3) for boss in bosses}
        if not order:
            variants["kraken"] = [2, 1, 0]
        for _ in range(3):
            while True:
                rng.shuffle(bosses)
                if not order and bosses[0] != "kraken":
                    continue
                if order and bosses[0] == order[-1][0]:
                    continue
                if len(order) == DAYS - len(bosses) and bosses[-1] == order[0][0]:
                    continue
                break
            order.extend((boss, variants[boss].pop()) for boss in bosses)
    return order


def generate(roster, ratings, jobs, pools, *, green_replacements=True, near_limit=10, close_cycle=True):
    order = schedule(jobs)
    rng = Random("tides-1:shops")
    history = {key: [] for key in roster}
    boards = []
    attempts = 0
    while len(boards) < DAYS:
        day = len(boards)
        if attempts > DAYS * 400:
            raise RuntimeError(f"Screening stalled on day {day} for {order[day]}")
        # A returning recruit must bridge the boundary to their first offer in the next cycle.
        eligible = {}
        priority = {}
        mandatory = set()
        for key, seen in history.items():
            previous = seen[-1] if seen else -1
            # An offline trial can repair the wrap after screening the two ends independently.
            following = DAYS + (seen[0] if seen else 0) if close_cycle else DAYS + 7
            if day - previous >= 7 or (close_cycle and day == DAYS - 1 and following - previous > 7):
                mandatory.add(key)
            if (seen and previous == day - 1) or following == day + 1:
                continue
            # A recruit first seen on day six must appear on the last day of the cycle.
            if day == DAYS - 2 and following == DAYS + 6:
                continue
            closing = following - previous > 7 and following - day <= 7
            priority[key] = (closing, day - previous, len(seen))
        for name, pool in pools.items():
            eligible[name] = [key for key in pool if key in priority]

        def rank(key):
            closing, age, offers = priority[key]
            urgency = 0.4 if closing else 0
            return key in mandatory, rng.random() + age * 0.04 - offers * 0.09 + urgency

        for _ in range(180):
            cards = tuple(key for name, size in TIER_SIZES.items()
                          for key in sorted(eligible[name], key=rank, reverse=True)[:size])
            if not mandatory.issubset(cards):
                break
            attempts += 1
            board = Board(str(EPOCH + timedelta(days=day)), order[day], 14, cards)
            result = evaluate(board, roster, jobs, ratings)
            if not misses(result, green_replacements=green_replacements, near_limit=near_limit):
                boards.append(board)
                for key in cards:
                    history[key].append(day)
                if len(boards) % 84 == 0:
                    print(f"{len(boards)} shops after {attempts} candidates", flush=True)
                break
        if len(boards) == day:
            # Reopen the preceding shops to keep weekly coverage compatible with the screen.
            if not boards:
                raise RuntimeError("No suitable opening shop")
            for _ in range(min(len(boards), 2)):
                for key in boards.pop().cards:
                    history[key].pop()
    print(f"Screened {attempts} candidates")
    return boards


def replacements(year, target, results, roster, pools):
    """Offer one same-tier swap without creating repeats or losing seven-day coverage."""
    for day in range(7, len(year) - 7):
        board = year[day]
        neighbors = set(year[day - 1].cards + year[day + 1].cards)
        if target in neighbors:
            continue
        for i, old in enumerate(board.cards):
            if not results[day]["optimal_mask"] & (1 << i):
                continue
            prior = next(d for d in range(1, 8) if old in year[day - d].cards)
            following = next(d for d in range(1, 8) if old in year[day + d].cards)
            if prior + following > 7:
                continue
            for new in pools[tier(roster[old]["price"])]:
                if new in neighbors or new in board.cards or (target not in board.cards and new != target):
                    continue
                yield day, old, new, replace(board, cards=board.cards[:i] + (new,) + board.cards[i + 1:])


def cover_winners(boards, roster, ratings, jobs, pools, *, green_replacements=True, near_limit=10):
    """Give missing recruits a route to the top without displacing another recruit's last win."""
    year = boards[:365]
    results = [evaluate(b, roster, jobs, ratings) for b in year]

    def winners(board, result):
        return {key for i, key in enumerate(board.cards) if result["optimal_mask"] & (1 << i)}

    counts = Counter(key for b, result in zip(year, results) for key in winners(b, result))
    for target in roster:
        if counts[target]:
            continue
        for day, old, new, trial in replacements(year, target, results, roster, pools):
            result = evaluate(trial, roster, jobs, ratings)
            before = winners(year[day], results[day])
            after = winners(trial, result)
            if misses(result, green_replacements=green_replacements, near_limit=near_limit):
                continue
            if target not in after or any(counts[k] == 1 for k in before - after):
                continue
            print(f"{trial.day}: {old} → {new} for {target}")
            year[day], results[day] = trial, result
            counts.subtract(before)
            counts.update(after)
            break
    boards[:365] = year


def report(boards, roster, ratings, jobs, *, green_replacements=True):
    results = [evaluate(board, roster, jobs, ratings) for board in boards]
    rotation = rotation_summary(boards, roster)
    del rotation["cards"]
    cards = card_summary(boards, results, roster)
    summary = {
        "start": boards[0].day, "end": boards[-1].day, "rotation": rotation,
        **summarize(results, green_replacements=green_replacements),
        "never_optimal": [key for key, card in cards.items() if not card["optimal"]],
        "never_near": [key for key, card in cards.items() if not card["near"]],
        "bosses": {
            boss: summarize([r for b, r in zip(boards, results) if b.encounter[0] == boss],
                            green_replacements=green_replacements)
            for boss in sorted({key for key, _ in jobs})
        },
        "cards": cards,
    }
    if len(boards) == DAYS:
        summary["benchmarks"] = {b.day: r for b, r in zip(boards, results, strict=True)}
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", choices=CALENDARS, default="tides-2")
    parser.add_argument("--generate", type=Path, help="Write a new calendar here instead of reading the selected version")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    roster, ratings, jobs = load()
    pools = {name: [key for key, card in roster.items() if tier(card["price"]) == name]
             for name in TIER_SIZES}
    green = args.version == "tides-2"
    if args.generate:
        boards = generate(roster, ratings, jobs, pools, green_replacements=green)
        cover_winners(boards, roster, ratings, jobs, pools, green_replacements=green)
    else:
        boards = [Board(str(EPOCH + timedelta(days=i)), (row["boss"], row["middle"]), 14, tuple(row["ids"]))
                  for i, row in enumerate(read_json(CALENDARS[args.version]))]
    if Counter(board.encounter for board in boards) != {key: DAYS // len(jobs) for key in jobs}:
        raise ValueError("Unbalanced encounter rotation")
    for i, board in enumerate(boards):
        if len(set(board.cards)) != 18 or Counter(tier(roster[k]["price"]) for k in board.cards) != TIER_SIZES:
            raise ValueError(f"Invalid shop on {board.day}")
        if board.encounter[0] == boards[i - 1].encounter[0] or not set(board.cards).isdisjoint(boards[i - 1].cards):
            raise ValueError(f"Consecutive appearances on {board.day}")
        if len(set.union(*(set(boards[i - j].cards) for j in range(7)))) != len(roster):
            raise ValueError(f"Incomplete coverage in week ending {board.day}")
    full = report(boards, roster, ratings, jobs, green_replacements=green)
    if full["pass_all"] != DAYS:
        raise ValueError(full["misses"])
    if full["never_optimal"]:
        raise ValueError(f"Missing winners: {full['never_optimal']}")
    print(f"{full['pass_all']} passed, {full['best']} best scores in tenths")
    if args.generate:
        rows = [dict(boss=b.encounter[0], middle=b.encounter[1], ids=b.cards) for b in boards]
        args.generate.write_text("[\n" + ",\n".join("  " + json.dumps(row) for row in rows) + "\n]\n")
    if args.report:
        rows = [(b, full["benchmarks"][b.day], None) for b in boards]
        prices = premium_report(rows, roster, jobs, ratings, screened=False)
        for key in ("pair_dates", "green_pair_dates", "green_near_pair_dates"):
            full[key] = prices[key]
        # A tied optimum may include a missed phase. Confirm coverage on all-green winners alone.
        winners = set()
        for board, result, _ in rows[:365]:
            for assignment in near_assignments(board, result, roster, jobs, ratings):
                scores = [score for _, score, _ in assignment]
                if min(scores) >= CLEAR_SCORE and sum(scores) == result["best"]:
                    winners.update(key for _, _, group in assignment for key in group)
        if winners != roster.keys():
            raise ValueError(f"Missing all-green winners in first year: {roster.keys() - winners}")
        rng = Random("tides-1:uniform")
        uniform = [Board(b.day, b.encounter, b.budget, tuple(
            key for name, size in TIER_SIZES.items() for key in rng.sample(pools[name], size)
        )) for b in boards]
        data = {"cycle": full, "profiles": profile_summary(roster, ratings)}
        for name, sample in (("selected", boards), ("uniform", uniform)):
            data[name] = {"year": report(sample[:365], roster, ratings, jobs, green_replacements=green),
                          "holdout": report(sample[365:], roster, ratings, jobs, green_replacements=green)}
        args.report.write_text(json.dumps(data, indent=2) + "\n")


if __name__ == "__main__":
    main()
