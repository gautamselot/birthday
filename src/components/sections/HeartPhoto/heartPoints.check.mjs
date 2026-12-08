// Self-check: node src/components/sections/HeartPhoto/heartPoints.check.mjs
import assert from "node:assert";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("./heartPoints.ts", import.meta.url), "utf8")
  .replace(/export /, "")
  .replace(/: \{ x: number; y: number \}\[\]/, "")
  .replace(/: number/g, "");
const heartPoints = new Function(`${src}; return heartPoints;`)();
for (const [w, h] of [[366, 658], [760, 700], [300, 300]]) {
  const { pts, size } = heartPoints(92, w, h);
  assert(pts.length >= 92 && pts.length < 92 * 1.4, `count ${pts.length}`);
  for (const p of pts) assert(Math.abs(p.x) <= w / 2 && Math.abs(p.y) <= h / 2, `out of box ${JSON.stringify(p)}`);
  const sx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  assert(Math.abs(sx) < 1, "not symmetric");
  console.log(w, h, pts.length, Math.round(size));
}
