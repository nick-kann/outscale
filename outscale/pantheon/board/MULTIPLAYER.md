# Saved two-player duels

## How to play

**Beta** is selected on a fresh visit. To try **Ascension**, the host selects it before choosing **Two players → Create lobby**. Guests follow the host’s rules automatically, even when entering a code from the other mode. Each mode has a separate custom deck. Leaving a room restores the guest’s previous menu choice.

In Ascension, all 90 fighters are temporarily available. Put your captain first. Both players see the two captains when the duel starts, after both ready confirmations. Your hand, draw pile, and pending promotions stay private. Each team has six field slots. Select your captain’s portrait during planning to spend energy on a promotion. The rank changes when the round resolves. In **Pass & play**, each player sees both captains after taking the device and before planning round one.

Share the eight-character room code or use **Copy link**. The guest can open the link or enter the code under **Two players** and press **Join**. Lowercase works too.

The host has ten minutes from room creation to accept a guest. Both screens show the same four-character guest ID. Check the ID with your opponent if the link may have been forwarded. Only one request can wait at a time. **Decline** clears the request and leaves the code active until it expires. A waiting guest can browse decks and set a name. **Accept** opens chat and lets the guest ready up.

Select **Set name** on your side of the arena. Enter up to 24 characters and choose **Save**. Select your name again to change it or save an empty field to clear it. Names appear in the lobby, chat and battle header for this duel and its rematches. The host sees a waiting guest’s chosen name. Anyone can choose a display name.

