// Render BENTENG EMBER — canvas 1280x800, semua digambar kode, tanpa aset luar.
// Prioritas keterbacaan thumbnail: grid besar, overlay gerak biru + serang merah,
// strip urutan giliran, angka ronde & sisa musuh raksasa, HP bar + angka tiap unit.
import { W, H, COLS, ROWS, TILE, GX, GY, PANEL_X, COL, TERRAIN, LEGEND, key } from './config.js';
import { MAPS, terrainAt } from './maps.js';
import { turnOrder, aliveOf } from './units.js';
import { previewDamage } from './combat.js';

export const BUTTONS = [
  { id: 'end', x: PANEL_X + 16, y: 612, w: 220, h: 52, label: 'AKHIRI GILIRAN ▸' },
  { id: 'maps', x: PANEL_X + 248, y: 612, w: 228, h: 52, label: 'PILIH PETA (3)' },
  { id: 'map0', x: PANEL_X + 16, y: 672, w: 148, h: 40, label: '1 GERBANG' },
  { id: 'map1', x: PANEL_X + 172, y: 672, w: 148, h: 40, label: '2 HUTAN' },
  { id: 'map2', x: PANEL_X + 328, y: 672, w: 148, h: 40, label: '3 BENTENG' },
];
const F = (s, w = 800) => `${w} ${s}px "Segoe UI", system-ui, sans-serif`;
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function txt(c, s, x, y, size, color = COL.ink, align = 'left', weight = 800) {
  c.font = F(size, weight); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
const tileXY = (x, y) => [GX + x * TILE, GY + y * TILE];

function drawTerrain(c, state, x, y, t) {
  const [px, py] = tileXY(x, y);
  const terr = TERRAIN[terrainAt(state.map, x, y)];
  c.fillStyle = (x + y) % 2 ? terr.fill : terr.alt;
  c.fillRect(px, py, TILE, TILE);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1;
  c.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
  const ch = terrainAt(state.map, x, y);
  c.save(); c.translate(px, py);
  if (ch === 'F') { // pohon pinus
    for (const [ox, oy, s] of [[18, 46, 1], [38, 54, 1.25], [54, 44, .9]]) {
      c.fillStyle = '#5a3d22'; c.fillRect(ox - 3, oy, 6, 10);
      c.fillStyle = '#2e7d46';
      c.beginPath(); c.moveTo(ox, oy - 34 * s); c.lineTo(ox - 15 * s, oy + 2); c.lineTo(ox + 15 * s, oy + 2); c.closePath(); c.fill();
      c.fillStyle = '#3fa55c';
      c.beginPath(); c.moveTo(ox, oy - 34 * s); c.lineTo(ox - 9 * s, oy - 12 * s); c.lineTo(ox + 9 * s, oy - 12 * s); c.closePath(); c.fill();
    }
    txt(c, 'COVER -3', 36, 66, 10, '#9fe8b0', 'center');
  } else if (ch === 'R') {
    c.strokeStyle = '#4db2ff'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      for (let px2 = 4; px2 <= 68; px2 += 8) c.lineTo(px2, 16 + i * 20 + Math.sin(px2 / 9 + t / 300 + i) * 3);
      c.stroke();
    }
  } else if (ch === 'B') {
    c.fillStyle = '#173d5c'; c.fillRect(0, 0, 8, TILE); c.fillRect(TILE - 8, 0, 8, TILE);
    c.strokeStyle = '#3d2812'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(10, 8 + i * 14); c.lineTo(62, 8 + i * 14); c.stroke(); }
    txt(c, 'JEMBATAN', 36, 66, 10, '#ffd9a0', 'center');
  } else if (ch === 'W') {
    c.fillStyle = '#5b5b66'; c.fillRect(4, 10, 64, 52);
    c.fillStyle = '#6d6d7a';
    for (let i = 0; i < 4; i++) c.fillRect(4 + i * 17, 2, 12, 14);
    c.strokeStyle = '#2c2c33'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(4, 26 + i * 14); c.lineTo(68, 26 + i * 14); c.stroke(); }
    txt(c, 'DINDING', 36, 66, 10, '#cfd2dc', 'center');
  } else if (ch === 'L') {
    for (const [ox, oy, r] of [[20, 24, 13], [48, 40, 16], [28, 54, 10]]) {
      const g = c.createRadialGradient(ox, oy, 2, ox, oy, r);
      g.addColorStop(0, '#ffd23a'); g.addColorStop(.55, '#ff6a2a'); g.addColorStop(1, 'rgba(255,60,20,.15)');
      c.fillStyle = g; c.beginPath(); c.arc(ox, oy, r, 0, 7); c.fill();
    }
    txt(c, 'LAVA -4', 36, 66, 10, '#ffb43a', 'center');
  } else if (ch === 'H') {
    c.fillStyle = '#7a5f36';
    c.beginPath(); c.moveTo(8, 58); c.lineTo(36, 16); c.lineTo(64, 58); c.closePath(); c.fill();
    c.fillStyle = '#e8dcc4';
    c.beginPath(); c.moveTo(28, 29); c.lineTo(36, 16); c.lineTo(44, 29); c.lineTo(38, 33); c.lineTo(33, 30); c.closePath(); c.fill();
    txt(c, 'BUKIT +2', 36, 66, 10, '#ffe1a8', 'center');
  } else { // tanah abu: retakan + bara kecil
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(12 + (x * 13) % 30, 58); c.lineTo(26 + (x * 13) % 30, 44); c.lineTo(40 + (y * 11) % 20, 50); c.stroke();
    c.fillStyle = 'rgba(255,122,42,.5)';
    c.beginPath(); c.arc(14 + (x * 29 + y * 17) % 44, 14 + (x * 7 + y * 23) % 40, 2, 0, 7); c.fill();
  }
  c.restore();
}

