"""Count each $2 recruit's phase role in all near-best assignments."""
import argparse
import json
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from datetime import date, timedelta
from functools import partial
from random import Random

from calendar_audit import shuffled_cycles
from proposal6 import ROOT, load_models
from six_screen import screen_selected
from solver import CLEAR_SCORE, FIT_UNITS, NEAR, PHASE_CAP, _phase_groups

TARGETS = {"david", "tinker", "piper"}


def near_assignments(board, result, roster, encounters, ratings, *, window=NEAR):
    ids = board.cards
    prices = [roster[key]["price"] for key in ids]
    budget = board.budget
    cutoff = result["best"] - window
    # Near-best always covers all three phases on a screened board.
    assert cutoff > 2 * PHASE_CAP
    group_budget = budget - sum(sorted(prices)[:2])
    weights = encounters[board.encounter]
    fits = [[sum(weight * FIT_UNITS[rating] for weight, rating in zip(phase, ratings[key], strict=True))
             for key in ids] for phase in weights]
    groups = [_phase_groups(prices, phase_fits, group_budget) for phase_fits in fits]
    opening_b = {mask: score for score, _, mask in groups[1]}
    middle, finale = [sorted(phase, reverse=True) for phase in groups[2:]]
    endings = [[group for group in finale if group[1] <= limit] for limit in range(budget + 1)]
    for a, cost_a, mask_a in groups[0]:
        b = opening_b[mask_a]
        opening = max(a, b)
        for m, cost_m, mask_m in middle:
            if opening + m + PHASE_CAP < cutoff:
                break
            remaining = budget - cost_a - cost_m
            if remaining < 0 or mask_a & mask_m:
                continue
            for f, _, mask_f in endings[remaining]:
                if opening + m + f < cutoff:
                    break
                if (mask_a | mask_m) & mask_f:
                    continue
                assignment = []
                for mask, phase, score in zip((mask_a, mask_m, mask_f), (int(b > a), 2, 3), (opening, m, f)):
                    indices = [i for i in range(len(ids)) if mask & (1 << i)]
                    indices.sort(key=lambda i: (-fits[phase][i], ids[i]))
                    assignment.append((phase, score, [ids[i] for i in indices]))
                yield assignment


def measure(rows, roster, jobs, ratings):
    totals = {key: Counter() for key, card in roster.items() if card["price"] == 2}
    green_examples = {}
    lead_examples = {}
    backup_examples = {}
    for board, result, _ in rows:
        if result is None:
            raise ValueError(f"No screened board for {board.day}")
        assignments = list(near_assignments(board, result, roster, jobs, ratings))
        assert len(assignments) == result["near"], board.day
        included = set()
        leads = set()
        backups = set()
        green_leads = set()
        clear_leads = set()
        green_backups = set()
        for assignment in assignments:
            green = all(score >= CLEAR_SCORE for _, score, _ in assignment)
            for phase, score, cards in assignment:
                lead, *support = cards
                included.update(cards)
                leads.add(lead)
                backups.update(support)
                if score >= CLEAR_SCORE:
                    clear_leads.add(lead)
                if green:
                    green_leads.add(lead)
                    green_backups.update(support)
                example = {"day": board.day, "encounter": board.encounter,
                           "budget": board.budget, "phase": phase, "assignment": assignment}
                if lead in TARGETS:
                    lead_examples.setdefault(lead, example)
                    if green:
                        green_examples.setdefault(lead, example)
                if green:
                    for key in TARGETS.intersection(support):
                        backup_examples.setdefault(key, example)
        assert sum(1 << i for i, key in enumerate(board.cards) if key in included) == result["any_mask"], board.day
        for key in set(board.cards) & totals.keys():
            counts = totals[key]
            counts["offers"] += 1
            counts["near"] += key in included
            counts["lead"] += key in leads
            counts["backup"] += key in backups
            counts["backup_only"] += key in backups - leads
            counts["green_lead"] += key in green_leads
            counts["clear_phase_lead"] += key in clear_leads
            counts["green_backup"] += key in green_backups
    return {"days": len(rows), "counts": totals, "green_lead_examples": green_examples,
            "lead_examples": lead_examples, "green_backup_examples": backup_examples}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("year", type=int, choices=(2027, 2035))
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    _, (_, roster, ratings), jobs, _, _, encounters = load_models(
        ROOT / "roster-v6.json", ROOT / "ratings-v8.json"
    )
    start = date(args.year, 1, 1)
    count = 365 if args.year == 2027 else 120
    bosses = shuffled_cycles(encounters, Random(f"outscale-calendar-v1:{start}:proposal-4:boss"))
    dates = [(str(start + timedelta(days=i)), next(bosses)) for i in range(count)]
    screen = partial(screen_selected, roster=roster, encounters=jobs, ratings=ratings)
    with ProcessPoolExecutor(args.workers) as pool:
        rows = list(pool.map(screen, dates))
    print(json.dumps(measure(rows, roster, jobs, ratings), indent=2))


if __name__ == "__main__":
    main()
