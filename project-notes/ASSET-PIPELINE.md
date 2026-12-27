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
| Animation strips | `python3 tools/strip.py out.jpg walk jump --n 8` |
| Move measurements | `python3 tools/audit.py` |
| Page | `node tools/build.mjs`, photos with `tools/pageshot.py` |

## Order of work for a new model
1. Cut the figure out of its grey ground (`tools/refmask.py`), draw a measuring grid over it (`tools/grid.py`), read points off it. Never guess a size.
2. Body from slices: top, bottom and width along the back; front, back, inner and outer edge down each leg. Join shapes with soft unions. The outline is then right by construction.
3. Head from ellipsoids, big to small: skull, cheeks, brow, muzzle, pads, nose, chin. Sculpt the mouth open so it can close.
4. Clay preview next to the drawing after every change. Print how well the outlines overlap.
5. Build the mesh, look at it in the real light, write a numbered list of differences, fix, repeat. The cat took four rounds plus a pose round. Pictures are in `docs/cat-rounds/`.
6. Pose it like the pose page and pull the faces of the expression page. Most weight mistakes only show there.
7. Animate, look at strips from the side, run the audit, then look at it inside the page.

## What went wrong once
- Weights: solve trunk and legs apart, decide by which shape a point is nearer to. The top of the haunch stays with the hips, or the thigh pops out over the back.
- More than four bones on a point, cut off hard, crumples the skin. Subtract the fifth largest weight from all of them first.
- Long thin triangles fold badly. Even triangles on everything that bends, extra detail on the face only.
- Normals come from the sculpt, not from the triangles.
- Eyelids turn round the line through the eye corners. That line has to be mirrored for the other eye.
- Bones and meshes must not share a name.
- Two materials that patch the same shader differently need their own `customProgramCacheKey`.
- In patterns, an area without stripes must be clearly negative, not zero, or the edge tufts draw hairlines all over it.

## Animation rules
- The paws decide. On the ground a paw moves back exactly as fast as the cat moves forward (audit: under 2 % slip).
- The head stays level, the spine does the work. Front paws land first.
- Fast blow, held pose. A new move starts at once and the rest of the old one fades.
- The game owns timing and distance. `rx, ry, rz` in a pose are for the showroom only.

## New cats, new animals
- A new look is a line in `looks.js`. A new collar or tail likewise.
- A dog, raccoon or mouse: copy `cat.py`, trace its drawing, keep the bone names, and the moves carry over with new step sizes.