function drawUnit(c, state, u, t) {
  const [px, py] = tileXY(u.x, u.y);
  const cx = px + TILE / 2, cy = py + 32 + Math.sin(t / 420 + u.bob) * 1.6;
  c.fillStyle = 'rgba(0,0,0,.45)';
  c.beginPath(); c.ellipse(cx, py + 60, 24, 7, 0, 0, 7); c.fill();
  const isSel = state.selected === u;
  if (isSel) {
    c.strokeStyle = COL.gold; c.lineWidth = 4;
    c.beginPath(); c.arc(cx, cy, 30 + Math.sin(t / 160) * 2, 0, 7); c.stroke();
  }
  c.beginPath(); c.arc(cx, cy, 26, 0, 7);
  c.fillStyle = u.flash > 0 ? '#ffffff' : u.color; c.fill();
  c.lineWidth = 4; c.strokeStyle = u.side === 'player' ? '#dff2ff' : '#2a0505'; c.stroke();
  c.beginPath(); c.arc(cx, cy, 19, 0, 7);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
  txt(c, u.glyph, cx, cy + 1, 30, '#ffffff', 'center');
  // lencana sisi + selesai bertindak
  c.beginPath(); c.arc(px + 12, py + 12, 9, 0, 7);
  c.fillStyle = u.side === 'player' ? COL.blue : COL.red; c.fill();
  txt(c, u.side === 'player' ? '6' : '8', px + 12, py + 13, 11, '#fff', 'center');
  if (u.acted) txt(c, '✓', px + 60, py + 13, 20, COL.green, 'center');
  // HP bar + angka HP besar di bawah unit
  const bw = 60, bx = px + 6, by = py + 59;
  c.fillStyle = '#120d0a'; rr(c, bx - 1, by - 1, bw + 2, 12, 4); c.fill();
  const frac = u.hp / u.maxHp;
  c.fillStyle = frac > .5 ? COL.green : frac > .25 ? COL.gold : COL.red;
  if (frac > 0) { rr(c, bx, by, bw * frac, 10, 3); c.fill(); }
  txt(c, `${u.hp}`, cx, by + 5, 11, '#ffffff', 'center');
  if (state.targetable?.includes(u)) {
    c.strokeStyle = COL.red; c.lineWidth = 3.5;
    c.beginPath(); c.arc(cx, cy, 33 + Math.sin(t / 130) * 2.5, 0, 7); c.stroke();
    if (state.selected) {
      const dmg = state.selected.heal ? '+' + state.selected.heal : '-' + previewDamage(state, state.selected, u);
      c.fillStyle = state.selected.heal ? '#14532d' : '#7f1d1d';
      rr(c, cx - 24, py - 2, 48, 20, 6); c.fill();
      txt(c, dmg, cx, py + 8, 15, '#fff', 'center');
    }
  }
}

