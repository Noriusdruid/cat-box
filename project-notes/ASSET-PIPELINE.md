# How models and animation are made here

One line: trace the drawing into soft shapes, turn them into one clean mesh, compare with the drawing, fix, repeat at least four times.

## Set up a fresh workspace
`npm i`, then `pip install bpy pymeshlab playwright scipy opencv-python --break-system-packages`, then `apt-get update && apt-get install -y libopengl0` (the mesh tools need it).

## Files
| What | Where |
|---|---|
| Drawings | `reference/` |
| Sculpting kernel and kit | `pipeline/sculpt/sdf.c`, `kit.py` |
| The cat's shape, in the drawing's own dots | `pipeline/sculpt/cat.py` |
| Mesh, bones, weights, masks, eyes, teeth, whiskers, collar | `pipeline/sculpt/build_cat.py` -> `assets/cat.glb` |
| Blender copy | `pipeline/to_blend.py` -> `assets/cat.blend` |
| Fur, patterns, markings, scars, eyes | `src/cat/furMaterial.js` |
| What the player can pick | `src/cat/looks.js`, `applyLook.js` |
| Poses, moves, leg solver, blending | `src/cat/pose.js`, `moves.js`, `rig.js`, `anim.js` |
| Clay preview (seconds) | `python3 pipeline/sculpt/preview.py out.png turn|face|angles` |
| Review sheets (real look) | `python3 tools/review.py turn|face|poses|angles out.jpg` |
| Film of the finished page | `python3 tools/film.py out.jpg walk --view side` |
| Close-ups | `python3 tools/closeup.py out.jpg jump:.2 sit:1.5` |
| Move measurements | `python3 tools/audit.py` |
| The game | `src/game/yard.js` (backyard and what can be stood on), `player.js` (movement), `play.js` (keys, camera) |
| Game tests | `python3 tools/route.py` tries every jump, `tools/drive.py` films a run from typed keys, `tools/playtest.py` uses the real page with real keys and mouse |
| Page | `node tools/build.mjs`, photos with `tools/pageshot.py` |

## Order of work for a new model
1. Cut the figure out of its grey ground (`tools/refmask.py`), draw a measuring grid over it (`tools/grid.py`), read points off it. Never guess a size.
2. Body from slices: top, bottom and width along the back; front, back, inner and outer edge down each leg. Join shapes with soft unions. The outline is then right by construction.
3. Head from ellipsoids, big to small: skull, cheeks, brow, muzzle, pads, nose, chin. Sculpt the mouth open so it can close.
4. Clay preview next to the drawing after every change. Print how well the outlines overlap.
5. Build the mesh, look at it in the real light, write a numbered list of differences, fix, repeat. The cat took four rounds plus a pose round. Pictures are in `docs/cat-rounds/`.
6. Pose it like the pose page and pull the faces of the expression page. Most weight mistakes only show there.
7. Animate as described under Animation below.

## What went wrong once
- Weights: worked out joint by joint, not by nearest bone. The thigh takes over gradually along the thigh bone. Holding the whole haunch to the hips leaves a flap behind.
- More than four bones on a point, cut off hard, crumples the skin. Subtract the fifth largest weight from all of them first.
- Long thin triangles fold badly. Even triangles on everything that bends, extra detail on the face only.
- Normals come from the sculpt, not from the triangles.
- Eyelids turn round the line through the eye corners. That line has to be mirrored for the other eye.
- Bones and meshes must not share a name.
- Two materials that patch the same shader differently need their own `customProgramCacheKey`.
- In patterns, an area without stripes must be clearly negative, not zero, or the edge tufts draw hairlines all over it.

## Animation
Connor turned down the first set ("almost comically bad", 2026-12-27). It had only been looked at as rows of thumbnails on a test bench. How it's done since:

