# Camu presets

A preset is one JSON file that adds one more effect to Camu. In Camu, choose the effect in the sidebar and press the button to import a file; the preset is kept in your browser, shows up in the group Presets of the effect list, and can be exported again (the button next to it) or deleted. Nothing is uploaded.

`pixel-pets.json` is the one that comes with Camu: pastel colours, a ghost of the last picture, lines and dots that change, and pixel stickers on your face (ears, hats, glasses, a mustache) that change every quarter of a second. Its pixel art is drawn for Camu by `tools/scripts/camu-pixel-pets.mjs`. Export any effect of Camu to see a file that works.

## The file

```json
{
  "format": "camu-preset",
  "version": 1,
  "name": "My preset",
  "type": "face",
  "filter": "contrast(0.9) saturate(0.9) sepia(0.15)",
  "tint": { "color": "#ffc2d1", "mode": "soft-light", "alpha": 0.28 },
  "echo": 0.3,
  "crisp": true,
  "overlays": [
    [{ "kind": "lines", "angle": 0, "pitch": 0.022, "thickness": 0.003, "color": "#ef6b7b", "alpha": 0.55 }],
    [{ "kind": "dots", "pitch": 0.03, "radius": 0.0035, "color": "#3b2a2a", "alpha": 0.6 }]
  ],
  "overlayCycle": { "ms": 120 },
  "sprites": { "heart": "data:image/svg+xml,..." },
  "fixed": [{ "sprite": "heart", "x": 0.06, "y": 0.5, "size": 0.09 }],
  "looks": [
    { "parts": [{ "shape": "image", "sprite": "heart", "at": [10], "dy": -0.5, "size": 0.3 }] }
  ],
  "cycle": { "ms": 250, "random": true }
}
```

- `name` is what the list shows (1 to 60 characters). `type` is `face` (a face is looked for) or `filter` (the picture only).
- `filter` is a CSS filter made only of `blur`, `brightness`, `contrast`, `grayscale`, `hue-rotate`, `invert`, `opacity`, `saturate`, and `sepia`.
- `tint` blends a colour over the picture with a mode of canvas (`soft-light`, `multiply`, `screen`, `overlay`, and the others that Camu lists in `presetLimits.blends`).
- `echo` (0 to 0.9) is how much of the last picture stays, so that movement leaves a ghost.
- `overlays` is a list of groups of layers drawn over everything: `lines` (`angle` in degrees, `pitch` and `thickness` as shares of the width) or `dots` (`pitch`, `radius`). With `overlayCycle` one group is shown at a time, each for `ms`; without it every group is shown.
- `sprites` are small images by name, only as data addresses (`data:image/png`, `jpeg`, `webp`, `gif`, or `svg+xml`). `crisp` keeps the pixels sharp. `fixed` puts a sprite on the screen (`x`, `y`, and `size` are shares of the picture).
- `parts` (or the parts of each of the `looks`) are put on the face. `shape` is `image`, `circle`, `ring`, `triangle`, `line`, or `ellipse`. `at` is the number of a landmark of the face (0 to 477; the middle of several when there are several): 10 is the top of the forehead, 1 the tip of the nose, 0 the middle of the upper lip, 152 the chin, 103 and 332 the sides of the forehead, 234 and 454 the sides of the face, 468 and 473 the eyes. `dx`, `dy`, and `size` are shares of the width of the face, and everything turns with the head; `tilt` turns more (radians) and `flip` mirrors an image.
- `looks` and `cycle`: the looks change every `ms`, one after the other or at random (`random`). When the device asks for less motion, the looks and the overlays stay as they are.

A file with a field that is not here, a number out of its range, a colour that is not a colour, a sprite that is not in `sprites`, or a filter that is not in the list is refused with the place of the problem.