function drawHeader(c, state) {
  txt(c, '🔥 BENTENG EMBER', 24, 30, 36, COL.gold);
  txt(c, '6 vs 8 di Grid Abu — gerak + jangkauan serang, urutan giliran, cover terrain', 24, 56, 15, COL.dim, 'left', 600);
  const enemiesLeft = aliveOf(state.units, 'enemy').length;
  const playersLeft = aliveOf(state.units, 'player').length;
  const boxes = [
    ['RONDE', String(state.round), COL.ink],
    ['MUSUH', enemiesLeft + '/8', COL.red],
    ['PASUKANMU', playersLeft + '/6', COL.blue],
  ];
  boxes.forEach(([label, val, color], i) => {
    const x = 742 + i * 172;
    c.fillStyle = COL.panel; rr(c, x, 6, 160, 58, 10); c.fill();
    c.strokeStyle = COL.line; c.lineWidth = 2; rr(c, x, 6, 160, 58, 10); c.stroke();
    txt(c, label, x + 80, 20, 13, COL.dim, 'center');
    txt(c, val, x + 80, 45, 34, color, 'center');
  });
}

function drawTurnStrip(c, state) {
  txt(c, 'URUTAN', 24, 88, 13, COL.dim);
  txt(c, 'GILIRAN ▸', 24, 106, 13, COL.dim);
  const order = turnOrder(state.units);
  const x0 = 104, w = (W - x0 - 16) / order.length;
  order.forEach((u, i) => {
    const x = x0 + i * w, active = state.selected === u || state.activeUnit === u;
    c.fillStyle = active ? '#5a3a12' : COL.panel;
    rr(c, x + 2, 72, w - 4, 64, 9); c.fill();
    c.strokeStyle = active ? COL.gold : u.side === 'player' ? COL.blue : COL.red;
    c.lineWidth = active ? 4 : 2; rr(c, x + 2, 72, w - 4, 64, 9); c.stroke();
    if (!u.alive) {
      txt(c, '✕', x + w / 2, 96, 30, '#6b5d4f', 'center');
      txt(c, 'TUMBANG', x + w / 2, 124, 10, '#6b5d4f', 'center');
      return;
    }
    txt(c, u.glyph, x + w / 2 - 14, 94, 28, u.color, 'center');
    txt(c, String(u.hp), x + w / 2 + 16, 94, 21, COL.ink, 'center');
    const frac = u.hp / u.maxHp;
    c.fillStyle = '#120d0a'; rr(c, x + 8, 110, w - 16, 8, 3); c.fill();
    c.fillStyle = frac > .5 ? COL.green : frac > .25 ? COL.gold : COL.red;
    rr(c, x + 8, 110, (w - 16) * frac, 8, 3); c.fill();
    const short = { PENYERBU: 'SERBU', PELONTAR: 'LONTAR', 'PENYIHIR API': 'API', 'DUKUN API': 'DUKUN' }[u.name] || u.name;
    txt(c, (u.acted ? '✓ ' : '') + short, x + w / 2, 128, 10.5, u.acted ? COL.dim : COL.ink, 'center');
  });
}

