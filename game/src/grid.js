// Logika grid: BFS jangkauan gerak (biaya terrain), jangkauan serang, jalur.
import { COLS, ROWS, TERRAIN, key, inGrid, manhattan } from './config.js';
import { terrainAt } from './maps.js';

export const unitAt = (units, x, y) => units.find(u => u.alive && u.x === x && u.y === y) || null;

// Semua tile yang bisa dicapai unit dengan sisa geraknya (Dijkstra biaya terrain).
// Sungai & dinding tak bisa dilewati; tile berisi unit lain terblokir.
export function moveRange(map, units, unit) {
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const queue = [[0, unit.x, unit.y]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, x, y] = queue.shift();
    if (d > dist.get(key(x, y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inGrid(nx, ny)) continue;
      const cost = TERRAIN[terrainAt(map, nx, ny)].cost;
      if (!isFinite(cost)) continue;
      const occ = unitAt(units, nx, ny);
      if (occ && occ !== unit) continue;
      const nd = d + cost;
      if (nd <= unit.move && nd < (dist.get(key(nx, ny)) ?? Infinity)) {
        dist.set(key(nx, ny), nd);
        prev.set(key(nx, ny), key(x, y));
        queue.push([nd, nx, ny]);
      }
    }
  }
  return { dist, prev };
}
export function pathTo(prev, unit, tx, ty) {
  const path = [];
  let k = key(tx, ty);
  while (k && k !== key(unit.x, unit.y)) {
    const [x, y] = k.split(',').map(Number);
    path.unshift({ x, y });
    k = prev.get(k);
  }
  return path;
}
// Tile yang bisa diserang DARI posisi (x,y): cincin Manhattan rMin..rMax.
export function attackTilesFrom(unit, x, y) {
  const out = [];
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const d = Math.abs(tx - x) + Math.abs(ty - y);
    if (d >= unit.rMin && d <= unit.rMax) out.push({ x: tx, y: ty });
  }
  return out;
}
// Ancaman penuh: gabungan jangkauan serang dari semua tile gerak yang terjangkau.
// Inilah overlay merah yang terlihat bersamaan dengan overlay biru gerak.
export function threatTiles(map, units, unit) {
  const { dist } = moveRange(map, units, unit);
  const set = new Map();
  for (const k of dist.keys()) {
    const [x, y] = k.split(',').map(Number);
    for (const t of attackTilesFrom(unit, x, y)) set.set(key(t.x, t.y), t);
  }
  return [...set.values()];
}
export const canHit = (unit, target) => {
  const d = manhattan(unit, target);
  return d >= unit.rMin && d <= unit.rMax;
};
export const coverAt = (map, x, y) => TERRAIN[terrainAt(map, x, y)].cover || 0;
export const hazardAt = (map, x, y) => TERRAIN[terrainAt(map, x, y)].hazard || 0;
export const highAt = (map, x, y) => TERRAIN[terrainAt(map, x, y)].high || 0;
