// BENTENG EMBER — 6 vs 8 on the Ash Grid.
// Taktik giliran 10x8: 6 unit pemain (tombak, panah, tabib, meriam,
// perisai, penyihir api) melawan 8 musuh AI di 3 peta campaign.
// Overlay gerak BIRU + jangkauan serang MERAH, strip urutan giliran,
// cover hutan, sungai+jembatan, dinding benteng, lava, bukit,
// counterattack, heal tabib, AoE meriam/penyihir, layar menang/kalah.
import { MAPS } from './maps.js';
import { buildArmies, aliveOf } from './units.js';
import { moveRange, threatTiles, unitAt, canHit } from './grid.js';
import { attack, healAlly, applyHazard, checkEnd, starRating } from './combat.js';
import { planAction } from './ai.js';
import { makeRng } from './random.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { key } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shotName = params.get('shot');

export function newGame(mapIdx = 0, gameSeed = seed) {
  const map = MAPS[mapIdx];
  const { units } = buildArmies(map);
  return {
    map, mapIdx, units, rng: makeRng(gameSeed),
    round: 1, phase: 'player', screen: 'battle', paused: false, busy: false,
    selected: null, activeUnit: null, hover: null,
    moveTiles: new Set(), threat: [], targetable: [], hint: '',
    floaters: [], blasts: [], stars: 0,
    stats: { damage: 0, kills: 0, healed: 0 },
    log: ['Rebut benteng: kalahkan 8 musuh!', 'Klik unit biru untuk melihat jangkauan.'],
  };
}
let state = newGame(Math.min(2, Math.max(0, Number(params.get('map') || 0))));

