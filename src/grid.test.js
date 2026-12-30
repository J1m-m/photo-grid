import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuts, pieceRect } from './grid.js';

test('cuts covers every pixel even when it does not divide evenly', () => {
  assert.deepEqual(cuts(10, 3), [0, 3, 7, 10]);
});

test('pieceRect tiles the image with no gaps or overlap', () => {
  const [width, height, rows, cols] = [901, 601, 3, 4];
  let area = 0;
  for (let i = 0; i < rows * cols; i++) area += pieceRect(width, height, rows, cols, i).w * pieceRect(width, height, rows, cols, i).h;
  assert.equal(area, width * height);
  assert.deepEqual(pieceRect(width, height, rows, cols, rows * cols - 1), { x: 676, y: 401, w: 225, h: 200 });
});
