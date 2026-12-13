// BENTENG EMBER — konfigurasi inti: papan, kelas unit, terrain, warna.
// Semua angka gameplay tinggal di sini supaya mudah diuji dan diseimbangkan.
export const W = 1280, H = 800;
export const COLS = 10, ROWS = 8, TILE = 72;
export const GX = 24, GY = 148;
export const PANEL_X = 764;

export const COL = {
  bg: '#171310', panel: '#241c16', panel2: '#2e231b', ink: '#f4e8d8',
  dim: '#b8a58c', gold: '#ffb43a', ember: '#ff6a2a', red: '#ff3b30',
  blue: '#2f9bff', green: '#57d977', purple: '#c77dff', line: '#4a3826',
};

// Kelas: hp, gerak, jangkauan serang Manhattan min-max, atk, def, aoe, heal.
export const CLASSES = {
  spear:  { name: 'TOMBAK', glyph: '♞', hp: 38, move: 4, rMin: 1, rMax: 1, atk: 14, def: 3, color: '#2f9bff', desc: 'Garis depan, counter keras' },
  archer: { name: 'PANAH', glyph: '➶', hp: 26, move: 4, rMin: 2, rMax: 3, atk: 13, def: 1, color: '#57d977', desc: 'Jangkauan 2-3 tanpa counter jauh' },
  medic:  { name: 'TABIB', glyph: '✚', hp: 28, move: 4, rMin: 1, rMax: 2, atk: 0, def: 2, heal: 16, color: '#7dffd4', desc: 'Pulihkan +16 HP sekutu' },
  cannon: { name: 'MERIAM', glyph: '✹', hp: 30, move: 3, rMin: 2, rMax: 4, atk: 17, def: 1, aoe: 1, color: '#ffb43a', desc: 'Ledakan AoE radius 1' },
  shield: { name: 'PERISAI', glyph: '⛨', hp: 50, move: 3, rMin: 1, rMax: 1, atk: 10, def: 6, color: '#c77dff', desc: 'Tembok hidup, def 6' },
  pyro:   { name: 'PENYIHIR API', glyph: '♨', hp: 25, move: 4, rMin: 1, rMax: 2, atk: 16, def: 0, aoe: 1, color: '#ff6a2a', desc: 'Api AoE, rapuh tapi mematikan' },
  brute:  { name: 'RAKSASA', glyph: '♟', hp: 36, move: 3, rMin: 1, rMax: 1, atk: 12, def: 2, color: '#ff3b30', desc: 'Musuh garis depan' },
  raider: { name: 'PENYERBU', glyph: '⚔', hp: 25, move: 5, rMin: 1, rMax: 1, atk: 11, def: 1, color: '#ff7a59', desc: 'Cepat, mengejar yang lemah' },
  slinger:{ name: 'PELONTAR', glyph: '◎', hp: 20, move: 4, rMin: 2, rMax: 3, atk: 10, def: 1, color: '#ff4d6d', desc: 'Musuh jarak jauh' },
  shaman: { name: 'DUKUN API', glyph: '♛', hp: 22, move: 4, rMin: 1, rMax: 2, atk: 12, def: 1, aoe: 1, color: '#e63946', desc: 'Api AoE musuh' },
  warden: { name: 'PENJAGA', glyph: '♚', hp: 44, move: 3, rMin: 1, rMax: 1, atk: 11, def: 4, color: '#d90429', desc: 'Bos benteng, def 4' },
};

// Terrain: biaya gerak (Infinity = blokir), cover pengurang damage masuk.
export const TERRAIN = {
  '.': { name: 'Tanah abu', cost: 1, cover: 0, fill: '#3a2f26', alt: '#342a21' },
  F: { name: 'Hutan cover -3', cost: 2, cover: 3, fill: '#23402a', alt: '#1f3825' },
  R: { name: 'Sungai (blokir)', cost: Infinity, cover: 0, fill: '#173d5c', alt: '#14344e' },
  B: { name: 'Jembatan', cost: 1, cover: 0, fill: '#6b4a2b', alt: '#624426' },
  W: { name: 'Dinding benteng (blokir)', cost: Infinity, cover: 0, fill: '#4d4d55', alt: '#45454d' },
  L: { name: 'Lava ember -4 HP', cost: 2, cover: 0, hazard: 4, fill: '#5c1d0d', alt: '#521a0b' },
  H: { name: 'Bukit cover -2, +2 atk', cost: 2, cover: 2, high: 2, fill: '#57452c', alt: '#4f3f28' },
};
export const LEGEND = ['F', 'R', 'B', 'W', 'L', 'H'];
export const key = (x, y) => x + ',' + y;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const inGrid = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
