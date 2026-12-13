# 🔥 BENTENG EMBER — 6 vs 8 on the Ash Grid

[![make.fun competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bergtvrs/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bergtvrs/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

**Turn-based tactics di grid 10×8**: 6 unitmu melawan 8 musuh AI di benteng abu yang membara.
Kompetisi: https://make.fun/c/best-turn-based-tactics-game-20261213-1600
Repo: https://github.com/bergtvrs/best-turn-based-tactics-game-20261213-1600

![Battle](screenshots/1-battle.jpg)

## Cara main

1. **Klik unit biru** — overlay **BIRU = tile gerak**, overlay **MERAH = jangkauan serang** (keduanya terlihat sekaligus).
2. Klik tile biru untuk bergerak, lalu klik musuh **berlingkar merah** untuk menyerang (pratinjau damage tampil di atas target).
3. **Space / tombol AKHIRI GILIRAN** — 8 musuh bergerak satu per satu dengan animasi.
4. Menang bila **8 musuh tumbang**; kalah bila **6 unitmu tumbang**. Layar akhir: ronde, unit selamat, total damage, rating ★.

Keyboard: `Tab` unit berikut · `Space` akhiri giliran · `Esc` batal · `P` jeda · `R` ulangi · `1-3` pilih peta.

## 6 kelas pasukanmu vs 8 musuh

| Unit | HP | Gerak | Jangkauan | Keahlian |
|---|---|---|---|---|
| ♞ TOMBAK | 38 | 4 | 1 | Garis depan, counter keras |
| ➶ PANAH | 26 | 4 | 2-3 | Tembak jauh tanpa kena counter |
| ✚ TABIB | 28 | 4 | 1-2 | Pulihkan +16 HP sekutu |
| ✹ MERIAM | 30 | 3 | 2-4 | Ledakan **AoE radius 1** |
| ⛨ PERISAI | 50 | 3 | 1 | Tembok hidup, DEF 6 |
| ♨ PENYIHIR API | 25 | 4 | 1-2 | Api AoE, rapuh tapi mematikan |

Musuh: ♟ Raksasa · ⚔ Penyerbu (gerak 5, memburu yang lemah) · ◎ Pelontar · ♛ Dukun Api (AoE) · ♚ Penjaga (bos DEF 4).
AI musuh memilih target yang bisa dibunuh / HP terendah, tabib AI menyembuhkan sekutu terluka.

## Terrain yang menentukan

- ♣ **Hutan cover −3** damage masuk (biaya gerak 2)
- ≈ **Sungai** memblokir — rebut **═ jembatan**
- ▦ **Dinding benteng** memblokir gerak & serangan
- ♨ **Lava ember −4 HP** bila berhenti di atasnya
- ▲ **Bukit cover −2, +2 ATK** dari ketinggian

Rumus tercetak di panel: `DMG = ATK − DEF target − cover + bukit ±2`, counterattack = setengah damage.

## 3 peta campaign

1. **GERBANG ABU** ★ — sungai + jembatan, tahan di hutan
2. **HUTAN EMBER** ★★ — hutan cover di mana-mana, lava memotong jalan
3. **BENTENG TERAKHIR** ★★★ — dinding + lava, dua celah sempit, bos Penjaga

Strip **URUTAN GILIRAN** di atas menampilkan ikon + HP ke-14 unit; yang aktif disorot emas,
yang tumbang ditandai ✕. Counter **RONDE / MUSUH x/8 / PASUKANMU x/6** selalu terlihat besar.

## Teknis

- Canvas 2D tulis sendiri, ES modules (`game/src/`): `config`, `random`, `maps`, `units`,
  `grid` (BFS biaya terrain), `combat`, `ai`, `render`, `input`, `shots`, `main`.
- Offline penuh, tanpa network, tanpa aset luar — semua digambar kode.
- Deterministik per seed (`?seed=`); adegan screenshot `?shot=battle|range|strike|victory&seed=1`.
- `window.__autopilot(map, seed)` menjalankan AI lawan AI sampai menang/kalah untuk uji.
- Jalankan lokal: buka `game/index.html` di browser, atau `node serve.ts` lalu http://localhost:8080