function drawPanel(c, state) {
  const x = PANEL_X, w = W - PANEL_X - 16;
  c.fillStyle = COL.panel; rr(c, x, GY, w, ROWS * TILE, 12); c.fill();
  c.strokeStyle = COL.line; c.lineWidth = 2; rr(c, x, GY, w, ROWS * TILE, 12); c.stroke();
  const phaseText = state.screen === 'victory' ? '🏆 MENANG!' : state.screen === 'defeat' ? '💀 KALAH'
    : state.phase === 'player' ? '▶ GILIRANMU — pilih unit biru' : '⏳ MUSUH BERGERAK…';
  c.fillStyle = state.phase === 'player' ? '#14532d' : '#7f1d1d';
  rr(c, x + 16, GY + 14, w - 32, 46, 10); c.fill();
  txt(c, phaseText, x + w / 2, GY + 37, 23, '#ffffff', 'center');
  txt(c, state.map.name + ' · ' + state.map.diff + ' — kalahkan 8 musuh!',
    x + w / 2, GY + 76, 15, COL.dim, 'center', 600);

  const u = state.selected;
  let y = GY + 96;
  c.fillStyle = COL.panel2; rr(c, x + 16, y, w - 32, 118, 10); c.fill();
  if (u) {
    txt(c, u.glyph, x + 52, y + 42, 52, u.color, 'center');
    txt(c, u.name, x + 92, y + 30, 27, COL.ink);
    txt(c, `HP ${u.hp}/${u.maxHp}   GERAK ${u.move}   JANGKAUAN ${u.rMin}-${u.rMax}`, x + 92, y + 58, 19, COL.gold);
    txt(c, u.heal ? `HEAL +${u.heal}   DEF ${u.def}` : `ATK ${u.atk}${u.aoe ? ' AoE' : ''}   DEF ${u.def}   DMG = ATK-DEF-cover`, x + 92, y + 84, 17, COL.dim);
    txt(c, state.hint || 'Biru = bisa gerak · Merah = bisa diserang', x + 24, y + 106, 15, COL.blue);
  } else {
    txt(c, 'PILIH UNIT', x + 24, y + 34, 27, COL.ink);
    txt(c, 'Klik unit biru: overlay BIRU = gerak, MERAH = serang.', x + 24, y + 64, 17, COL.dim);
    txt(c, 'Tab = unit berikut · Space = akhiri giliran · P = jeda', x + 24, y + 90, 17, COL.dim);
  }
  // Legenda terrain
  y += 132;
  txt(c, 'TERRAIN', x + 16, y + 8, 16, COL.gold);
  LEGEND.forEach((ch, i) => {
    const lx = x + 16 + (i % 2) * 238, ly = y + 24 + Math.floor(i / 2) * 34;
    c.fillStyle = TERRAIN[ch].fill; rr(c, lx, ly, 30, 26, 5); c.fill();
    c.strokeStyle = COL.line; rr(c, lx, ly, 30, 26, 5); c.stroke();
    txt(c, ch === 'F' ? '♣' : ch === 'R' ? '≈' : ch === 'B' ? '═' : ch === 'W' ? '▦' : ch === 'L' ? '♨' : '▲',
      lx + 15, ly + 13, 17, COL.ink, 'center');
    txt(c, TERRAIN[ch].name, lx + 38, ly + 13, 15.5, COL.ink, 'left', 700);
  });
  // Statistik + log pertempuran
  y += 142;
  txt(c, `DAMAGE ${state.stats.damage}   KILL ${state.stats.kills}/8   HEAL ${state.stats.healed}`, x + 16, y, 19, COL.ink);
  y += 14;
  c.fillStyle = '#1b140f'; rr(c, x + 16, y, w - 32, 96, 8); c.fill();
  state.log.slice(0, 5).forEach((line, i) =>
    txt(c, '• ' + line, x + 26, y + 16 + i * 18, 15, i ? COL.dim : COL.ink, 'left', 600));
  for (const b of BUTTONS) {
    const isMap = b.id === 'map' + state.mapIdx;
    c.fillStyle = b.id === 'end' ? COL.ember : isMap ? '#5a3a12' : COL.panel2;
    rr(c, b.x, b.y, b.w, b.h, 10); c.fill();
    c.strokeStyle = isMap ? COL.gold : COL.line; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 10); c.stroke();
    txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2, b.id === 'end' || b.id === 'maps' ? 20 : 16, '#ffffff', 'center');
  }
}

