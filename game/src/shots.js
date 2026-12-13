// Adegan screenshot deterministik BENTENG EMBER (?shot=...&seed=1).
// Setiap adegan adalah state permainan ASLI di tengah pertempuran:
// unit sudah luka, ronde > 1, overlay gerak/serang terlihat.
function wound(state, side, hps) {
  state.units.filter(u => u.side === side).forEach((u, i) => {
    if (hps[i] !== undefined) u.hp = Math.min(u.maxHp, hps[i]);
  });
}
function place(state, side, spots) {
  state.units.filter(u => u.side === side).forEach((u, i) => {
    if (spots[i]) { u.x = spots[i][0]; u.y = spots[i][1]; }
  });
}
function kill(state, side, indexes) {
  const list = state.units.filter(u => u.side === side);
  for (const i of indexes) { list[i].alive = false; list[i].hp = 0; }
}
const byClass = (state, side, cls) => state.units.find(u => u.side === side && u.cls === cls && u.alive);

export function applyShot(name, api) {
  if (name === 'range') {
    const s = api.newGame(1, 1);
    s.round = 2;
    place(s, 'player', [[2, 3], [3, 4], [2, 1], [1, 2], [1, 5], [3, 5]]);
    place(s, 'enemy', [[6, 3], [7, 5], [8, 2], [7, 6], [9, 0], [9, 7], [7, 4], [9, 4]]);
    wound(s, 'player', [40, 28, 19, 24, 26, 25]);
    wound(s, 'enemy', [31, 40, 28, 22, 22, 18, 24, 48]);
    s.stats = { damage: 46, kills: 0, healed: 14 };
    s.log = ['MERIAM mengunci jangkauan 2-4', 'Hutan cover -3 damage masuk', 'TABIB memulihkan PERISAI +14'];
    s.hint = 'MERIAM: merah = AoE bisa mengenai 3 musuh';
    api.select(s, byClass(s, 'player', 'cannon'));
    return s;
  }
  if (name === 'strike') {
    const s = api.newGame(2, 1);
    s.round = 4;
    place(s, 'player', [[3, 3], [3, 4], [2, 2], [1, 1], [1, 6], [2, 5]]);
    place(s, 'enemy', [[6, 3], [6, 4], [7, 3], [8, 4], [9, 1], [9, 6], [7, 5], [9, 4]]);
    wound(s, 'player', [33, 24, 18, 20, 26, 22]);
    wound(s, 'enemy', [13, 21, 19, 28, 22, 15, 24, 39]);
    kill(s, 'enemy', [4]);
    s.stats = { damage: 121, kills: 1, healed: 14 };
    s.blasts.push({ x: 6, y: 3, r: 1, t: 12 });
    s.floaters.push(
      { x: 6, y: 3, text: '-18', color: '#ff5147', t: 4, big: true },
      { x: 6, y: 4, text: 'AoE -9', color: '#ffb43a', t: 10, big: true },
      { x: 7, y: 3, text: 'AoE -9', color: '#ffb43a', t: 16, big: true },
    );
    s.log = ['MERIAM -> RAKSASA -18 (AoE -9 x2)', 'PENYIHIR API membakar celah benteng', 'MUSUH tersisa 7/8 — terus tekan!'];
    s.hint = 'Ledakan AoE: target -18, tetangga -9';
    api.select(s, byClass(s, 'player', 'cannon'));
    return s;
  }
  if (name === 'victory') {
    const s = api.newGame(0, 1);
    s.round = 6; s.screen = 'victory'; s.stars = 3;
    wound(s, 'player', [38, 26, 0, 18, 22, 24]);
    kill(s, 'player', [2]);
    kill(s, 'enemy', [0, 1, 2, 3, 4, 5, 6, 7]);
    s.stats = { damage: 214, kills: 8, healed: 28 };
    s.log = ['PENJAGA tumbang — benteng direbut!'];
    return s;
  }
  // battle (cover): tengah pertempuran peta 1, ronde 3, musuh sisa 5/8,
  // TOMBAK terpilih dengan overlay gerak biru + serang merah penuh.
  const s = api.newGame(0, 1);
  s.round = 3;
  place(s, 'player', [[3, 3], [5, 3], [3, 5], [2, 1], [1, 6], [2, 6]]);
  place(s, 'enemy', [[6, 3], [6, 5], [7, 3], [6, 4], [8, 1], [8, 6], [7, 5], [8, 4]]);
  wound(s, 'player', [42, 29, 24, 20, 24, 26]);
  wound(s, 'enemy', [24, 27, 0, 16, 0, 14, 0, 38]);
  kill(s, 'enemy', [2, 4, 6]);
  s.stats = { damage: 97, kills: 3, healed: 14 };
  s.floaters.push({ x: 6, y: 3, text: '-12', color: '#ff5147', t: 6, big: true });
  s.log = ['TOMBAK merebut jembatan, RAKSASA -12', 'TABIB memulihkan PERISAI +16', '3 musuh tumbang — sisa 5/8'];
  s.hint = 'TOMBAK di jembatan: klik RAKSASA berlingkar merah!';
  api.select(s, s.units.filter(u => u.side === 'player')[1]);
  return s;
}
