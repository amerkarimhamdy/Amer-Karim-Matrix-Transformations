# Amer Karim · Matrices as Transformations

A 2×2 matrix as a movement of the plane: where a point lands, the determinant as the area scale factor, the inverse, what the matrix actually does, and a drawing of a shape before and after. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Matrix-Transformations/

## What it does

1. **The transformation.** Pick a preset or type the four entries, give a point, and the page gives the image of the point, the determinant, the area scale factor and the kind of transformation.
2. **The inverse.** The inverse matrix, and the image point sent back to where it started. A singular matrix is refused instead of divided by zero.
3. **The drawing.** The unit square and a triangle before the transformation (dashed) and after (pink and blue), with the corners listed in a table so the picture can be checked against the numbers.

Presets: identity, quarter turn, half turn, reflection in the x axis, reflection in `y = x`, enlargement ×2, a shear, and a projection that flattens the plane onto a line.

The classification is worked out from the matrix, not stored: a rotation needs determinant 1, equal diagonal entries and `b = −c`; a reflection needs determinant −1 and a zero trace, with the mirror line's angle read from the matrix; an enlargement needs a positive equal diagonal with no off-diagonal terms; a shear needs the identity's diagonal with an off-diagonal term; a zero determinant means the plane collapses.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
MatrixTransform.determinant([2, 0, 0, 2])        // 4
MatrixTransform.apply([0, -1, 1, 0], [1, 0])     // [0, 1]
MatrixTransform.inverse([2, 0, 0, 2])            // [0.5, 0, 0, 0.5]
MatrixTransform.classify([0, 1, 1, 0])           // reflection, mirror at 45 degrees
MatrixTransform.transformShape([0, -1, 1, 0], MatrixTransform.unitSquare)
```

Every refusal throws with an Arabic message the page shows as it is: a singular matrix asked for its inverse, a matrix that is not four numbers, a non-numeric entry or point, an empty shape, and an unknown preset.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the determinant and the area scale, the quarter turn on two points, the reflection in `y = x`, the inverse undoing a transformation, all eight presets classified, the angles 90, 180, 0 and 45 degrees, the unit square's corners after a quarter turn, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without a second copy of the matrix maths.

Two things were wrong on the first pass and both were fixed in the library, not papered over in the tests: a shear was being read as a 45-degree rotation because the classification only checked the diagonal, and a reflection in `y = x` reported a mirror angle of zero. The rotation test now requires `b = −c`, and the mirror angle is read as half of `atan2(c, a)`.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
