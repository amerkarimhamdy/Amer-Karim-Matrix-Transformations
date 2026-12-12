/*
 * 2 by 2 matrices as transformations of the plane: where a point lands, the area scale, and what the matrix does.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MatrixTransform = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRESETS = [
    { key: 'identity', label: 'الثابتة', m: [1, 0, 0, 1] },
    { key: 'rot90', label: 'دوران 90°', m: [0, -1, 1, 0] },
    { key: 'rot180', label: 'دوران 180°', m: [-1, 0, 0, -1] },
    { key: 'reflectX', label: 'انعكاس في محور x', m: [1, 0, 0, -1] },
    { key: 'reflectYX', label: 'انعكاس في y = x', m: [0, 1, 1, 0] },
    { key: 'enlarge2', label: 'تكبير ×2', m: [2, 0, 0, 2] },
    { key: 'shearX', label: 'قص في اتجاه x', m: [1, 0, 1, 1] },
    { key: 'project', label: 'إسقاط على محور x', m: [1, 0, 0, 0] }
  ];

  // A matrix arrives as [a, b, c, d] and acts as (x, y) -> (a x + b y, c x + d y).
  function clean(m) {
    if (!m || m.length !== 4) fail('المصفوفة لازم تكون أربع أرقام');
    var out = m.map(function (v) {
      var n = Number(v);
      if (!isFinite(n)) fail('كل عناصر المصفوفة لازم تكون أرقام');
      return n;
    });
    return out;
  }

  function fail(message) {
    throw new Error(message);
  }

  function determinant(m) {
    var a = clean(m);
    return a[0] * a[3] - a[1] * a[2];
  }

  function apply(m, point) {
    var a = clean(m);
    var x = Number(point[0]);
    var y = Number(point[1]);
    if (!isFinite(x) || !isFinite(y)) fail('إحداثيات النقطة لازم تكون أرقام');
    return [a[0] * x + a[1] * y, a[2] * x + a[3] * y];
  }

  // The factor every area is multiplied by.
  function areaScale(m) {
    return Math.abs(determinant(m));
  }

  function inverse(m) {
    var a = clean(m);
    var det = determinant(a);
    if (Math.abs(det) < 1e-12) fail('المصفوفة منفردة، مالهاش معكوس');
    // The plus zero turns a negative zero into a plain zero.
    return [a[3] / det + 0, -a[1] / det + 0, -a[2] / det + 0, a[0] / det + 0];
  }

  // What the matrix does to the plane, in words the syllabus uses.
  function classify(m) {
    var a = clean(m);
    var det = determinant(a);
    var trace = a[0] + a[3];
    var tol = 1e-9;
    if (Math.abs(a[0] - 1) < tol && Math.abs(a[1]) < tol && Math.abs(a[2]) < tol && Math.abs(a[3] - 1) < tol) {
      return { kind: 'identity', label: 'المصفوفة الثابتة، بتسيب كل نقطة في مكانها', angle: null };
    }
    if (Math.abs(det) < tol) {
      return { kind: 'singular', label: 'المصفوفة منفردة، بتحول المستوى لخط والمساحة بتبقى صفر', angle: null };
    }
    // A rotation keeps lengths and orientation: det 1 and the diagonal equal.
    if (Math.abs(det - 1) < tol && Math.abs(a[0] - a[3]) < tol && Math.abs(a[1] + a[2]) < tol) {
      var angle = Math.atan2(a[2], a[0]) * 180 / Math.PI;
      return { kind: 'rotation', label: 'دوران حول نقطة الأصل', angle: angle };
    }
    // A reflection flips orientation and fixes a line: det -1 with a zero trace.
    if (Math.abs(det + 1) < tol && Math.abs(trace) < tol) {
      var mirror = Math.atan2(a[2], a[0]) * 180 / Math.PI / 2;
      return { kind: 'reflection', label: 'انعكاس في خط مار بنقطة الأصل', angle: mirror };
    }
    if (Math.abs(a[1]) < tol && Math.abs(a[2]) < tol && Math.abs(a[0] - a[3]) < tol && a[0] > 0) {
      return { kind: 'enlargement', label: 'تكبير من نقطة الأصل بنسبة ' + a[0], angle: null };
    }
    if (Math.abs(a[0] - 1) < tol && Math.abs(a[3] - 1) < tol && (Math.abs(a[1]) > tol || Math.abs(a[2]) > tol)) {
      return { kind: 'shear', label: 'قص موازي لأحد المحورين', angle: null };
    }
    return { kind: 'general', label: 'تحويل عام، مش دوران ولا انعكاس ولا تكبير', angle: null };
  }

  // Every vertex of a shape, transformed.
  function transformShape(m, vertices) {
    if (!vertices || !vertices.length) fail('الشكل لازم يكون فيه نقط على الأقل');
    return vertices.map(function (p) { return apply(m, p); });
  }

  var UNIT_SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
  var TRIANGLE = [[0, 0], [2, 0], [0, 1]];

  function byKey(key) {
    for (var i = 0; i < PRESETS.length; i += 1) {
      if (PRESETS[i].key === key) return PRESETS[i];
    }
    fail('التحويل غير معروف: ' + key);
  }

  return {
    presets: PRESETS,
    unitSquare: UNIT_SQUARE,
    triangle: TRIANGLE,
    byKey: byKey,
    determinant: determinant,
    apply: apply,
    areaScale: areaScale,
    inverse: inverse,
    classify: classify,
    transformShape: transformShape
  };
});
