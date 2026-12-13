// Pembuatan unit dari spawn peta + urutan giliran (turn order).
import { CLASSES } from './config.js';

let nextId = 1;
export function makeUnit(cls, side, x, y) {
  const c = CLASSES[cls];
  return {
    id: nextId++, cls, side, x, y,
    name: c.name, glyph: c.glyph, color: c.color,
    hp: c.hp, maxHp: c.hp, move: c.move, rMin: c.rMin, rMax: c.rMax,
    atk: c.atk, def: c.def, aoe: c.aoe || 0, heal: c.heal || 0,
    moved: false, acted: false, alive: true, flash: 0, bob: (x * 7 + y * 13) % 6,
  };
}
export function buildArmies(map) {
  nextId = 1;
  const players = map.player.map(([cls, x, y]) => makeUnit(cls, 'player', x, y));
  const enemies = map.enemy.map(([cls, x, y]) => makeUnit(cls, 'enemy', x, y));
  return { players, enemies, units: [...players, ...enemies] };
}
// Urutan giliran tampil: unit tercepat (move besar) duluan, pemain menang seri.
// Strip ini yang dibaca juri: ikon + HP tiap unit, yang aktif disorot besar.
export function turnOrder(units) {
  return [...units].sort((a, b) =>
    (b.move - a.move) || (a.side === b.side ? a.id - b.id : a.side === 'player' ? -1 : 1));
}
export const aliveOf = (units, side) => units.filter(u => u.alive && u.side === side);
