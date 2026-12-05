# MU-1 redesign, Maker figure and presentation looks (0.2)

Status: implemented in `prototype-3d.js`, `maker-opening.js` and `visual-look.js`. Owner review pending.
Nothing here adds lore. Where the references were ambiguous, the reading taken is recorded below.

## MU-1

Rebuilt from the four 3D-model screenshots dated 7 November 2026 in `Concept_Art/`, replacing the
earlier chassis that had been assembled from the written description alone.

- Long, low coffin-shaped sage hull with a raised rear sensor slab that overhangs the tail, a
  T-shaped top plate and a recessed glazed window at the nose.
- The hull rides on an **exposed tubular frame** rather than sitting on a solid pelvis. Hips, arms
  and the hanging chest shield all bolt to that frame, and the hoses between them stay visible.
- Two large rounded **outboard hip pods**, each with its own motor drum, carrying the legs well
  clear of the hull.
- **Forward-kneed legs**: a flat armoured thigh drops forward from the pod, the shin returns under
  the body, and the foot is a capsule toe pad with a rear heel spur. The IK solver now takes a
  `kneeForward` flag, so the old backward-kneed solution is still available.
- **Two slender manipulator arms** hang under the nose. They are MU-1's own; the recovered factory
  manipulator replaces the right one when equipped, and the industrial claw replaces the left.
- Offset single optic low in the right flank, with a small drum camera clamped to the opposite
  top corner.

**Interpretations, not established facts.** The screenshots show the model unposed and unlit. I read
the narrow end as the front (it carries the optic and the window) and the slab end as the rear. The
arms in the screenshots are bare mechanisms; the paint and wear on them here follow the style guide,
not the model. Say the word if either reading is wrong and I will flip it.

## The Maker

Still blockout geometry in the cutscene, but built as a figure rather than a stack of boxes: cream
coat with a draped shoulder, ribbed collar rising to the chin, chest pouches, strap and a bolted
regulator box, rust belt, oversized plate helmet with a bolted front, cheek guards, a narrow visor
slot, a side optical block, chin cradle and air hoses down to the chest, gloved hands, quilted knee
pads and heavy boots. Proportions and kit come from the ink figures on reference pages 19 to 21.
Nothing about who they are is stated or implied beyond what `OPENING.md` already says.

## Presentation looks

`visual-look.js` adds a full-screen grade applied after the scene renders. Geometry, lighting and
readability rules are untouched, and `STANDARD` is the current presentation with no post-process at
all. Switch in Settings, or press **L** to cycle in play; the choice is saved with the other
settings.

| Look | What it does |
| --- | --- |
| `STANDARD` | Unchanged 0.2 presentation. |
| `INK & WASH` | Posterised value steps, painted wash, paper tooth, hatching in the darks and inked silhouettes from depth and colour edges. |
| `GRIME` | Crushed shadows, sodium-warm grade, desaturation, grain and a heavy vignette. |
| `CASSETTE` | Phosphor-green analogue monitor feed with scanlines, bloom and a slight barrel curve. |

If a grade fails to compile on a given machine the renderer reverts to `STANDARD` and logs it,
rather than showing a black screen.

## Testing

`tests/robot-model.test.mjs` and `tests/maker-model.test.mjs` build the real geometry with three.js
in Node and assert the named mounts, leg geometry and silhouette proportions, so a missing reference
cannot reach the browser. The full suite is 80 tests, all passing. **The looks have not been seen
running**: the sandbox refuses to start a local server for a headless browser pass, so the shaders
are unverified visually and are the thing most worth a sceptical look.