function drawCampaignCards(c, state, y) {
  MAPS.forEach((m, i) => {
    const x = 190 + i * 310, w = 290, h = 196;
    c.fillStyle = i === state.mapIdx ? '#3d2a14' : COL.panel;
    rr(c, x, y, w, h, 14); c.fill();
    c.strokeStyle = i === state.mapIdx ? COL.gold : COL.line; c.lineWidth = 3;
    rr(c, x, y, w, h, 14); c.stroke();
    // pratinjau mini grid peta asli
    const cw = 22, chh = 15, ox = x + (w - COLS * cw) / 2, oy = y + 52;
    for (let gy = 0; gy < ROWS; gy++) for (let gx = 0; gx < COLS; gx++) {
      c.fillStyle = TERRAIN[m.rows[gy][gx]].fill;
      c.fillRect(ox + gx * cw + 1, oy + gy * chh + 1, cw - 2, chh - 2);
    }
    for (const [, sx, sy] of m.player) { c.fillStyle = COL.blue; c.beginPath(); c.arc(ox + sx * cw + 11, oy + sy * chh + 7, 5, 0, 7); c.fill(); }
    for (const [, sx, sy] of m.enemy) { c.fillStyle = COL.red; c.beginPath(); c.arc(ox + sx * cw + 11, oy + sy * chh + 7, 5, 0, 7); c.fill(); }
    txt(c, m.name, x + w / 2, y + 24, 20, COL.ink, 'center');
    txt(c, m.diff + ' · 6 vs 8', x + w / 2, y + 42, 14, COL.gold, 'center');
    txt(c, m.blurb, x + w / 2, y + h - 16, 12.5, COL.dim, 'center', 600);
  });
}

function drawEndOverlay(c, state) {
  c.fillStyle = 'rgba(10,7,5,.82)'; c.fillRect(0, 0, W, H);
  const win = state.screen === 'victory';
  txt(c, win ? '🏆 BENTENG DIREBUT!' : '💀 PASUKAN TUMBANG', W / 2, 92, 58, win ? COL.gold : COL.red, 'center');
  const survivors = aliveOf(state.units, 'player').length;
  txt(c, win ? '★'.repeat(state.stars) + '☆'.repeat(3 - state.stars) : 'Coba lagi — pakai cover hutan & jembatan!',
    W / 2, 142, 40, COL.gold, 'center');
  const stats = [
    ['RONDE', state.round], ['UNIT SELAMAT', survivors + '/6'],
    ['MUSUH TUMBANG', state.stats.kills + '/8'], ['TOTAL DAMAGE', state.stats.damage],
    ['HEAL', state.stats.healed],
  ];
  stats.forEach(([label, val], i) => {
    const x = 150 + i * 202;
    c.fillStyle = COL.panel; rr(c, x, 176, 188, 86, 12); c.fill();
    c.strokeStyle = COL.line; c.lineWidth = 2; rr(c, x, 176, 188, 86, 12); c.stroke();
    txt(c, label, x + 94, 200, 14, COL.dim, 'center');
    txt(c, String(val), x + 94, 234, 38, COL.ink, 'center');
  });
  txt(c, 'CAMPAIGN 3 PETA — klik peta untuk bermain lagi', W / 2, 300, 22, COL.ink, 'center');
  drawCampaignCards(c, state, 326);
  txt(c, 'Klik kartu peta / tombol 1-3 di panel · R = ulangi peta ini', W / 2, 562, 18, COL.dim, 'center', 600);
}

