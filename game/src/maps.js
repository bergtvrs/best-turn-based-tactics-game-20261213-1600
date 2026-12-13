// Tiga peta campaign BENTENG EMBER, naik kesulitan.
// Legenda baris: . tanah abu, F hutan cover, R sungai, B jembatan,
// W dinding benteng, L lava ember, H bukit. Grid selalu 10 x 8.
// Spawn pemain di kiri (6 unit), musuh di kanan (8 unit) — peta yang BERAKHIR:
// menang bila 8 musuh tumbang, kalah bila 6 unit pemain tumbang.
export const MAPS = [
  {
    id: 'gerbang', name: '1 · GERBANG ABU', diff: 'MUDAH ★',
    blurb: 'Rebut jembatan, tahan di hutan.',
    rows: [
      '..F..R..F.',
      '.F...R....',
      '....FR.F..',
      '..H..B..W.',
      '.....B.W..',
      '.F...R....',
      '..F..R.F..',
      '....LR....',
    ],
    player: [['shield', 1, 3], ['spear', 2, 2], ['spear', 2, 5], ['archer', 0, 1], ['medic', 0, 6], ['cannon', 1, 6]],
    enemy: [['brute', 8, 2], ['brute', 8, 5], ['raider', 9, 3], ['raider', 7, 4], ['slinger', 9, 1], ['slinger', 9, 6], ['shaman', 8, 4], ['warden', 9, 4]],
  },
  {
    id: 'hutan', name: '2 · HUTAN EMBER', diff: 'SEDANG ★★',
    blurb: 'Cover hutan vs lava pemotong jalan.',
    rows: [
      '.FF...FF..',
      'F..LL..F..',
      '..F.LL.FF.',
      '.H..WW..H.',
      '....WW....',
      '.FF.LL..F.',
      '..F.LL.F..',
      '.FF...FF..',
    ],
    player: [['shield', 1, 3], ['spear', 2, 4], ['pyro', 1, 1], ['archer', 0, 2], ['medic', 0, 5], ['cannon', 1, 6]],
    enemy: [['brute', 8, 3], ['brute', 7, 5], ['raider', 9, 2], ['raider', 8, 6], ['slinger', 9, 0], ['slinger', 9, 7], ['shaman', 8, 4], ['warden', 9, 4]],
  },
  {
    id: 'benteng', name: '3 · BENTENG TERAKHIR', diff: 'SULIT ★★★',
    blurb: 'Dua celah sempit, bos Penjaga menanti.',
    rows: [
      '..F.W..F..',
      '.H..W.....',
      '....W.LF..',
      '..F....W..',
      '..F....W..',
      '....W.LF..',
      '.H..W.....',
      '..F.W..F..',
    ],
    player: [['shield', 2, 3], ['spear', 2, 4], ['pyro', 1, 2], ['archer', 0, 1], ['medic', 0, 6], ['cannon', 1, 5]],
    enemy: [['brute', 7, 2], ['brute', 7, 5], ['raider', 8, 3], ['raider', 8, 4], ['slinger', 9, 1], ['slinger', 9, 6], ['shaman', 8, 2], ['warden', 9, 4]],
  },
];
export const terrainAt = (map, x, y) => map.rows[y][x];
