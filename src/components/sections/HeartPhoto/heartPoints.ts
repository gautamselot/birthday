// Classic parametric heart (x = 16sin³t, y = 13cos t − 5cos 2t − 2cos 3t − cos 4t): deep dip between the lobes.
const POLY = Array.from({ length: 160 }, (_, i) => {
  const t = (i / 160) * Math.PI * 2;
  return [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)];
});

function inside(x: number, y: number) {
  let hit = false;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
    const [xi, yi] = POLY[i];
    const [xj, yj] = POLY[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/**
 * Cell centres (px, relative to the box centre) that fill a heart in a w×h box.
 * Shrinks the grid until at least n cells fit.
 */
export function heartPoints(n: number, w: number, h: number) {
  const scale = Math.min(w / 34, h / 31); // heart spans x∈[-16,16], y∈[-17,12]
  for (let c = 8; c > 0.3; c *= 0.97) {
    const pts: { x: number; y: number }[] = [];
    let row = 0;
    for (let y = 12 - c * 0.45; y >= -17; y -= c * 0.9, row++) {
      const off = row % 2 ? 0.5 : 0; // brick pattern, still symmetric around x = 0
      const k = Math.ceil(17 / c) + 1;
      for (let ix = -k; ix <= k; ix++) {
        const x = (ix + off) * c;
        if (inside(x, y)) pts.push({ x: x * scale, y: -(y + 2.5) * scale });
      }
    }
    if (pts.length >= n) return { pts, size: c * scale };
  }
  throw new Error("heartPoints: could not fit");
}