export function draw(c, state, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#211812'); g.addColorStop(1, '#120d0a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // bara melayang latar
  c.fillStyle = 'rgba(255,122,42,.35)';
  for (let i = 0; i < 40; i++) {
    const bx = (i * 173) % W, by = (i * 97 + Math.floor(t / 40)) % H;
    c.beginPath(); c.arc(bx, H - by, 1.8, 0, 7); c.fill();
  }
  drawHeader(c, state);
  drawTurnStrip(c, state);
  // grid + overlay
  c.fillStyle = '#0d0a08'; rr(c, GX - 6, GY - 6, COLS * TILE + 12, ROWS * TILE + 12, 10); c.fill();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTerrain(c, state, x, y, t);
  if (state.selected && state.phase === 'player') {
    for (const tile of state.threat || []) {
      const [px, py] = tileXY(tile.x, tile.y);
      c.fillStyle = 'rgba(255,59,48,.30)'; c.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      c.strokeStyle = 'rgba(255,59,48,.75)'; c.lineWidth = 2;
      c.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
    }
    for (const k of state.moveTiles || []) {
      const [x, y] = k.split(',').map(Number);
      const [px, py] = tileXY(x, y);
      c.fillStyle = 'rgba(47,155,255,.48)'; c.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      c.fillStyle = '#dff2ff';
      c.beginPath(); c.arc(px + TILE / 2, py + TILE / 2, 6, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(10,7,5,.85)'; rr(c, GX + 6, GY + 6, 330, 30, 8); c.fill();
    txt(c, 'BIRU = GERAK', GX + 16, GY + 21, 16, COL.blue);
    txt(c, 'MERAH = SERANG', GX + 168, GY + 21, 16, COL.red);
  }
  if (state.hover) {
    const [px, py] = tileXY(state.hover.x, state.hover.y);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
  }
  for (const u of state.units) if (u.alive) drawUnit(c, state, u, t);
  // ledakan AoE
  for (const b of state.blasts) {
    const [px, py] = tileXY(b.x, b.y);
    const cx = px + TILE / 2, cy = py + TILE / 2, r = (b.r * TILE + 40) * Math.min(1, b.t / 12);
    const rg = c.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, 'rgba(255,230,150,.95)'); rg.addColorStop(.5, 'rgba(255,106,42,.75)'); rg.addColorStop(1, 'rgba(255,59,48,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    txt(c, '💥 AoE', cx, cy - r - 6, 24, COL.gold, 'center');
  }
  // angka damage melayang — besar dan beroutline
  for (const f of state.floaters) {
    if (f.t < 0) continue;
    const [px, py] = tileXY(f.x, f.y);
    c.font = F(f.big ? 34 : 25); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#120d0a';
    const fy = py + 6 - f.t * .9;
    c.strokeText(f.text, px + TILE / 2, fy);
    c.fillStyle = f.color; c.fillText(f.text, px + TILE / 2, fy);
  }
  drawPanel(c, state);
  // bilah bawah: bantuan kontrol selalu terlihat
  c.fillStyle = COL.panel; rr(c, 16, 734, W - 32, 54, 10); c.fill();
  c.strokeStyle = COL.line; rr(c, 16, 734, W - 32, 54, 10); c.stroke();
  txt(c, '🖱 Klik unit biru → tile BIRU gerak → musuh berlingkar MERAH serang · Tab unit · Space selesai · Esc batal · P jeda · R ulangi',
    W / 2, 761, 16.5, COL.ink, 'center', 700);
  if (state.screen === 'maps') {
    c.fillStyle = 'rgba(10,7,5,.86)'; c.fillRect(0, 0, W, H);
    txt(c, '🗺 PILIH PETA CAMPAIGN', W / 2, 130, 52, COL.gold, 'center');
    txt(c, '3 peta · 6 unitmu vs 8 musuh · menang = semua musuh tumbang', W / 2, 176, 22, COL.ink, 'center');
    drawCampaignCards(c, state, 230);
    txt(c, 'Klik kartu untuk mulai · Esc kembali', W / 2, 486, 19, COL.dim, 'center', 600);
  }
  if (state.screen === 'victory' || state.screen === 'defeat') drawEndOverlay(c, state);
  if (state.paused) {
    c.fillStyle = 'rgba(10,7,5,.7)'; c.fillRect(0, 0, W, H);
    txt(c, '⏸ JEDA', W / 2, 360, 64, COL.gold, 'center');
    txt(c, 'Tekan P untuk lanjut', W / 2, 420, 24, COL.ink, 'center');
  }
}
export { key };
