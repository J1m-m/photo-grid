export const cuts = (size, parts) => Array.from({ length: parts + 1 }, (_, i) => Math.round((i * size) / parts));

export function pieceRect(width, height, rows, cols, index) {
  const xs = cuts(width, cols);
  const ys = cuts(height, rows);
  const r = Math.floor(index / cols);
  const c = index % cols;
  return { x: xs[c], y: ys[r], w: xs[c + 1] - xs[c], h: ys[r + 1] - ys[r] };
}

export async function cutPiece(bitmap, rect) {
  const canvas = Object.assign(document.createElement('canvas'), { width: rect.w, height: rect.h });
  canvas.getContext('2d').drawImage(bitmap, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) throw new Error('ตัดรูปไม่สำเร็จ');
  return blob;
}

export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