The host picks **Ashen Strand** or **Laurel Falls** in the lobby. Both players see the same arena. Switching maps keeps your deck selection and clears both ready confirmations. The arena stays fixed through the duel, reloads and rematches. In new rooms, the map determines the [event every fourth round](../board-design.md#arena-events). Both seats see the same forecast. The ridge pushes fighters before either player plans the new round.

Use the arrows to select a preset. Tap or click the deck name or **Browse decks** to open the full list and custom deck editor. Both players can choose before or after the guest joins. Hover over a lobby portrait or a deck sprite to read the fighter’s card. Click or tap to keep it open. Press Escape or tap outside to close it. Your opponent sees your ready status and chat messages. Your deck stays private. Choose **Ready up** to confirm, or **Unready** to change your deck before the other player confirms. The duel begins as soon as both players are ready.

A room with two players lasts 24 hours from the last accepted action. Returning from another app or reloading the same tab fetches the current phase. After closing a tab, open Pantheon in the same browser profile and choose **Resume duel**. During planning you can also use **Guide → Save & exit**. Confirming **Leave duel** ends an active game for both players.

- **Relaxed** is the default. Neither player forfeits for going offline. A clock is optional. With **3-minute turns**, the host can set the clock while neither player is ready. The first countdown starts when both players are ready and subsequent countdowns start when both players advance. A missed lock holds all fighters and skips summons. The players can still resume.
- At **Orders ready**, tap an order in the list or the matching fighter on the field to revise it before **Lock in**. When you have no fighters or summons, [**Pass round**](README.md#passing-a-round) submits an empty turn. The other player still gets to act.
- **Orders locked** means the server has saved the move. **Saving orders** means this browser will retry the same submission. Choose **Cancel lock** to return to your choices while the other player is still planning. If the second lock or the deadline arrives first, the round plays out. Canceling leaves the clock running. Both clients must support cancellation in a peer duel. Drafts stay in the browser. Use the same phone and browser. Private windows, clearing site data or changing browsers can lose the private key. Closing a tab does not end a match.
- New saved links end in an eight-character fragment such as `#K7M4X2Q9`. Existing `#duel=v3-` invitations keep their original join flow. A build without the room service uses a `#p=` link with a 22-character key. Those and earlier `#duel=v2-` peer links connect directly and require both tabs to stay open.

Keep the link private. Leaving before approval withdraws your request. Leaving after approval closes the lobby for both players.

## Battle chat

Select the speech bubble beside the Kraken on mobile or **CHAT** on desktop. A small marker signals unread messages. You can also tap a message banner to read and reply. On desktop the conversation opens over the commands. On a phone it replaces the bottom controls. Choose **Close**, press Escape or tap outside to return to your orders. Opening chat leaves the turn clock running.

After you lock orders, chat opens automatically beside the board on desktop and below it on phones. Select a fighter or team name to inspect abilities. Closing inspection restores chat and your draft. Playback takes over when the round resolves.

**Send** clears the input immediately. In battle, outgoing messages show **Sending…** until confirmed. You can keep typing. If delivery is uncertain, **Retry** reuses the same message ID and **Dismiss** removes the local pending line. Saved rooms return IDs only to the sender and ignore duplicates in the 32-message history.

The gold diamond marks unread messages. The banner shows the last two messages from either player, with your name in blue. Each line fades after four visible seconds. The countdown pauses when you switch tabs or an announcement covers the banner. During a burst, newer messages replace older ones and a count shows how many more arrived. Swipe sideways to dismiss the banner or choose **Mute** to turn off previews. You can still read messages in chat.

The most recent 32 messages carry over from the lobby through rematches. Each can contain up to 240 characters. Saved rooms keep the conversation until the room expires or is deleted. Reloading restores the log without replaying banners. Each player can send up to eight battle messages in four seconds in a saved room. Peer play requires two clients that support battle chat. Bot matches and pass and play have no chat.

During play, [Kraken reactions](README.md#kraken-reactions) travel once over the authenticated room socket or in a v2 peer packet. Only the other seat receives them. Every tap restarts that player’s picture and sound on both screens. The receiver checks the game number and filters duplicate peer packets. Saved rooms cap bursts at 30 taps per second per connection. Reconnecting never replays them. They leave orders, revisions, deadlines and room expiry unchanged.

## Authority and recovery

The [original architecture](../design-review.md#technology) uses a Worker and one SQLite-backed Durable Object per duel. [The Worker](rooms/worker.mjs) accepts HTTPS actions from the production origin. A hibernating WebSocket carries revision numbers and live reactions. Clients fetch the latest private snapshot when the revision changes, on returning to the game and periodically if a notification is lost. WebSocket loss never advances the simulation. Bots, same-device play and animation run locally.

[Room rules](rooms/game.mjs) validate both decks, shuffle on the server and verify compact orders with the shared [engine](engine.js) and [seat adapter](duel-views.mjs). Game, round, seat and a per-seat version identify each lock. Canceling increments that version so delayed requests cannot reinstate old orders or withdraw a newer lock. A repeated identical lock is safe. Stale or changed locks are rejected. The room serializes operations, persists before acknowledging and resolves once. The server retains the last replay until both players have advanced. The [client](saved-duel.js) receives its own hand, public state and projected replay. Neither draw pile, the rival hand, a hidden passenger during replay nor the rival's pending orders are returned.

Each browser generates a private random credential and keeps it in local storage. The server stores only its digest. The room code identifies the room. Only the host can promote a pending request to a seat. Until then the guest polls for the decision and receives no room snapshot or socket. Reopening an invite cannot reclaim another person's seat. The service sees private game data, so do not log request bodies, invites, credentials or raw snapshots. One alarm per room handles deadlines and cleanup. Room transport v3 and the board rules version are separate.

New Beta rooms use [board v12](RULES.md#ability-order-in-v12). An Ascension lobby uses `pantheon-captains-13`. A guest advertises support before requesting admission. The Worker returns the room version with the pending request so the guest can pick a compatible deck without receiving the room state. The version stays fixed through disconnects and rematches. The server sends Wukong’s real identity only to his owner until reveal.

Saved v11 rooms keep hits before ability movement, including on rematch. Saved rooms through v10 retain shared movement and post-shot displacement. Rooms through v9 keep post-movement returns. Rooms through v7 retain attacks before movement. V7 keeps straight shots through allies. Saved v6 rooms keep the [v6 roster](../board-v6.md) and friendly blocking through rematches. Existing v5 rooms keep arena events with their original attacks and cards. Existing v3 and v4 rooms keep their original rules through turns and rematches, without arena events. New clients can finish older rooms. Updated clients hide follow moves in v3 rooms.

New peer matches require compatible clients. In Ascension, peers send their captain IDs only after both ready confirmations. Each peer resolves the full turn locally, so a modified browser could inspect Wukong’s identity or a hidden passenger after the exchange. Use saved rooms for server-enforced privacy.

## Deployment and cost

[GitHub Actions](../../../.github/workflows/pages.yml) runs the Pantheon tests, builds the server module outside the static site, deploys and verifies a disposable room, then supplies the tested Worker origin to the Pages build. No new DNS zone, paid service or player account is required. Use **Workers Free** with a registered workers.dev subdomain, the existing `CLOUDFLARE_ACCOUNT_ID` variable, Pages token `CLOUDFLARE_API_TOKEN` and an account-scoped `PANTHEON_WORKERS_TOKEN` secret with Workers Scripts Edit. A single existing token can provide both permissions. Re-run the Pages workflow on main after granting access. A first-time upload rejected for missing access can publish the v2 lobby if the account confirms no room service exists. An existing service must pass verification before publishing another build.

The [Workers Free allowances](https://developers.cloudflare.com/durable-objects/platform/pricing/) include 100,000 Durable Object requests, 100,000 SQLite rows written and 13,000 GB-s per day. The free plan may stop serving requests after a quota is exhausted. Monitor actual Worker and Durable Object totals, especially activity during long waits. Per-isolate burst controls are best effort. The project does not subscribe to paid plans.

## Local verification

From this folder, install the same Wrangler version as the workflow in a temporary directory and run a local Worker.

```sh
npm install --prefix /tmp/pantheon-cloud --no-save wrangler@4.177.0
node rooms/build.mjs
/tmp/pantheon-cloud/node_modules/.bin/wrangler dev --config rooms/wrangler.jsonc --local --port 8792 --var LOCAL:yes
```

In another terminal in this folder run the following checks.

```sh
node --test ../../pantheon-invites.test.mjs ../../pantheon-rooms.test.mjs ../../pantheon-friends.test.mjs
node rooms/check.mjs http://127.0.0.1:8792
PANTHEON_ROOMS=http://127.0.0.1:8792 node build.mjs
python3 tests/rooms.py
python3 tests/ascension_duels.py
```

The [Ascension duel test](tests/ascension_duels.py) checks both seat reveals in pass and play, a guest joining an Ascension host from Beta, an earned promotion, lock cancellation, a win and a rematch. Run the same test after rebuilding without `PANTHEON_ROOMS` to check offline peer play with the local test transport.

The [mobile browser test](tests/rooms.py) uses isolated profiles, tests code entry and link approval, checks names across reloads, restores a draft, reloads after locking, takes a seat offline, closes its tab, returns from the lobby, reloads during replay and rematch, and retries a submission lost offline. After a successful Worker deployment, run `python3 tests/rooms.py https://playoutscale.com/pantheon/`. Check real phone sleep, app switching and Wi-Fi to cellular separately. A build without `PANTHEON_ROOMS` runs the peer tests offline.