1. **Skin before motion.** Pose the extremes (deep crouch, full stretch, leg far forward, leg far back) and look at them close up with `tools/closeup.py`. No flaps, folds, tears or stretched toes. Only then animate.
2. **Real numbers.** Look up how the animal moves and compare: `tools/legs.py walk`. For a walking cat the thigh stays 9 to 52 degrees ahead of vertical, knee 67 to 108, ankle 70 to 115, and nothing locks straight.
3. **Film the finished page**, not the test bench: `tools/film.py out.jpg walk`. At least 480 dots wide per picture, 8 to 12 pictures over the move, from the side and from the front quarter. The page adds blending, tail lag and ground speed, and faults hide there.
4. **Measure jerks** with `tools/audit.py`: slip under 0.1 cm a picture, nothing far under the floor, no joint that jumps between two pictures except at the moment of a hit.
5. Only moves that passed all four go into the menu.

### How it works
- Legs: the paw's place decides everything. The hind ankle opens with the knee and the front paw follows the forearm, so each distance from hip to paw has exactly one leg shape (`rig.js`, `chain`). Never search for a pose, it jumps between answers.
- Legs ease out before they lock (`d0`, `d1`). The shoulder blade slides and turns with its leg.
- Half-way bones at hip, knee, hock and elbow keep the skin round.
- `flow()` plays key poses as one motion with the speed carried through each key. Easing in and out of every key looks like a robot. `'stop'` rests, `'hit'` lands a blow.
- Actions are written in world places, paws planted until they push off. `travel()` hands the distance to the game as `rz` and `ry`.
- Swing paths must not overshoot, or the leg hangs at full stretch and snaps back.
- The tail trails gently. It never whips.

### Front legs (learned the hard way, third round)
- Reference: `reference/muybridge/` (Muybridge 1887, plates 716, 718 and 720, public domain, from the National Gallery of Art). `python3 tools/compare.py out.jpg trot` puts the real cat on top and ours below.
- The leg swings by joint angles, not by a paw path: `fore()` in `moves.js` takes [when, upper arm, elbow, wrist] and `arm()` in `pose.js` works out where the paw is, whatever the body does. Upper arm is measured from straight down, minus = elbow behind the shoulder.
- What a cat does: the elbow folds first, the wrist leads, the paw hangs down, then the forearm unfolds. The paw lands about under the nose and leaves the ground well behind the shoulder. Upper arm stays between about -75 and -10 in walk and trot. Elbow 80 to 135. In a gallop the chest is about 3 cm lower than standing.
- Measured on seven walking cats (Rahmati 2025, PMC11737544): shoulder 87 to 124 degrees, elbow smallest in the middle of the swing, about 79.
- Skeleton: upper arm and forearm nearly the same length, wrist about 3 cm above the ground, or the paw can't hang. Joints in `build_cat.py`, `pose.js` (dots) must match.
- Skin helpers: `fWri` (half-way wrist bone), `fBris` (chest between the arms, lifts a little when an elbow folds up), shoulder blades carry the skin on top of them, `fElb` keeps the elbow pointed.
- Skin tricks can't make up for a missing shape. The elbow only showed after the upper arm and elbow were sculpted.
- Low moves (stalk): the elbow's height only depends on the upper arm's angle, so it hides in the belly as soon as the paw is far behind the shoulder. Keep the paws ahead of the body, upper arm not past about -60. Pushing the elbow outward only makes pockets in the skin.
- After a landing the body keeps going and rolls over the front paws. If it stays behind them the cat looks like it bows.
- `air` and `land` in `moves.js` are for the game only: `air` follows the height of the jump (0 to 1), `land` starts at the touch of the front paws.
- Body too low plus chest pointing down makes the chest hang like a bag. Tip the body up a little instead.

### Reviews by somebody else
Only when Connor says so. One agent at a time, cheap model, gets the real photos and the filmed sheets and nothing about how it was made. Ask for PASS or FAIL, a score and faults with time and view. A fresh one finds more than one that has seen earlier rounds.

## New cats, new animals
- A new look is a line in `looks.js`. A new collar or tail likewise.
- A dog, raccoon or mouse: copy `cat.py`, trace its drawing, keep the bone names, and the moves carry over with new step sizes.
