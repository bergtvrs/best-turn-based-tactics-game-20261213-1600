// Pertempuran BENTENG EMBER: damage, cover terrain, counterattack, AoE, heal.
// Rumus tercetak di panel: DMG = ATK - DEF target - cover + bukit + acak(-2..+2).
import { manhattan } from './config.js';
import { coverAt, highAt, hazardAt, canHit } from './grid.js';
import { randInt } from './random.js';

export function previewDamage(state, attacker, defender) {
  const base = attacker.atk + highAt(state.map, attacker.x, attacker.y)
    - defender.def - coverAt(state.map, defender.x, defender.y);
  return Math.max(1, base);
}
function hurt(state, unit, amount, label) {
  unit.hp = Math.max(0, unit.hp - amount);
  unit.flash = 18;
  state.floaters.push({ x: unit.x, y: unit.y, text: label || ('-' + amount), color: '#ff5147', t: 0, big: amount >= 14 });
  if (unit.hp <= 0 && unit.alive) {
    unit.alive = false;
    state.floaters.push({ x: unit.x, y: unit.y, text: 'TUMBANG!', color: '#ffb43a', t: -14, big: true });
    state.log.unshift(unit.name + ' tumbang!');
    if (unit.side === 'enemy') state.stats.kills++;
  }
  return amount;
}
// Serangan penuh: target utama + splash AoE + counterattack bila masih hidup & dalam jangkauan.
export function attack(state, attacker, defender) {
  const events = [];
  const dmg = Math.max(1, previewDamage(state, attacker, defender) + randInt(state.rng, -2, 2));
  hurt(state, defender, dmg);
  events.push(attacker.name + ' -> ' + defender.name + ' -' + dmg);
  if (attacker.side === 'player') state.stats.damage += dmg;
  if (attacker.aoe) {
    state.blasts.push({ x: defender.x, y: defender.y, r: attacker.aoe, t: 0 });
    for (const u of state.units) {
      if (!u.alive || u === defender || u.side === attacker.side) continue;
      if (manhattan(u, defender) <= attacker.aoe) {
        const splash = Math.max(1, Math.floor(dmg / 2));
        hurt(state, u, splash, 'AoE -' + splash);
        if (attacker.side === 'player') state.stats.damage += splash;
        events.push('  AoE mengenai ' + u.name + ' -' + splash);
      }
    }
  }
  if (defender.alive && defender.atk > 0 && canHit(defender, attacker)) {
    const counter = Math.max(1, Math.floor(previewDamage(state, defender, attacker) / 2) + randInt(state.rng, -1, 1));
    hurt(state, attacker, counter, 'COUNTER -' + counter);
    events.push('  counter ' + defender.name + ' -' + counter);
  }
  attacker.acted = true;
  state.log.unshift(...events.reverse());
  return events;
}
export function healAlly(state, medic, ally) {
  const amount = Math.min(medic.heal, ally.maxHp - ally.hp);
  ally.hp += amount;
  ally.flash = 12;
  state.floaters.push({ x: ally.x, y: ally.y, text: '+' + amount + ' HP', color: '#57d977', t: 0, big: true });
  state.log.unshift(medic.name + ' memulihkan ' + ally.name + ' +' + amount);
  state.stats.healed += amount;
  medic.acted = true;
  return amount;
}
// Berdiri di lava di akhir gerak membakar unit.
export function applyHazard(state, unit) {
  const hz = hazardAt(state.map, unit.x, unit.y);
  if (hz && unit.alive) {
    hurt(state, unit, hz, 'LAVA -' + hz);
    state.log.unshift(unit.name + ' terbakar lava -' + hz);
  }
}
export function checkEnd(state) {
  const p = state.units.some(u => u.alive && u.side === 'player');
  const e = state.units.some(u => u.alive && u.side === 'enemy');
  if (!e) return 'victory';
  if (!p) return 'defeat';
  return null;
}
export function starRating(state) {
  const survivors = state.units.filter(u => u.alive && u.side === 'player').length;
  if (survivors >= 5 && state.round <= 8) return 3;
  if (survivors >= 3) return 2;
  return 1;
}