function refreshSelection(s) {
  const u = s.selected;
  if (!u || !u.alive) { s.moveTiles = new Set(); s.threat = []; s.targetable = []; return; }
  s.moveTiles = u.moved ? new Set() : new Set(moveRange(s.map, s.units, u).dist.keys());
  s.threat = threatTiles(s.map, s.units, u);
  s.targetable = s.units.filter(t => t.alive && canHit(u, t) &&
    (u.heal ? t.side === 'player' && t.hp < t.maxHp : t.side === 'enemy'));
}
function select(s, u) {
  s.selected = u; s.activeUnit = u; s.hint = '';
  refreshSelection(s);
}
function finishIfEnded(s) {
  const end = checkEnd(s);
  if (end) {
    s.screen = end;
    s.stars = end === 'victory' ? starRating(s) : 0;
    s.selected = null; s.moveTiles = new Set(); s.threat = []; s.targetable = [];
    return true;
  }
  return false;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Jalankan rencana AI satu unit dengan animasi langkah demi langkah.
async function runPlanAnimated(s, unit) {
  const plan = planAction(s, unit);
  s.activeUnit = unit; s.selected = null;
  s.moveTiles = new Set(); s.threat = []; s.targetable = [];
  for (const step of plan.path || []) {
    unit.x = step.x; unit.y = step.y;
    await sleep(110);
  }
  unit.moved = true;
  applyHazard(s, unit);
  if (unit.alive && plan.type === 'attack' && plan.target?.alive) attack(s, unit, plan.target);
  else if (unit.alive && plan.type === 'heal' && plan.target?.alive) healAlly(s, unit, plan.target);
  else unit.acted = true;
  await sleep(240);
}
function runPlanInstant(s, unit) {
  const plan = planAction(s, unit);
  if (plan.moveTo) { unit.x = plan.moveTo.x; unit.y = plan.moveTo.y; }
  unit.moved = true;
  applyHazard(s, unit);
  if (unit.alive && plan.type === 'attack' && plan.target?.alive) attack(s, unit, plan.target);
  else if (unit.alive && plan.type === 'heal' && plan.target?.alive) healAlly(s, unit, plan.target);
  else unit.acted = true;
}
function resetSide(s, side) {
  for (const u of s.units) if (u.side === side) { u.moved = false; u.acted = false; }
}
async function endTurn() {
  if (state.busy || state.phase !== 'player' || state.screen !== 'battle') return;
  state.busy = true; state.phase = 'enemy';
  state.selected = null; state.moveTiles = new Set(); state.threat = []; state.targetable = [];
  state.log.unshift('— Musuh bergerak —');
  resetSide(state, 'enemy');
  for (const foe of aliveOf(state.units, 'enemy')) {
    if (!foe.alive) continue;
    await runPlanAnimated(state, foe);
    if (finishIfEnded(state)) { state.busy = false; return; }
  }
  state.round++;
  state.phase = 'player';
  resetSide(state, 'player');
  state.activeUnit = null;
  state.log.unshift('— Ronde ' + state.round + ': giliranmu —');
  const first = aliveOf(state.units, 'player')[0];
  if (first) select(state, first);
  state.busy = false;
}

// Autopilot uji: AI lawan AI sampai menang/kalah, tanpa soft-lock (maks 40 ronde).
function autopilot(mapIdx = 0, gameSeed = 7) {
  const s = newGame(mapIdx, gameSeed);
  let guard = 0;
  while (!checkEnd(s) && s.round <= 40 && guard++ < 500) {
    for (const side of ['player', 'enemy']) {
      resetSide(s, side);
      for (const u of aliveOf(s.units, side)) {
        if (u.alive && !checkEnd(s)) runPlanInstant(s, u);
      }
      if (checkEnd(s)) break;
    }
    s.round++;
  }
  return {
    result: checkEnd(s) || 'draw', rounds: s.round,
    playersAlive: aliveOf(s.units, 'player').length,
    enemiesAlive: aliveOf(s.units, 'enemy').length,
    damage: s.stats.damage, kills: s.stats.kills,
  };
}

function clickTile(tx, ty) {
  if (state.screen !== 'battle' || state.phase !== 'player' || state.busy || state.paused) return;
  const clicked = unitAt(state.units, tx, ty);
  const sel = state.selected;
  // Serang / heal target yang sah dari posisi sekarang.
  if (sel && clicked && state.targetable.includes(clicked)) {
    if (sel.heal) healAlly(state, sel, clicked); else attack(state, sel, clicked);
    refreshSelection(state);
    if (finishIfEnded(state)) return;
    const next = aliveOf(state.units, 'player').find(u => !u.acted);
    if (next) select(state, next); else { state.hint = 'Semua unit bertindak — Space untuk akhiri giliran'; }
    return;
  }
  if (clicked && clicked.side === 'player') { select(state, clicked); return; }
  // Gerak ke tile biru.
  if (sel && !sel.moved && state.moveTiles.has(key(tx, ty))) {
    sel.x = tx; sel.y = ty; sel.moved = true;
    applyHazard(state, sel);
    state.log.unshift(sel.name + ' bergerak ke ' + String.fromCharCode(65 + tx) + (ty + 1));
    refreshSelection(state);
    if (finishIfEnded(state)) return;
    if (!state.targetable.length) state.hint = 'Tak ada target dalam jangkauan — Tab unit lain / Space selesai';
    return;
  }
  if (clicked && clicked.side === 'enemy') {
    state.hint = clicked.name + ' HP ' + clicked.hp + '/' + clicked.maxHp + ' ATK ' + clicked.atk + ' DEF ' + clicked.def + ' — dekati sampai berlingkar merah';
  }
}
function clickPoint(x, y) {
  // Kartu campaign di layar peta / akhir.
  const y0 = state.screen === 'maps' ? 230 : 326;
  if (state.screen === 'maps' || state.screen === 'victory' || state.screen === 'defeat') {
    for (let i = 0; i < 3; i++) {
      const cx = 190 + i * 310;
      if (x >= cx && x <= cx + 290 && y >= y0 && y <= y0 + 196) {
        state = newGame(i); select(state, aliveOf(state.units, 'player')[0]); return;
      }
    }
  }
}
attachInput(canvas, {
  tile: clickTile,
  point: clickPoint,
  hover: (h) => { state.hover = h; },
  button: (id) => {
    if (id === 'end') endTurn();
    else if (id === 'maps') state.screen = state.screen === 'maps' ? 'battle' : 'maps';
    else if (id.startsWith('map')) {
      state = newGame(Number(id.slice(3)));
      select(state, aliveOf(state.units, 'player')[0]);
    }
  },
  nextUnit: () => {
    const ready = aliveOf(state.units, 'player').filter(u => !u.acted);
    if (!ready.length) return;
    const idx = ready.indexOf(state.selected);
    select(state, ready[(idx + 1) % ready.length]);
  },
  escape: () => {
    if (state.screen === 'maps') state.screen = 'battle';
    else { state.selected = null; state.moveTiles = new Set(); state.threat = []; state.targetable = []; }
  },
  pause: () => { state.paused = !state.paused; },
  restart: () => { state = newGame(state.mapIdx); select(state, aliveOf(state.units, 'player')[0]); },
});

if (shotName) {
  state = applyShot(shotName, { newGame, select });
} else {
  select(state, aliveOf(state.units, 'player')[0]);
}
window.__autopilot = autopilot;
window.__state = () => state;

function frame(now) {
  if (!shotName && !state.paused) {
    for (const u of state.units) if (u.flash > 0) u.flash--;
    state.floaters = state.floaters.filter(f => (f.t += 0.55) < 46);
    state.blasts = state.blasts.filter(b => (b.t += 0.7) < 30);
  }
  draw(ctx, state, shotName ? 1000 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__shotReady = true;
