"""Offline Tides shop and optional equipment comparison. Never writes the calendar."""

import argparse
from collections import Counter
from datetime import timedelta
from statistics import median

import tides
from calendar_audit import Board, TIER_SIZES, evaluate, misses, tier
from phase_roles import near_assignments
from solver import CLEAR_SCORE, FIT_UNITS, NEAR, SUBSTITUTE, score_team


def simple_picks(board, roster, weights, ratings):
    """A hindsight benchmark. Take the best solo card up to $5, starting at the finale."""
    picks = []
    left = board.budget
    for missions in ([weights[3]], [weights[2]], weights[:2]):
        def fit(k):
            return max(sum(w * FIT_UNITS[v] for w, v in zip(phase, ratings[k])) for phase in missions)
        eligible = (k for k in board.cards if k not in picks and roster[k]["price"] <= min(5, left))
        pick = min(eligible, key=lambda k: (-fit(k), roster[k]["price"], k))
        picks.append(pick)
        left -= roster[pick]["price"]
        yield (fit(pick) + 2) // 4


def equipment(board, result, roster, jobs, ratings, green):
    """One optional purchase. Re-score both openings and re-sort backups after equipping."""
    prices = [roster[k]["price"] for k in board.cards]
    stats = [ratings[k] for k in board.cards]
    base = result["best"]
    baseline = {ids for score, ids in green if score >= base - NEAR}
    scores = {1: [], 2: []}
    # A +1 rating adds at most 1.5 points before rounding (three dots).
    # Allow two points for rounding and reordering, plus the one-point comparison.
    for team in near_assignments(board, result, roster, jobs, ratings, window=NEAR + 20):
        ids = frozenset(k for _, _, row in team for k in row)
        left = board.budget - sum(roster[k]["price"] for k in ids)
        if not left:
            continue
        picks = [[board.cards.index(k) for k in row] for _, _, row in team]
        for k in ids:
            i = board.cards.index(k)
            for stat in (1, 2):  # Speed boots or a Defense shield
                model = stats.copy()
                model[i] = list(stats[i])
                model[i][stat] = min(7, model[i][stat] + 1)
                for route in (0, 1):
                    parts = score_team(prices, model, jobs[board.encounter], board.budget, picks, route)
                    scores[min(left, 2)].append((sum(parts), min(parts) >= CLEAR_SCORE, ids))

    summary = {}
    for cost in (1, 2):
        offers = scores[2] + scores[1] if cost == 1 else scores[2]
        best = max(base, max((s for s, _, _ in offers), default=0))
        plain = {ids for s, ids in green if s >= best - NEAR}
        equipped = {ids for s, clear, ids in offers if clear and s >= best - NEAR}
        teams = plain | equipped
        summary.update({
            f"item{cost}_beats": best > base,
            f"item{cost}_green_best": best == base or any(clear and s == best for s, clear, _ in offers),
            f"item{cost}_optional": bool(plain and equipped),
            f"item{cost}_required": not plain,
            f"item{cost}_new_team": bool(equipped - baseline),
            f"item{cost}_teams": len(teams),
            f"item{cost}_forced": bool(teams and frozenset.intersection(*teams)),
        })
    return summary


def measure(board, roster, jobs, ratings, screen, items, winners):
    result = evaluate(board, roster, jobs, ratings)
    assert not misses(result, **screen)
    top = result["best"]
    green = []
    for team in near_assignments(board, result, roster, jobs, ratings, window=top - 3 * CLEAR_SCORE):
        if min(s for _, s, _ in team) >= CLEAR_SCORE:
            green.append((sum(s for _, s, _ in team), frozenset(k for _, _, row in team for k in row)))
    near = {ids for score, ids in green if score >= top - NEAR}
    best = {ids for score, ids in green if score == top}
    assert best
    winners.update(*best)
    splits = {tuple(sorted(roster[k]["price"] for k in ids)) for ids in near}
    simple = list(simple_picks(board, roster, jobs[board.encounter], ratings))
    observations = dict(
        simple_clear=min(simple) >= CLEAR_SCORE,
        simple_near=min(simple) >= CLEAR_SCORE and sum(simple) >= top - NEAR,
        simple_best=sum(simple) == top,
        score=top / 10, assignments=result["near"], teams=len(near),
        forced=bool(frozenset.intersection(*near)),
        forced13=bool(frozenset.intersection(*(ids for s, ids in green if s >= top - SUBSTITUTE))),
        forced_clear=bool(frozenset.intersection(*(ids for s, ids in green))),
        three=any(len(ids) == 3 for ids in best),
        splits=len(splits) > 1, both_prices=min(map(max, splits)) < 6 <= max(map(max, splits)),
        route_a=result["scores"][0] > result["scores"][1],
        route_b=result["scores"][1] > result["scores"][0],
    )
    if items:
        observations.update(equipment(board, result, roster, jobs, ratings, green))
    return observations


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, choices=(10, 20), default=10)
    parser.add_argument("--green", action="store_true")
    parser.add_argument("--items", action="store_true")
    args = parser.parse_args()
    roster, ratings, jobs = tides.load()
    screen = dict(green_replacements=args.green, near_limit=args.limit)
    if args.limit != 10:
        pools = {t: [k for k, c in roster.items() if tier(c["price"]) == t] for t in TIER_SIZES}
        boards = tides.generate(roster, ratings, jobs, pools, **screen)
        tides.cover_winners(boards, roster, ratings, jobs, pools, **screen)
    else:
        calendar = tides.CALENDARS["tides-2" if args.green else "tides-1"]
        boards = [Board(str(tides.EPOCH + timedelta(days=i)), (d["boss"], d["middle"]), 14,
                        tuple(d["ids"])) for i, d in enumerate(tides.read_json(calendar))]
    assert [b.encounter for b in boards] == tides.schedule(jobs)
    year, holdout, rows = set(), set(), []
    for i, board in enumerate(boards):
        assert len(set(board.cards)) == 18
        assert Counter(tier(roster[k]["price"]) for k in board.cards) == TIER_SIZES
        assert set(board.cards).isdisjoint(boards[i-1].cards)
        assert set.union(*(set(boards[i-j].cards) for j in range(7))) == roster.keys()
        rows.append(measure(board, roster, jobs, ratings, screen, args.items, year if i < 365 else holdout))
    print("Missing first-year winners", sorted(roster.keys() - year))
    print("Metric | 504 days | first 365 | last 139")
    for key in rows[0]:
        aggregate = sum if isinstance(rows[0][key], bool) else median
        print(key, *(aggregate(row[key] for row in group) for group in (rows, rows[:365], rows[365:])))
    for boss in sorted({b.encounter[0] for b in boards}):
        print(boss, [sum(row[k] for row, b in zip(rows, boards) if b.encounter[0] == boss)
                     for k in ("route_a", "route_b")])


if __name__ == "__main__":
    main()
