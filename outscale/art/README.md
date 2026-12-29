# OUTSCALE art direction

See the [OUTSCALE roadmap and agent handoff](../roadmap.md) for current work and the [shop proposal](../README.md#proposed-first-shop) for candidate characters.

## Visual standards

**Commercial identity** — Both games use [Crest](../brand/crest.css) and the [Wildcard logo](../brand/wordmark.svg). The SVG contains the Kraken on a complete tilted card and outlined Bangers lettering. Keep the bottom edge and both corner diamonds visible at small sizes. Run `node outscale/art/build-brand.mjs` with ImageMagick 7 to regenerate the [192 px favicon](../brand/kraken.png), 180 px touch icon, multi-size ICO and [alternate foil wrapper](../brand/pack.svg) from the SVG. Keep the favicon URL stable.

**Homepage banners** — Run `node outscale/art/build-home.mjs` with ImageMagick 7 and AVIF support after replacing Sun Wukong, Athena, Zeus, Captain Hook, Cthulhu or Dracula. Ship the [exports](sizes/home/) with the updated sources. The [builder](build-home.mjs) crops the portraits for the stacked layout at 770 px and below. The Cthulhu crop serves both layouts. Check both sides of the breakpoint if you change the [banner framing](../brand/home.css). The WebP fallback uses the 384 px game portraits and a separate Cthulhu crop.

**Homepage animation** — [The picker](../brand/float.js) shuffles the roster and reuses the 64 × 72 playback sprites. Each character follows the same upward path for 72 seconds, including the space beyond the edges. The [CSS](../brand/home.css) gives each sprite a separate bob and tilt. Keep the logo and dates legible while sprites pass behind them. Check reduced motion and switching tabs when tuning the effect.

After changing a [playback sprite](sprites/), run `node outscale/art/build-floaters.mjs` from the repository root with ImageMagick 7. The [builder](build-floaters.mjs) packs all 90 characters into the [homepage sheet](../brand/sprites.webp) in roster order. Two transparent pixels on each side keep neighboring tiles out of view as characters tilt. Ship the updated sheet with the changed PNGs.

**Link preview mural** — The [static homepage preview](../brand/mural.css) shows [Sun Wukong](generated/scene-wukong.webp) facing the [Kraken](generated/kraken.webp) above [Poseidon](generated/scene-poseidon.webp) and the ship. If a source illustration changes, check its silhouette mask in `brand/` and re-export the share preview.

**Share artwork** — Capture the [homepage](http://127.0.0.1:4173/outscale/art/share.html?home), [Team Draft](http://127.0.0.1:4173/outscale/art/share.html?team-draft) and [Gauntlet](http://127.0.0.1:4173/outscale/art/share.html?gauntlet) layouts at 1200 × 630 and 1× density in Chrome after Bangers and the artwork load. Save the exports as `brand/home.png`, `brand/team-draft.png` and `brand/gauntlet.png`. The homepage uses the mural. The individual games reuse the Sun Wukong, Athena, Poseidon and Ares shop portraits. Only the exports ship.

Tides references include the [72 portraits in roster order](../previews/tides-roster.jpg), [four banner crops](../previews/tides-banners.png) and [playback scenes](../previews/tides-playback.png). For bosses, use a woodblock print unique to each setting with a strong silhouette, quiet space on the left for the title and the creature’s eyes near the right third. Test the shallow crop on both phone and desktop.

For Gauntlet boss art, use the middle row of the [texture comparison](../previews/banner-texture-comparison.png). The [Gauntlet stylesheet](../gauntlet/style.css) overlays [paper grain](paper.svg) at 33% opacity on the opening lineup, scouting banners and boss portraits. Keep the halftone dots on recruit art only. Check [Dracula](../previews/gauntlet-dracula.jpg) and [Fenrir](../previews/gauntlet-fenrir.jpg) for framing.

When replacing a portrait, check for a matching `generated/banner-<id>.webp`. The scouting card uses the portrait. The boss strip and arena backdrop use the wide illustration. Extend the approved scene to the left, keeping the face clear of the title. Check both crops on phone and desktop.

**Make the character, object and action recognizable at game size.** Give each subject a distinctive silhouette, a few deliberate colors and one or two details worth noticing. AI-assisted artwork is fine. Judge the finished piece beside the approved examples below.

| Where | Reference | What to preserve |
| --- | --- | --- |
| Shop and results | [Phone shop](../previews/phone-shop.webp) · [Expanded card](../previews/card.webp) | Use the [six primary references](#six-primary-references). Carry the same portrait from the shop through the result button and expanded card. |
| Playback cast | [Recruit sheet](harbor-sprites.png) | Small bitmap figures with natural proportions, strong profiles and recognizable equipment. |
| Playback scene | [Robin Hood’s shot](../previews/arrow.webp) · [Finale outcomes](../previews/battle-outcomes.png) | Crisp pixel edges, clear action and enough quiet space around the subjects to read them in motion. |

### What to avoid

- **Generic AI faces.** Watch for identical features, oversized heads, glossy anime eyes and doll-like skin. On a portrait, vary the brow, jaw, expression and viewing angle. On a tiny sprite, a single eye highlight can be enough.
- **Excess detail.** Speckled textures, tiny highlights on every surface, soft gradients and too many near-identical colors make sprites look like miniature high-resolution paintings. Group pixels into solid areas of light and shadow. Spend the brightest accent on a defining feature, such as the Kraken’s amber eye.
- **Geometric stand-ins.** Angular planes work well in the Art Deco portraits. The problem starts when a simple shape replaces the features that tell players what they’re looking at. A triangle could be a beam, blade or arrow. Give the arrow a shaft, feathered tail and metal point. Give a sea monster anatomy that makes sense even in silhouette.
- **Blur as a shortcut.** If the scene feels busy, remove texture, simplify the palette or redraw the shapes on the target grid. Blurring or shrinking a detailed painting can leave muddy edges. Keep the lighthouse and pier as sharp as the characters, with quieter colors behind the action.

## Character portraits

**Expressive Art Deco cartoon illustration.** A player should be able to say something about the recruit before reading a name, price or ability. “A god holds lightning” describes Zeus’s equipment. “He strikes a mountain without lifting his arm” describes the character.

### Six primary references

Use these unframed images to judge new work and revisions. All six now appear in the [active roster](../roster-v8.json). The letters identify options from the study. Choose framing independently for every recruit.

| [Sun Wukong](generated/scene-wukong.webp) | [Athena A](portrait-studies/athena-a.webp) | [Captain Hook D](portrait-studies/hook-d.webp) |
| --- | --- | --- |
| ![Wukong looking back with a grin](generated/scene-wukong.webp) | ![Athena with a raised brow and a watchful owl](portrait-studies/athena-a.webp) | ![Hook sighting past his silver hook](portrait-studies/hook-d.webp) |
| **Mischief.** He turns away but keeps his eyes on you. Clouds echo the curls of his headband. | **Foresight.** The raised brow and slight smile give away that she’s spotted the opening. The owl is just as alert. | **Vanity and menace.** The sweep of the hook leads into the one eye under the brim. The moustache repeats the curve. |

| [Mulan C](portrait-studies/mulan-c.webp) | [Zeus E](portrait-studies/zeus-e.webp) | [Minotaur D+](portrait-studies/minotaur-d-plus.webp) |
| --- | --- | --- |
| ![Mulan leaning forward over a charging horse](portrait-studies/mulan-c.webp) | ![Zeus casually striking a distant peak](portrait-studies/zeus-e.webp) | ![Minotaur staring from a golden labyrinth](portrait-studies/minotaur-d-plus.webp) |
| **Commitment.** Rider, rein and horse drive down the same diagonal. The scarf and plume show how fast they’re going. | **Effortless power.** Follow the loose wrist and one finger all the way to the tiny mountain. The distance is the joke. | **Contained fury.** He lowers his head between two sweeping horns and fixes you with a stare. The yellow maze separates the black mane from the background and distinguishes him from Hook. |

### Before drawing

Answer these seven questions in the brief. Check the recruit’s source story, role and card back before choosing a moment.

1. **Who is this?** Which trait makes this version distinct from the nearest lookalike in the shop?
2. **What are they feeling?** What will the brow, mouth, hands or stance do to show it? For a creature or hidden face, try the ears, weight distribution or angle of a weapon.
3. **What just happened?** Choose a specific action, reaction or pause. Where is the recruit looking, and why?
4. **Where is the viewer?** Choose the distance and angle that make the moment clear.
5. **Which colors belong to them?** Name the dominant ink, shadow, light and accent. What sits directly behind the face or identifying feature?
6. **What will a player remember?** Pick one relationship between the character and a prop, power or part of the setting that tells the story at a glance.
7. **What changes beside neighbors?** Compare head size, camera height, direction of movement and color against the closest cards. Mirroring a familiar pose still repeats it.

### Drawing the card

- **Act through shape.** Push proportions, brows, lids, jaw, hair and body language as far as the character warrants. A slight change in one eyelid can carry as much feeling as a shout. Preserve individual features and believable anatomy. Avoid interchangeable beauty faces, glossy eyes and a habitual chin-up hero pose.
- **Vary the framing.** Move close for a revealing expression. Exaggerate a reaction for comedy. Show a whole gesture for action, carve a silhouette with light for menace, or pull back when the setting explains a power. Combine approaches freely. There are no quotas. Borrow how a reference solves a problem and invent the recruit’s own pose.
- **Give the eye a path.** Start with one clear silhouette and one focal point. Use a prop, a glance or a sweeping shape to connect it to the next detail. Spend detail on the face and signature object. A setting can be as simple as the eclipse in [Anubis](generated/scene-anubis.webp). Avoid a generic burst behind every head.
- **Choose roughly four to six principal inks.** Use bold flat color, interlocking dark shapes, crisp angular shadow planes and sweeping curves. Separate adjacent shapes by hue or lightness. Save a strong accent for the telling detail. Compare the [original Cyclops](generated/scene-cyclops.webp) with the [revision](generated/action-cyclops.webp) to see how blue stone and an ivory eye isolate the turquoise iris. Check whether another recruit already owns the same palette.
- **Keep the print consistent.** Use a full-bleed vertical 3:4 composition. Leave typography, UI, borders, paper grain overlays and halftone to the layout. Keep the raw illustration free of visible dot screens. The earlier [Row C palette sheet](../outscale-palette.jpg) and [detail](../outscale-palette-detail.jpg) document the print finish.

### Reviewing existing portraits

See [Astra’s original 90-portrait review](portrait-review.md) for examples of each decision, along with the [final selections](portrait-review.md#after-the-review).

Start at the smallest three-column shop size with the name hidden and the print treatment on. Say who it is, what draws your eye first and what the recruit seems to be doing or thinking. Check the full-size art for details, then return to the [phone](../previews/portraits-phone.png) and [desktop](../previews/portraits-desktop.png) grids to judge variety. Record the exact file reviewed, a visible reason and what to preserve or change.

| Decision | Test | Next step |
| --- | --- | --- |
| **Keep** | Identity and personality or action read immediately. The composition holds up beside the cast. | Preserve this file. Name the detail that makes it work. |
| **Refine** | The moment works. A specific issue with expression, contrast, crop or silhouette weakens it. | Keep the moment and framing. Describe the smallest effective edit and how to check it. |
| **Reimagine** | Even with clearer color and a cleaner crop, the pose or premise would still feel interchangeable or obscure the story. | Propose a different moment and viewpoint grounded in the source. Preserve identifying cues. |

Use judgment for each portrait. A quiet pose can earn Keep. A dramatic pose can still need a new idea. A verdict on an active file does not transfer to its replacement.

## Making a new portrait

For each new recruit, follow the [Gauntlet card back guide](../README.md#writing-gauntlet-card-backs). Use the same character ID and source version for the story, portrait and playback sprite.

1. Choose the source story and the character's strongest identifying cue. Inspect one or two **unframed** [primary references](#six-primary-references) and answer the [seven questions](#before-drawing). Use the primary images for style only. For a revision, also supply the current portrait for identity and specify which features to retain. A screenshot of the sheet already contains the print effect and UI.
2. Fill in the brief below. Generate one portrait at a time. Review the first new card beside the current shop before producing a set.
3. Keep review-only studies outside the published asset paths. For a new recruit, export the approved full-bleed image as `generated/scene-<id>.webp`, 672 × 896 pixels. Keep the raw artwork free of typography, price tags, borders and halftone. Record the prompt, source, reference filenames, tool, date and edits in the asset log. For revisions, keep the study original and export the new version under a distinct name such as `action-<id>.webp`. When adopting a revision, check every active roster and follow the responsive artwork and homepage steps. Preserve historical links.
4. Apply the existing `.printed` class to the gallery section containing the cards. [gallery.css](../gallery.css) places [paper grain](paper.svg) at 0.55 overlay opacity and two staggered dot screens 1.5 CSS pixels apart on a 3-pixel repeat with multiply blending. Apply this once, to the portrait alone. Reuse that rule when testing the mobile shop.
5. At full size, trace each arm through the wrist to the grip. Follow each prop through its contact points, from the arrow on the bow to the chain joining both cuffs. Review the printed cards in the three-column phone and desktop layouts. Hide the name and check whether someone can recognize the character and guess a power. Check the eyes, hands, signature object, crop and any accidental text. Compare adjacent cards for repeated faces, colors or backgrounds. If a portrait feels weak, adjust the expression, pose, silhouette or lighting before adding ornament.
6. Check the smallest printed phone card at normal zoom with the name covered. Which feature catches your eye first? If the dots swallow the identifying feature or it blends into the scene, enlarge it, simplify the shapes behind it or increase the contrast. Check again with the print treatment on.

### Responsive artwork

After adding or replacing a portrait, run `node outscale/art/build-sizes.mjs` from the repository root with ImageMagick 7. The [generator](build-sizes.mjs) reads the current Gauntlet roster and boss tiers. Include the matching files under [sizes](sizes/) with the original art. Static previews and Pages serve these files directly. Retain prior versions' images for existing links.

The shop and packs use 240px and 384px copies, and Gauntlet also uses 480px portraits and 864px landscapes for scouting. The browser can select the original for larger views. Keep full-size sources for detail cards and scenery. Run `node --test outscale/performance.test.mjs` and compare the actual printed cards, pack reveal and boss crops at 320, 390 and 1512 CSS pixels.

### Reusable prompt for a new character

> Draw one original full-bleed vertical 3:4 portrait of [recruit and source]. Use the supplied OUTSCALE prints for illustration style only. Convey [trait] at the instant [specific moment]. Show [emotion] through [distinctive features, posture and eye target]. Frame [gesture and signature object, including hand placement] from [distance and angle] so [one memorable visual relationship] reads at phone size. Set it apart from [nearby portrait] through [specific difference]. Use expressive cartoon proportions and a vintage Art Deco screenprint with sweeping arcs, sharp planes, flat spot colors and deep connected shadows. Place [dominant, shadow, light and accent inks] so [focal point] stands clear of [simple setting motif]. Keep detail around [face or signature cue]. Avoid generic beauty faces, glossy rendering, gradients, heavy hatching, lettering, borders, UI and dot screens. The layout supplies the print finish.

For background on the earlier studies, the [original Row C prompts](palette-prompts.json) describe the edits to the earlier Deco files. Anubis used the separate `anubisRevision` prompt. For new portraits and revisions, use the brief above so the earlier subject's geometry and pose do not carry over.

## Source checks

Record the character source and the individual image rights separately. A public domain story does not give us permission to use someone else’s fan art.

- **Free art.** Prefer public domain or CC0 files. Check the individual item page, save the license and record any credit or adaptation requirements. [The Met Open Access](https://www.metmuseum.org/hubs/open-access) and [Wikimedia Commons](https://commons.wikimedia.org/) are starting points. Check [Creative Commons terms](https://creativecommons.org/cc-licenses/) before editing or distributing a file.
- **AI-assisted art.** Record the provider, model if known, date, prompt, reference rights, applicable terms and human edits. Review each result for resemblance to protected adaptations. Commercial use and exclusive ownership are separate questions. See [OpenAI terms](https://openai.com/policies/terms-of-use/) and [US Copyright Office guidance](https://www.copyright.gov/newsnet/2025/1060.html).
- **Release review.** Check use in the game, promotional images and share cards for intended markets. Keep private agreements and restricted source files outside the repository.

## Playback sprites

For Pantheon, follow the [fighter animation guide](fighter-animation.md) to turn a finished sprite into poses. It includes the editable Leonidas example and frame-by-frame review checks.

The [recruit sheet](harbor-sprites.png) follows [roster order](../roster.json). The shop sorts by price. The old `pixel-*.webp` portraits are gallery studies. Use the [bitmap cast](sprites/) for playback.

Compare the recruit with the closest lookalike on the pier at [64 × 72](../previews/sprite-refresh-leads.png) and [48 × 54](../previews/sprite-refresh-teammates.png). Hide the labels. Vary the stance, profile and position of the signature prop before adding detail. Keep natural proportions, hard edges, a small palette and feet aligned on the deck.

Check the [portrait, old sprite and revision](../previews/sprite-refresh.png) together. Keep the character’s skin tone and light the brow, nose and cheek even under a hat. Avoid filling the face with solid black. Preserve deliberate features such as Zorro’s mask and Anubis’s dark muzzle. If a profile hides the identifying feature, change the angle. Cyclops faces right with one broad turquoise eye above his nose. Check that the iris still has its own color after palette reduction.

**Use one pixel grid for the whole figure.** Keep the eyes, mouth and hair on the same grid as the hands and clothing. A one-pixel eye, a lit cheek and a stepped brow can carry an expression. Drop fine lashes, smooth outlines and stray highlights. Enlarge the [finished sprites](../previews/sprite-faces-detail.png) with nearest neighbor to check the edges. Then check the [lead](../previews/sprite-faces.png) and [teammate](../previews/sprite-faces-48.png) views for lost expressions and props that touch the face.

In the [five earlier comparisons on the Hydra pier](../previews/sprite-recognition.png), look down each column from the original to the revision and then to the closest match. Arthur raises Excalibur above his crown. In the [latest comparison](../previews/sprite-faces.png), Achilles lunges with his spear and his teal cape streams behind him. Hannibal points past his cloak while Leonidas holds his shield. Thor’s red beard and raised hammer separate him from Beowulf. Van Helsing presents a gold cross at arm’s length while Holmes leans over his lens. The Sandman’s open umbrella breaks the outline he once shared with Merlin.

For a new sprite, use the [shared prompt and examples](sprite-revisions.json). Supply the recruit’s current portrait for identity and an approved sprite for pixel scale. For a revision, include the old sprite first. For a new recruit, omit that image and adjust the image numbers. Choose a gesture and a prop position that stay clear of the face. Trim the transparent export, reduce it to at most 14 colors without dithering and align the feet on the bottom row of the 64 × 72 canvas.

### Harbor references

These dimensions describe the current artwork. Use them as starting points for future encounters.

- **Recruits** occupy 64 × 72 transparent canvases. Align their feet on the deck. Holmes’s lens, Medusa’s snakes and Robin’s bow should identify them even when the face is barely visible.
- **Gauntlet packs** use the same [gold Kraken pixel art](harbor/pack.png) in How to play and during recruitment. Keep the gold crimp above the wordmark so the [tear](../gauntlet/open-pack.js) clears the lettering.
- **Projectiles** need a readable shape and flight path. The [52 × 10 arrow](harbor/arrow.png) has red fletching, a wooden shaft and a silver head. It turns along its arc. Check that it reads differently from Medusa’s attack and a sword slash before impact.
- **Bosses** need a recognizable silhouette at first sight. The [110 × 72 Kraken](harbor/kraken.png) has an off-center mantle, one visible amber eye and curling arms lined with suckers. The earlier symmetrical head with two forward-facing eyes looked human.
- **Backgrounds** use a [native 320 × 180 grid](../harbor-coast.js) with smoothing disabled. Build the scene from crisp color bands, stepped silhouettes and selective reflections. Keep the area behind the action clear.
- **Phase changes** should be visible without reading the caption. Phase 2 targets a single arm at the pier. In Phase 3 a flare draws the full Kraken to the surface. The Kraken sends a wave at the pier before following the flare. Show the distance gained by moving it toward the horizon. Only Fenrir uses chains. Attach them to his moving collar and shoulder and keep the stakes planted. Stamp the outcome and score inside the scene.

![Phase 2. Robin Hood fires a feathered arrow at a curling tentacle.](../previews/arrow.webp)

![Phase 3. Clear, partial success and failure for the Kraken, Fenrir, Hydra and Cthulhu.](../previews/battle-outcomes.png)

### Review before expanding a set

1. Try one new asset beside the existing cast. Check the three-column phone shop with names hidden or watch the scene at normal speed on phone and desktop.
2. Check recognition first. Can you identify the recruit, the target and the action without a label? If two subjects are easy to confuse, revise the silhouette, pose or signature prop first.
3. Pause on a busy frame. Check that the projectile, target and outcome remain legible against the backdrop. Look for blurred edges, stray pixels, repeated faces and highlights that compete with the action.
4. Watch a clear, partial success and failure. Confirm that the scene communicates the outcome and the score stamp stays readable.

## Asset log

**Pantheon fighter animation, 2026-12-29 UTC.** Built the [Leonidas study](fighter-animation.md) from the [existing sprite](sprites/leonidas.png) with pixel edits and linked cels exported by a Node script. Verified the Aseprite frames against the reviewed drawings. The walk and victory are approved as references. The playback PNG is unchanged.

**Ra and Gauntlet banners, 2026-12-29 UTC.** [Ra E · Rebirth](generated/portrait-ra.webp) completes the portrait selections. The wide scenes for [Captain Hook](generated/banner-hook.webp), [Minotaur](generated/banner-minotaur.webp) and the [Wicked Witch](generated/banner-witch.webp) extend their approved portraits. The [prompts, references and export details](ra-and-banners.json) cover all four images generated with OpenAI built-in image generation under the [OpenAI terms](https://openai.com/policies/terms-of-use/). Commercial clearance and player recognition remain open.

**Second round of portraits, 2026-12-29 UTC.** The [14 selected illustrations](portrait-review.md#second-round) use [these prompts and OUTSCALE references](portrait-picks.json) with OpenAI built-in image generation under the [OpenAI terms](https://openai.com/policies/terms-of-use/). Promoted the reviewed 672 × 896 WebPs unchanged. Rebuilt 240 and 384 px sizes, the Wicked Witch’s 480 px scouting image and the Gauntlet share image with Ares. Kept the original URLs available. Commercial clearance and player recognition remain open.

**Portrait direction studies, 2026-12-29 UTC.** The [five selections and two Minotaur source studies](portrait-studies/prompts.json) used OpenAI built-in image generation under the [OpenAI terms](https://openai.com/policies/terms-of-use/). The references come from the OUTSCALE portraits logged below. Sun Wukong retains his original file. The [five approved portraits](portrait-review.md#selected-studies) ship unchanged as 672 × 896 WebPs under distinct `generated/portrait-<id>.webp` names. The study folder stays outside Pages. Rebuilt the responsive sizes, six Athena, Hook and Zeus homepage crops and the Team Draft share image. Commercial clearance and player recognition remain open.

The [Tides prompts](tides-prompts.json) record the 2026-12-23 UTC OpenAI built-in imagegen runs under the [OpenAI terms](https://openai.com/policies/terms-of-use/). Character sources and IDs follow the six rotation groups in [proposal 6](../roster-v6.json).

- 54 full-bleed portraits use the project’s Tesla and Anubis prints for style. Each prompt combines the common prefix and the entry keyed by recruit ID. Center crop to 672 × 896 WebP at quality 91. Achilles uses a running pose to distinguish him from Leonidas.
- Nine transparent six-figure sheets follow roster order. The two revision sheets replace nine sprites by ID. Separate the figures, trim, reduce to 14 colors and align at the foot of a 64 × 72 canvas. Remove stray specks on Peter’s sprite.
- The first Cthulhu, Hydra and Fenrir studies used the earlier Kraken banner as a reference. Export 1600 × 900 WebP at quality 92. Their three transparent figures share a sheet in that order. Export at 110 × 72 with 20 colors. The three backgrounds use separate text prompts and 320 × 180 PNGs with 32 colors.

The [first comparison sheet](../outscale-cards.jpg) and its [prompt set](prompts.json) document the initial exploration. Row C of the later palette study established the print finish. Use the [six primary references](#six-primary-references) for new work. Commercial rights review remains separate.

| File | Character and source version | Artist or generator, date and source | License or terms | Edits and credit | Review status |
| --- | --- | --- | --- | --- | --- |
| [55 revised sprites](../previews/sprite-refresh.png) | [Proposal 8 sources](../roster-v8.json) | OpenAI built-in imagegen, 2026-12-28 to 2026-12-29 UTC, [prompts and references](sprite-refresh.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Revised faces, gestures and equipment. Adjusted palettes and individual pixels at 64 × 72. Rebuilt the [first 18](harbor-sprites.png) and [homepage sheet](../brand/sprites.webp). | Reviewed all 90 at both playback sizes and sampled the homepage at phone and desktop widths. Player recognition pending. |
| [12 revised sprites](../previews/sprite-faces.png) | [Proposal 8 sources](../roster-v8.json) | OpenAI built-in imagegen, 2026-12-26 to 2026-12-27 UTC, [prompts, references and palettes](sprite-face-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Revised profiles, poses and props. Exported each figure on one 64 × 72 grid with hard transparency and at most 14 colors. Updated the [recruit sheet](harbor-sprites.png). | Reviewed all 12 at both playback sizes and [6× magnification](../previews/sprite-faces-detail.png). Player recognition pending. |
| [18 expansion sprites](sprites/) | [Expansion designs](expansion.md) in [trial order](../balance/expansion-v3.json) | OpenAI built-in imagegen, 2026-12-26 UTC, [prompts, references and palettes](expansion-sprite-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Trimmed, reduced to 14 colors or fewer without dithering and aligned each figure at the foot of a 64 × 72 transparent canvas. | Checked [lead](../previews/expansion-sprites.png) and [teammate](../previews/expansion-sprite-pairs.png) sizes on the Hydra pier. Ten portraits available for comparison. Player recognition pending. |
| [Arthur](sprites/arthur.png), [Hannibal](sprites/hannibal.png), [Thor](sprites/thor.png), [Van Helsing](sprites/helsing.png) and [Sandman](sprites/sandman.png) | [Proposal 6 sources](../roster-v6.json) | OpenAI built-in imagegen, 2026-12-26 UTC, [prompts and OUTSCALE references](sprite-revisions.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Enlarged Arthur’s crown and revised the other four poses. Trimmed alpha, selected palettes and aligned 64 × 72 exports on the deck. | [Team Draft comparison](../previews/sprite-recognition.png) and Gauntlet playback. Player recognition pending. |
| [Cerberus](generated/action-cerberus.webp), [Minotaur](generated/action-minotaur.webp), [Odysseus](generated/action-odysseus.webp), [Beowulf](generated/action-beowulf.webp) and [Tinker Bell](generated/action-tinker.webp) | [Proposal 6 sources](../roster-v6.json) | OpenAI built-in imagegen, 2026-12-26 UTC, [prompts](action-prompts.json) using the original OUTSCALE portraits and Anubis for style | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Separated the hound heads, horns and claw from the backgrounds. Simplified the sail and clockwork. Refined Tinker Bell’s hand and wing tips. Exported at 672 × 896 WebP, quality 92. | Team Draft and Gauntlet |
| [Cyclops](generated/action-cyclops.webp) | Polyphemus from Homer’s Odyssey | OpenAI built-in imagegen, 2026-12-26 UTC, [prompt and OUTSCALE references](action-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Reworked the [original portrait](generated/scene-cyclops.webp) with blue stone, sienna skin and a turquoise iris. Exported at 672 × 896 WebP, quality 92. | Checked the printed shop at 320, 390 and 1512 CSS pixels |
| [generated](generated/) · ink, paint, cel, deco, pixel | Nine subjects per set, described in [prompts.json](prompts.json) | OpenAI built-in imagegen, 2026-12-23 UTC, text only | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Scaled to 672 × 896 WebP and framed in CSS | Visual comparison only |
| [generated](generated/) · brush, prism | Same nine subjects, using the original deco and ink portraits as references | OpenAI built-in imagegen, 2026-12-23 UTC, [hybrid prompts](hybrid-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | 672 × 896 WebP, framed in CSS | Visual comparison only |
| [generated](generated/) · palette, scene | Same nine subjects, each edited from the corresponding original deco portrait | OpenAI built-in imagegen, 2026-12-23 UTC, [palette prompts](palette-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | 672 × 896 WebP, grain and dots applied in CSS | scene approved for style, palette retained for comparison |
| [Ten shop portraits and Kraken banner](generated/) | Sources in [proposal 5](../roster.json) and the mythical Kraken | OpenAI built-in imagegen, 2026-12-23 UTC, [prompts and original style references](harbor-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Center cropped to 672 × 896 WebP for cards and 1600 × 900 for the banner | Local playtest |
| [Legends banners](../previews/tides-banners.png) | Kraken’s blood moon, Hydra’s Greek ruins, Fenrir swallowing the sun and Cthulhu’s black sun | OpenAI built-in imagegen, [original prompts and eclipse revision](legends-banners.json), [earlier Fenrir](fenrir-charge.json) and [Sun Eater](generated/fenrir.webp) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | WebP quality 88 | Shared by Team Draft and Gauntlet |
| Gauntlet banners for fights 1–3 | Nine matching recruit portraits | OpenAI built-in imagegen, [scene briefs](gauntlet-banners.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Wide WebP strips | Boss previews and right-side scenery |
| [Fenrir opening card](generated/banner-fenrir-portrait.webp) | Fenrir swallowing the sun, adapted from the [OUTSCALE banner](generated/fenrir.webp) | OpenAI built-in imagegen, 2026-12-26 UTC, [portrait prompt](gauntlet-banners.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | 600 × 900 WebP, quality 88. On phones the wolf sits to the right of the label. | [Gauntlet opening lineup](http://127.0.0.1:4173/outscale/gauntlet/?day=2026-12-25) checked at 320–1440 CSS pixels |
| Earlier Kraken banner | Mythical Kraken | OpenAI built-in imagegen, 2026-12-23 UTC, [two passes and OUTSCALE references](harbor-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Center cropped to 1600 × 900 WebP, quality 92 | [Shop crop](../previews/kraken-banner.png) checked at 320, 390 and 1512 CSS pixels |
| Six action portraits | Blackbeard, Tesla, Arthur, Hercules, Robin Hood and Houdini from [proposal 5](../roster.json) | OpenAI built-in imagegen, 2026-12-23 UTC, [prompts and original OUTSCALE references](action-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Center cropped and exported at 672 × 896 WebP, quality 92 | Reviewed with names hidden on phone and desktop. Player recognition pending. |
| [Outcome stamps](harbor/outcomes.png) | Trophy, broken helmet and shield for Gauntlet and Team Draft | OpenAI built-in imagegen, [prompt](outcomes-prompt.txt) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | 420 × 420 transparent sprite sheet, labels drawn at runtime | Playback |
| [OUTSCALE pack](harbor/pack.png) | Original gold Kraken foil wrapper | OpenAI built-in imagegen, [original prompt and foreground edit](pack-prompt.txt), 2026-12-24 and 2026-12-26 UTC | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Replaced the disconnected lower-left tentacle with waves. Kept the 72 × 126 grid, palette and transparency. | Checked in the Gauntlet guide and during pack opening |
| [Harbor sprites](harbor/) | Kraken, tentacle, rescue boat, chain, arrow and effects | OpenAI built-in imagegen, 2026-12-23 UTC, [three original prompts](harbor-playback-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Cropped, reduced resolution and limited palettes without dithering. Only the chain uses the generated coast study. | Local playtest |
| [18 transparent sprites](sprites/) | First 18 from proposal 5 | OpenAI built-in imagegen, 2026-12-23 UTC, [three text-only briefs](harbor-sprite-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Cut into separate sprites, trimmed, resized, reduced to 14 colors and aligned at the feet on 64 × 72 canvases | Local playtest, replaces the oversized-face experiment |
| [Expansion portraits, first four](../previews/expansion-1512.png) | [Ares](generated/scene-ares.webp), [the Genie](generated/scene-genie.webp), [Werewolf](generated/scene-werewolf.webp) and [Einstein](generated/scene-einstein.webp) · [Draft card backs](expansion-stories.json) | OpenAI built-in imagegen, 2026-12-26 UTC, [sources, OUTSCALE references and prompts](expansion-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Revised the Werewolf’s muzzle, ears and hand. Exported 672 × 896 WebP at quality 92. | Checked without names at [320](../previews/expansion-320.png), [390](../previews/expansion-390.png) and [1512](../previews/expansion-1512.png) px. Player recognition and commercial clearance pending. |
| [Expansion portraits, second six](../previews/expansion-second.png) | [Tortoise](generated/scene-tortoise.webp), [Aladdin](generated/scene-aladdin.webp), [Alexander](generated/scene-alexander.webp), [Ahab](generated/scene-ahab.webp), [Spartacus](generated/scene-spartacus.webp) and [Tooth Fairy](generated/scene-toothfairy.webp) · [Art notes](expansion.md) | OpenAI built-in imagegen, 2026-12-26 UTC, [story sources, OUTSCALE references and prompts](expansion-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Revised Spartacus’s fist and the background behind his sword. Exported 672 × 896 WebP at quality 92. | Checked without names at [320](../previews/expansion-second-320.png), [390](../previews/expansion-second-390.png) and [1512](../previews/expansion-second-1512.png) px. Player recognition and commercial clearance pending. |
| [Expansion portraits, final eight](../previews/expansion-third-1512.png) | Bigfoot, Jekyll and Hyde, Gilgamesh, Jack Frost, the Mummy, Apollo, Baba Yaga and Heimdall · [Designs and sprite comparisons](expansion.md) | OpenAI built-in imagegen, 2026-12-26 UTC, [story sources, OUTSCALE references and prompts](expansion-prompts.json) | [OpenAI terms](https://openai.com/policies/terms-of-use/) | Revised Jekyll’s grip and flask placement and Apollo’s bowstring. Exported 672 × 896 WebP at quality 92. | Checked [all 18](../previews/expansion-cast.png) without names at [320](../previews/expansion-all-320.png), [390](../previews/expansion-all-390.png) and [1512](../previews/expansion-all-1512.png) px. Player recognition and commercial clearance pending. |

Row 5 of the [hybrid sheet](../outscale-hybrids.jpg) reuses the original Deco portraits unchanged. The [gallery CSS](../gallery.css) overlays [procedural grain](paper.svg) and a staggered dot pattern. Both layers stop at the edge of the portrait.
