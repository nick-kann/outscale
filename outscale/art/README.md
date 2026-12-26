# OUTSCALE art direction

See the [OUTSCALE roadmap and agent handoff](../roadmap.md) for current work and the [shop proposal](../README.md#proposed-first-shop) for candidate characters.

## Visual standards

Tides references include the [72 portraits in roster order](../previews/tides-roster.jpg), [four banner crops](../previews/tides-banners.png) and [playback scenes](../previews/tides-playback.png). For bosses, use a woodblock print unique to each setting with a strong silhouette, quiet space on the left for the title and the creature’s eyes near the right third. Test the shallow crop on both phone and desktop.

For Gauntlet boss art, use the middle row of the [texture comparison](../previews/banner-texture-comparison.png). The [Gauntlet stylesheet](../gauntlet/style.css) overlays [paper grain](paper.svg) at 33% opacity on the opening lineup, scouting banners and boss portraits. Keep the halftone dots on recruit art only. Check [Dracula](../previews/gauntlet-dracula.jpg) and [Fenrir](../previews/gauntlet-fenrir.jpg) for framing.

**Make the character, object and action recognizable at game size.** Give each subject a distinctive silhouette, a few deliberate colors and one or two details worth noticing. AI-assisted artwork is fine. Judge the finished piece beside the approved examples below.

| Where | Reference | What to preserve |
| --- | --- | --- |
| Shop and results | [Phone shop](../previews/phone-shop.webp) · [Expanded card](../previews/card.webp) | Expressive Row C screenprints. Carry the same portrait from the shop through the result button and expanded card. |
| Playback cast | [Recruit sheet](harbor-sprites.png) | Small bitmap figures with natural proportions, strong profiles and recognizable equipment. |
| Playback scene | [Robin Hood’s shot](../previews/arrow.webp) · [Finale outcomes](../previews/battle-outcomes.png) | Crisp pixel edges, clear action and enough quiet space around the subjects to read them in motion. |

### What to avoid

- **Generic AI faces.** Watch for identical features, oversized heads, glossy anime eyes and doll-like skin. On a portrait, vary the brow, jaw, expression and viewing angle. On a tiny sprite, a single eye highlight can be enough.
- **Excess detail.** Speckled textures, tiny highlights on every surface, soft gradients and too many near-identical colors make sprites look like miniature high-resolution paintings. Group pixels into solid areas of light and shadow. Spend the brightest accent on a defining feature, such as the Kraken’s amber eye.
- **Geometric stand-ins.** Angular planes work well in the Art Deco portraits. The problem starts when a simple shape replaces the features that tell players what they’re looking at. A triangle could be a beam, blade or arrow. Give the arrow a shaft, feathered tail and metal point. Give a sea monster anatomy that makes sense even in silhouette.
- **Blur as a shortcut.** If the scene feels busy, remove texture, simplify the palette or redraw the shapes on the target grid. Blurring or shrinking a detailed painting can leave muddy edges. Keep the lighthouse and pier as sharp as the characters, with quieter colors behind the action.

**Portrait reference — Row C of the [Art Deco palette study](../outscale-palette.jpg).** Use the nine original Row C portraits on the palette sheet as the visual reference set. The finished look includes the [print treatment](../gallery.css). Inspect the [close-up](../outscale-palette-detail.jpg) for the dot size and grain. Earlier rows are experiments.

## What makes a Row C card

- **Choose a moment.** What is the recruit doing, and where are they looking? Keep a close-up when the expression tells the story, as in [Wukong’s backward grin](generated/scene-wukong.webp) or [Medusa’s stare](generated/scene-medusa.webp). Pull back when the hands, stance or environment explain the ability.
- **Frame the action.** In a vertical 3:4 frame, follow [Tesla’s gaze](generated/action-tesla.webp) down to the spark and include his hand on the dial. Show [Blackbeard](generated/action-blackbeard.webp) from hat to boots so his wide stance, pointing arm and firing cannon tell one story. Let [Hercules’s raised arms](generated/action-hercules.webp) frame his face. Keep one clear silhouette and one dominant action.
- **Compose for the shop.** Check the price-sorted [phone](../previews/portraits-phone.png) and [desktop](../previews/portraits-desktop.png) grids before choosing the next shot. Compare head size, camera height, body angle and eye direction. If several neighbors lift their chins toward the upper right, change the moment or viewpoint. A mirrored pose still repeats the same composition.
- **Shape and detail.** Use the large interlocking shapes, sweeping curves, sharp shadow planes and deep blacks of an Art Deco screenprint. Put the finest detail around the face and signature object. [Anubis](generated/scene-anubis.webp) sets the standard for a powerful nonhuman character. The brow, emerald eye, cheek planes, fang and scarab collar keep the jackal from reading as a flat icon. Scale back background detail before removing those cues.
- **Color.** Pick roughly four or five principal inks for this character. Specify the dominant color, shadow, light and accent. Keep the face readable against the background. [Dracula](generated/scene-dracula.webp) uses black, bone and crimson. [Medusa](generated/scene-medusa.webp) uses jade, sulfur yellow and amethyst. Avoid giving everyone the same gold, navy and red palette.
- **Setting.** Give each figure one bold motif drawn from their story. Use a few large shapes in the same inks. Try a black eclipse for Anubis, fractured lightning for Zeus or the wolf between birches for [Red Riding Hood](generated/scene-red.webp). Avoid generic rays behind every head.

## Making a new portrait

For each new recruit, follow the [Gauntlet card back guide](../README.md#writing-gauntlet-card-backs). Use the same character ID and source version for the story, portrait and playback sprite.

1. Choose the source story and the character's strongest identifying cue. Inspect one or two approved **unframed** portraits above. Supply them as style references only. A screenshot of the sheet already contains the print effect and UI.
2. Fill in the brief below. Generate one portrait at a time. Review the first new card beside the current shop before producing a set.
3. Export the selected full-bleed image as `generated/scene-<id>.webp`, 672 × 896 pixels. Keep the raw artwork free of typography, price tags, borders and halftone. Record the prompt, source, reference filenames, tool, date and edits in the asset log. For revisions, keep the study original and export the new version under a distinct name such as `action-<id>.webp`. Update the portrait path in both active rosters.
4. Apply the existing `.printed` class to the gallery section containing the cards. [gallery.css](../gallery.css) places [paper grain](paper.svg) at 0.55 overlay opacity and two staggered dot screens 1.5 CSS pixels apart on a 3-pixel repeat with multiply blending. Apply this once, to the portrait alone. Reuse that rule when testing the mobile shop.
5. At full size, trace each arm through the wrist to the grip. Follow each prop through its contact points, from the arrow on the bow to the chain joining both cuffs. Review the printed cards in the three-column phone and desktop layouts. Hide the name and check whether someone can recognize the character and guess a power. Check the eyes, hands, signature object, crop and any accidental text. Compare adjacent cards for repeated faces, colors or backgrounds. If a portrait feels weak, adjust the expression, pose, silhouette or lighting before adding ornament.

### Reusable prompt for a new character

> Draw one original full-bleed 3:4 portrait of [character and source]. Use the supplied Row C images for illustration style only. Capture [one story-specific moment]. Choose [close-up, waist-up or full figure] from [camera height and angle]. Show [distinctive features and expression], eyes on [target]. Describe [stance, hand placement and how the prop works]. Emphasize [silhouette and signature prop]. Give the figure commanding presence through [pose or lighting]. Use a vintage Art Deco screenprint with sweeping arcs, crisp angular planes, deep interlocking shadows, flat spot colors and slight paper tooth. Preserve expressive detail around [specific features or ornament]. Use [principal inks and where they go]. Frame the silhouette against [character-specific setting] in a few bold shapes. Keep the face legible at thumbnail size. Avoid minimalist logos, generic beauty faces, photorealism, glossy gradients, heavy hatching, digital glow, lettering, borders, UI and visible dot screens. The layout supplies the print finish.

For an existing character, the [original Row C prompts](palette-prompts.json) describe the edits to the earlier Deco files. Anubis used the separate `anubisRevision` prompt. For new characters, use the brief above so the earlier subject's geometry and pose do not carry over.

## Source checks

Record the character source and the individual image rights separately. A public domain story does not give us permission to use someone else’s fan art.

- **Free art.** Prefer public domain or CC0 files. Check the individual item page, save the license and record any credit or adaptation requirements. [The Met Open Access](https://www.metmuseum.org/hubs/open-access) and [Wikimedia Commons](https://commons.wikimedia.org/) are starting points. Check [Creative Commons terms](https://creativecommons.org/cc-licenses/) before editing or distributing a file.
- **AI-assisted art.** Record the provider, model if known, date, prompt, reference rights, applicable terms and human edits. Review each result for resemblance to protected adaptations. Commercial use and exclusive ownership are separate questions. See [OpenAI terms](https://openai.com/policies/terms-of-use/) and [US Copyright Office guidance](https://www.copyright.gov/newsnet/2025/1060.html).
- **Release review.** Check use in the game, promotional images and share cards for intended markets. Keep private agreements and restricted source files outside the repository.

## Playback sprites

The [recruit sheet](harbor-sprites.png) follows [roster order](../roster.json). The shop sorts by price. The old `pixel-*.webp` portraits are gallery studies. Use the [bitmap cast](sprites/) for playback.

### Harbor references

These dimensions describe the current artwork. Use them as starting points for future encounters.

- **Recruits** occupy 64 × 72 transparent canvases. Align their feet on the deck. Holmes’s lens, Medusa’s snakes and Robin’s bow should identify them even when the face is barely visible.
- **Gauntlet packs** use the same [72 × 126 foil wrapper](harbor/pack.png) in [How to play](../previews/gauntlet-packs.png) and during recruitment. Keep the gold crimp above the wordmark so the [tear](../gauntlet/open-pack.js) clears the lettering.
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

The [Tides prompts](tides-prompts.json) record the 2026-12-23 UTC OpenAI built-in imagegen runs under the [OpenAI terms](https://openai.com/policies/terms-of-use/). Character sources and IDs follow the six rotation groups in [proposal 6](../roster-v6.json).

- 54 full-bleed portraits use the project’s Tesla and Anubis prints for style. Each prompt combines the common prefix and the entry keyed by recruit ID. Center crop to 672 × 896 WebP at quality 91. Achilles uses a running pose to distinguish him from Leonidas.
- Nine transparent six-figure sheets follow roster order. The two revision sheets replace nine sprites by ID. Separate the figures, trim, reduce to 14 colors and align at the foot of a 64 × 72 canvas. Remove stray specks on Peter’s sprite.
- The first Cthulhu, Hydra and Fenrir studies used the earlier Kraken banner as a reference. Export 1600 × 900 WebP at quality 92. Their three transparent figures share a sheet in that order. Export at 110 × 72 with 20 colors. The three backgrounds use separate text prompts and 320 × 180 PNGs with 32 colors.

The [first comparison sheet](../outscale-cards.jpg) and its [prompt set](prompts.json) document the initial exploration. Row C of the later palette study is the approved portrait reference. Commercial rights review remains separate.

| File | Character and source version | Artist or generator, date and source | License or terms | Edits and credit | Review status |
| --- | --- | --- | --- | --- | --- |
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

Row 5 of the [hybrid sheet](../outscale-hybrids.jpg) reuses the original Deco portraits unchanged. The [gallery CSS](../gallery.css) overlays [procedural grain](paper.svg) and a staggered dot pattern. Both layers stop at the edge of the portrait.
