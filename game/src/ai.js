// AI taktik BENTENG EMBER — dipakai musuh DAN autopilot uji (AI lawan AI).
// Kebijakan: tabib sembuhkan sekutu terluka terlemah; penyerang memilih
// target yang bisa dibunuh / HP terendah dalam ancaman; bila tak ada,
// bergerak mendekati musuh terdekat lalu serang bila masuk jangkauan.
import { moveRange, pathTo, canHit } from './grid.js';
import { manhattan, key } from './config.js';
import { previewDamage } from './combat.js';

export function planAction(state, unit) {
  const foes = state.units.filter(u => u.alive && u.side !== unit.side);
  const allies = state.units.filter(u => u.alive && u.side === unit.side);
  if (!foes.length) return { type: 'wait' };
  const { dist, prev } = moveRange(state.map, state.units, unit);
  const spots = [...dist.keys()].map(k => { const [x, y] = k.split(',').map(Number); return { x, y }; });

  if (unit.heal) {
    const wounded = allies.filter(u => u.hp < u.maxHp - 4).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    for (const ally of wounded) {
      const spot = spots.find(s => { const d = Math.abs(s.x - ally.x) + Math.abs(s.y - ally.y); return d >= unit.rMin && d <= unit.rMax; });
      if (spot) return { type: 'heal', moveTo: spot, path: pathTo(prev, unit, spot.x, spot.y), target: ally };
    }
  }
  // Skor tiap (posisi, target): bunuh = bonus besar, lalu damage, lalu target lemah.
  let best = null;
  for (const spot of spots) {
    for (const foe of foes) {
      const d = Math.abs(spot.x - foe.x) + Math.abs(spot.y - foe.y);
      if (d < unit.rMin || d > unit.rMax || unit.atk === 0) continue;
      const ghost = { ...unit, x: spot.x, y: spot.y };
      const dmg = previewDamage(state, ghost, foe);
      const score = (dmg >= foe.hp ? 1000 : 0) + dmg * 10 - foe.hp - dist.get(key(spot.x, spot.y));
      if (!best || score > best.score) best = { score, spot, target: foe };
    }
  }
  if (best) return { type: 'attack', moveTo: best.spot, path: pathTo(prev, unit, best.spot.x, best.spot.y), target: best.target };
  // Tak ada yang terjangkau: dekati musuh terdekat sejauh gerak mengizinkan.
  const nearest = [...foes].sort((a, b) => manhattan(unit, a) - manhattan(unit, b))[0];
  const spot = spots.sort((a, b) =>
    (Math.abs(a.x - nearest.x) + Math.abs(a.y - nearest.y)) -
    (Math.abs(b.x - nearest.x) + Math.abs(b.y - nearest.y)))[0];
  return { type: 'move', moveTo: spot, path: pathTo(prev, unit, spot.x, spot.y), target: nearest };
}
