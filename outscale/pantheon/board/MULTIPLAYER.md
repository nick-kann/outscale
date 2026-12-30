# Keeping a friend duel alive

## Current playtest

The two browser tabs hold the match. [Link v2](link.js) uses PeerJS and WebRTC with an encrypted EMQX fallback. Once both seats join, a connection gap no longer closes the match. Returning from another app retries pending messages with the same seat and sequence numbers. If the browser discards either page, its private hand, match and pending orders are lost. A fresh link cannot reconstruct them.

## Options for production

| Approach | Survives a lost tab? | Tradeoff |
| --- | --- | --- |
| Keep v2, add browser checkpoints | Sometimes, on the same browser | Cheapest bridge. Recovery depends on both clients retaining consistent private state, including any sealed orders and pending acknowledgments. |
| Replace public services with managed TURN or a dedicated WebSocket relay | No, for a relay alone | More control over connectivity. Neither option saves game state. TURN still requires signaling and WebRTC. |
| Save one match per Cloudflare Durable Object | Yes, given a valid seat credential | A small service owns both seats, validates orders, resolves turns once and restores each player's private view. Requires a Worker deployment and trusted server access to private data. |
| Persist games in a managed database such as Supabase | Yes, with a trusted resolver and seat authentication | Useful if accounts, history and rankings are imminent. Requires transactional round resolution, private access rules and a separate way to notify clients. |

## Recommendation for the next multiplayer milestone

Keep the static site and current invite flow. Test a separate Worker with one SQLite-backed Durable Object per match. Pantheon needs two submissions per round. All movement and effects already run locally. Start with HTTPS for actions and reconnects. Use a hibernating WebSocket for notifications or poll only while waiting. A missing notification must never lose a move.

1. Exchange a one-use guest invite for a seat-specific resume credential. Keep the host credential separate. The shared link must never grant access to a claimed seat. No accounts required. Offer **Resume duel** on the same browser until inactivity expiry.
2. Validate deck submissions and shuffle on the server. Reuse the [engine](engine.js) and [seat projection](duel-views.mjs). Return only public board data, the caller's hand and their own locked status. Filter opponent hands, piles, hidden passengers, private plans and delayed reveals on the server. Keep the server's shuffle seed private.
3. Record each lock durably before acknowledging it. Key a submission by match, game, round and seat. Accept identical retries, reject conflicting submissions and stale rounds. Commit the second lock, resolution and resulting position together. Keep the last replay until both seats have advanced. Pin active rooms to their rules version.
4. Resume by fetching the current revision after any interruption. Let a reconnected player finish watching the previous round at their own pace. End only on gameplay results, confirmed exit or a stated inactivity limit. Expire abandoned rooms and delete credentials and state. Limit room creation and avoid logging invite tokens, decks or orders.

## Rollout and cost

Test behind a separate invite version. Keep existing v2 games on their original path. Check one or both phones switching apps, a discarded tab, Wi-Fi to cellular, duplicate locks, dropped acknowledgments, simultaneous submissions, rematches and attempted seat reuse. Compare public state after every round and verify opponents never receive private fields. Record join failures and time to resume without storing game contents.

Cloudflare requires a [separate Durable Object Worker](https://developers.cloudflare.com/pages/functions/bindings/#durable-objects). The repository currently deploys Pages. Verify Worker permissions before rollout. The [free plan](https://developers.cloudflare.com/durable-objects/platform/pricing/) includes 100,000 Durable Object requests, 100,000 SQLite rows written and 13,000 GB-s per day. For 100 full 20-round games, two locks per round give 4,000 submissions per day before retries, joins and other operations. Actual storage writes, duration and account-wide use still matter. Avoid constant polling or per-second server timers. [Hibernation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) lets idle rooms sleep.
