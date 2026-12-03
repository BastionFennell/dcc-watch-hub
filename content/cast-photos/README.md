# Cast photo originals

The uncropped photos each cast member supplied, one per person, named by their id in
`public/data/cast.json`. These are **source**, not site data: nothing here is served.

The site uses two square crops per person in `public/img/cast/`:

- `<id>.webp` - 480 x 480, at most about 45 kB
- `<id>-sm.webp` - 96 x 96, at most about 8 kB

## Crops

Boxes are `(left, top, right, bottom)` in pixels of the original, always square, and should leave
a little room above the hair.

| id | crop box | notes |
| --- | --- | --- |
| danny | `(99, 33, 1558, 1492)` | Recropped 2026-12-03: the earlier crop cut off the top of his head. |
| lulu | - | The supplied photo itself is cropped at the top of the head. Needs a new photo to fix. |
| madio, sarah, bastion | - | Site crops predate this folder; boxes not recorded. |

To redo one: crop the original to its box, convert to sRGB, resize to 480 and 96 with a good
downscaler, and save as WebP (quality about 82).
