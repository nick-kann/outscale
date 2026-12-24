"""Rerun v17-style shop selection on the prototype fixtures, independently of rotation."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from datetime import timedelta
from functools import partial
import json
from pathlib import Path
from random import Random

from calendar_audit import (
    Board, SUITES, TIER_SIZES, card_summary, evaluate, load_inputs, reachable_budget, shuffled_cycles,
    summarize, tier,
)


def shortfall(result):
    """v17 soft misses in tenths. Only all-green optima reach this step."""
    return (10 * max(0, result['ties'] - 3) + max(0, result['near'] - 10)
            + max(0, 380 - result['best']) + max(0, result['og_gap'] - 15)
            + bool(result['all_mask_13']))


def screen_day(pair, roster, encounters, ratings):
    day, boss = pair
    rng = Random('outscale-screen-v1:' + day)
    pools = [[key for key, card in roster.items() if key != boss and tier(card['price']) == name]
             for name in TIER_SIZES]
    closest = None
    for attempt in range(1, 577):
        cards = tuple(key for pool, size in zip(pools, TIER_SIZES.values())
                      for key in rng.sample(pool, size))
        budget = reachable_budget(roster, cards, rng.randint(12, 14))
        board = Board(day, boss, budget, cards)
        result = evaluate(board, roster, encounters, ratings)
        if not result['green']:
            continue
        if closest is None or shortfall(result) < shortfall(closest[1]):
            closest = board, result, attempt
            if shortfall(result) == 0:
                break
    if closest is None:
        raise RuntimeError(f'{day} {boss}: no all-green optimum in 576 tries')
    return closest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ratings', type=Path)
    parser.add_argument('--rescore', nargs='+', type=Path, default=[],
                        help='Re-evaluate the same selected shops with these other ratings')
    parser.add_argument('--suite', choices=SUITES, default='training')
    parser.add_argument('--workers', type=int, default=2)
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    roster, _, encounters, versions = load_inputs([args.ratings, *args.rescore])
    version, ratings = next(iter(versions.items()))
    start, count = SUITES[args.suite]
    bosses = shuffled_cycles(encounters, Random(f'outscale-calendar-v1:{start}:proposal-4:boss'))
    days = [(str(start + timedelta(days=i)), next(bosses)) for i in range(count)]
    run = partial(screen_day, roster=roster, encounters=encounters, ratings=ratings)
    with ProcessPoolExecutor(args.workers) as pool:
        boards, results, attempts = zip(*pool.map(run, days))
    report = summarize(results)
    report.update(version=version, start=boards[0].day, end=boards[-1].day,
                  candidates=sum(576 if shortfall(r) else n for r, n in zip(results, attempts)),
                  cards=card_summary(boards, results, roster))
    print(version, args.suite, {k: v for k, v in report.items() if k != 'cards'})
    for label, trial in versions.items():
        if label == version:
            continue
        fixed = [evaluate(board, roster, encounters, trial) for board in boards]
        summary = summarize(fixed)
        print('Fixed shops', label, summary)
        summary['cards'] = card_summary(boards, fixed, roster)
        report.setdefault('rescored', {})[label] = summary
    if args.output:
        args.output.write_text(json.dumps(report, indent=2) + '\n')


if __name__ == '__main__':
    main()
