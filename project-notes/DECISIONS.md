# Decision log

## 2026-12-27, from Connor's answers
- Browser first, Godot later. First map: the guide's starter block. Top priority: how the cat looks and animates.
- Cat exactly like the guide. Four legs, rears up to strike. A stray who has something to prove.
- Enemies: rival cats, animals, magical creatures (gnomes, pixies, fairies). Sandbox plus a light main story.
- Cartoon-athletic movement. Climb what claws grip. Start moves: sprint, climb, ledge hang, wall jump, rail running. No fall damage.
- Command menu and hotkeys both. Mouse and keyboard. Medium difficulty, wake up at the den.
- Fairy magic with a cat twist. Big Cat, Ghost Cat, Storm Cat, from bosses, on a gauge.
- Talents are mostly new moves. Charisma order: birds, mice, dogs, fairy folk, humans.
- Collars: unique power, charms on the tag, look different.
- First version has a small working slice of levels, talents, collars, spells and one transformation.
- Cat sculpted by Claude in Blender, buildings from scratch, no Synty. KH2-like UI. Project on GitHub.
- In the first version: day to night, one interior, moving cars, a den. Hunting is the player's choice. Humans mostly live their lives. Extra customizing: tail types.
- Build order approved: cat, movement, starter block, combat, progression.

## Filled in by Claude, open to change
- Story outline. Storm Cat first (Big Cat needs its own model). The interior is the bookshop. The den is under the green house's back porch.
- Double jump and charged pounce are talents. First Charisma unlock is birds. Collars have no rarity colors.

## 2026-12-27, stage 1, by Claude, open to change
- One cat model, 27,700 triangles, for every cat in the game. Coats, scars, torn ears and tails are worked out on it, no textures.
- The guide's written sizes fit when the length is measured along the back, so the drawing's proportions were kept at 25 cm shoulder height.
- Moves are made in code from key poses, so they stay snappy and the game can own the timing. They run on named bones and can be exported for Godot.
- Look: diner red, mint, cream and yellow, slanted command menu, Lilita One and Nunito.

## 2026-12-27, animations redone
- Connor: "almost comically bad. Not a single one is good." The first set was thrown out, not patched.
- New leg skin, new leg solver, continuous motion, 15 moves instead of 27. A move only goes in the menu once it was filmed on the page at full size.

## 2026-12-27, front legs redone
- Connor: walk "all wrong", trot "way off", sprint, stalk and jump bad too. He asked for research, other cat animations and review agents for this round.
- Compared with Muybridge's cat photos. New front-leg skeleton, joint-angle driven swing, sculpted upper arm and elbow, shoulder blades that rise.
- Five rounds with review agents plus one re-check of stalk and jump. End result: walk 7, trot 7, sprint 6, jump 6 out of 10, all passed. Stalk 4, not passed.
- Trot steps are shorter and quicker (0.38 s a step pair), sprint 0.33 s, same speeds. Sheet: `docs/cat-rounds/front-legs.jpg`.

## 2026-12-27, one more round and a movement demo
- Connor: "Do another round on all of them, and then give me a movement demo please."
- Round: walk 7, trot 7, sprint 6 (just passed), jump 6 and stalk 5 (both not passed) out of 10, by a fresh review agent. The jump's landing was changed once more after that and only checked by Claude. Sheet: `docs/cat-rounds/front-legs-2.jpg`.
- By Claude, open to change: "demo" was read as playable. It sits behind the Play button on the cat page and uses the customized cat. No climbing, hanging or wall jump yet, these are the next part of stage 2. Speeds and keys are in DESIGN.
