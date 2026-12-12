import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import m from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

test('the determinant is the area scale factor', () => {
  assert.equal(m.determinant([2, 0, 0, 2]), 4);
  assert.equal(m.determinant([0, -1, 1, 0]), 1);
  assert.equal(m.areaScale([2, 0, 0, 2]), 4);
  assert.equal(m.areaScale([1, 0, 0, 0]), 0);
});

test('a quarter turn sends the unit x axis to the y axis', () => {
  const rot = [0, -1, 1, 0];
  assert.deepEqual(m.apply(rot, [1, 0]), [0, 1]);
  assert.deepEqual(m.apply(rot, [1, 1]), [-1, 1]);
});

test('the reflection in y = x swaps the coordinates', () => {
  assert.deepEqual(m.apply([0, 1, 1, 0], [3, 5]), [5, 3]);
});

test('the inverse undoes the transformation', () => {
  const inv = m.inverse([2, 0, 0, 2]);
  assert.deepEqual(inv, [0.5, 0, 0, 0.5]);
  const there = m.apply([3, 1, 2, 4], [2, -1]);
  const back = m.apply(m.inverse([3, 1, 2, 4]), there);
  assert.ok(Math.abs(back[0] - 2) < 1e-12);
  assert.ok(Math.abs(back[1] + 1) < 1e-12);
});

test('every preset is classified as what it actually does', () => {
  const kinds = {};
  m.presets.forEach((p) => { kinds[p.key] = m.classify(p.m).kind; });
  assert.equal(kinds.identity, 'identity');
  assert.equal(kinds.rot90, 'rotation');
  assert.equal(kinds.rot180, 'rotation');
  assert.equal(kinds.reflectX, 'reflection');
  assert.equal(kinds.reflectYX, 'reflection');
  assert.equal(kinds.enlarge2, 'enlargement');
  assert.equal(kinds.shearX, 'shear');
  assert.equal(kinds.project, 'singular');
});

test('the angles come out right: 90, 180, 0 and 45 degrees', () => {
  assert.ok(Math.abs(m.classify([0, -1, 1, 0]).angle - 90) < 1e-9);
  assert.ok(Math.abs(Math.abs(m.classify([-1, 0, 0, -1]).angle) - 180) < 1e-9);
  assert.ok(Math.abs(m.classify([1, 0, 0, -1]).angle) < 1e-9);
  assert.ok(Math.abs(m.classify([0, 1, 1, 0]).angle - 45) < 1e-9);
});

test('the unit square lands on the right corners after a quarter turn', () => {
  const out = m.transformShape([0, -1, 1, 0], m.unitSquare);
  assert.deepEqual(out, [[0, 0], [0, 1], [-1, 1], [-1, 0]]);
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => m.inverse([1, 2, 2, 4]), /المصفوفة منفردة، مالهاش معكوس/);
  assert.throws(() => m.determinant([1, 2, 3]), /المصفوفة لازم تكون أربع أرقام/);
  assert.throws(() => m.determinant([1, 2, 3, 'x']), /كل عناصر المصفوفة لازم تكون أرقام/);
  assert.throws(() => m.apply([1, 0, 0, 1], ['a', 2]), /إحداثيات النقطة لازم تكون أرقام/);
  assert.throws(() => m.transformShape([1, 0, 0, 1], []), /الشكل لازم يكون فيه نقط على الأقل/);
  assert.throws(() => m.byKey('nope'), /التحويل غير معروف/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.MatrixTransform);
  assert.equal(sandbox.MatrixTransform.determinant([3, 0, 0, 3]), 9);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('MatrixTransform.apply'));
  assert.ok(pageSource.includes('MatrixTransform.classify'));
  assert.ok(pageSource.includes('MatrixTransform.inverse'));
  assert.ok(pageSource.includes('MatrixTransform.presets'));
  assert.ok(pageSource.includes('MatrixTransform.transformShape'));
  assert.ok(!/function determinant/.test(pageSource), 'the page must not carry its own copy of the matrix maths');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
