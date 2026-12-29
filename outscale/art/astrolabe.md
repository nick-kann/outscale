# Astrolabe phase art

Daily Team Draft uses one 1160 × 232 WebP print per boss. Each row starts with the opening, followed by the three middle missions in [calendar order](../balance/tides-encounters.json) and the finale. The [chart](../brand/astrolabe.js) selects the appropriate middle tile. The two opening approaches share the first tile.

| Boss | Mission illustrations |
| --- | --- |
| [Kraken](../brand/phases-kraken.webp) | Ship, cutlass, beacon, fishing net, tentacle |
| [Cthulhu](../brand/phases-cthulhu.webp) | Eye, wreck, choir, seal, sinking city |
| [Hydra](../brand/phases-hydra.webp) | Marsh, head, torch, arrows, flaming sword |
| [Fenrir](../brand/phases-fenrir.webp) | Wolf, snare, shield, avalanche, chain |

The [yellow mascot](../brand/kraken.png), encounter backgrounds and tiered recruit cards use the original game artwork.

## Production notes

The built-in OpenAI imagegen tool generated the atlas below from text alone. Each 280 px cell in the 1402 × 1122 original was inset 4 px on each side. ImageMagick resized each square to 232 px and joined the five columns for each WebP at quality 86.

The Kraken ship, lighthouse and tentacle retain the approved [study print](../studies/draft/voyage.webp) and its [original prompt](../studies/draft/voyage-art.md). Those three 500 px square crops begin at (364, 4), (337, 518) and (293, 1034) on that print. They replace the first, third and fifth cells of the atlas’s top row. Only the four finished rows ship.

## Atlas prompt

Design one game sprite atlas of vintage woodblock adventure illustrations. Horizontal 5:4 canvas. Exactly FIVE equal columns by FOUR equal rows. TWENTY perfectly square full bleed miniature posters evenly tiled edge-to-edge in a rigid orthogonal grid. Hard cuts with no outlines, gutters, borders, lettering, UI, numbers, emblems or frames. Each square must stand alone and fill its square, its big bold iconic subject centered in that square. Style of dramatic 1930s maritime travel posters, curved angular carved brush cuts, graphic navy-black silhouettes, a little rough ink and paper grain, big flat spot colors, vivid ivory highlights, minimal fine detail. Strong contrast at thumbnail size. Dynamic compositions. No modern objects. Each of the twenty cells must have a different image. Follow these instructions from left to right.
TOP ROW (5 nautical prints): 1. white sailboat on orange sea; 2. single gleaming silver cutlass diagonally slashing through a curling giant blue octopus arm against bright vermilion sky; 3. striped lighthouse; 4. closeup of a large golden rope fishing net cast across dark turquoise waves throwing up white spray; 5. round golden moon over ocean.
SECOND ROW (5 eldritch ocean prints): 1. huge open golden eye floating in violet sky with tiny ship in sea fog below; 2. red hull of half-sunken wooden shipwreck listing to one side in turquoise waves; 3. three ominous hooded figures in crimson chanting in front of temple pillars on orange sunset sky; 4. large round carved jade stone seal with big golden five-pointed star glowing at center; 5. giant black stepped pyramid sinking into foaming jade ocean against blood red sky.
THIRD ROW (5 Greek mythology prints): 1. dark cypress silhouettes in green marsh with winding golden river leading to bright orange sunrise; 2. closeup of a snarling green serpent head with yellow eye, fangs, against cream sky; 3. fist raising a flaming torch against deep cobalt sky; 4. diagonal volley of three burning arrows soaring through smoky green sky; 5. big polished ancient Greek sword wreathed in vivid red orange flames against dark ground.
BOTTOM ROW (5 Nordic mountain prints): 1. black wolf in profile howling against a pale golden moon and indigo pines; 2. a loop of red knotted snare rope on pale blue snow; 3. single round red viking shield with steel boss in front of icy mountains; 4. tumbling black boulders in a white avalanche on a blue mountain; 5. extreme close up of heavy black iron chain links around a stake driven into a rock against an orange sky.
Exactly five columns, four rows. Absolutely no text.
