// Input BENTENG EMBER: mouse utama, keyboard pendukung.
// Klik tile / tombol diteruskan ke main; Tab unit berikut, Space akhiri
// giliran, Esc batal/peta, P jeda, R ulangi, 1-3 pilih peta campaign.
import { GX, GY, TILE, COLS, ROWS } from './config.js';
import { BUTTONS } from './render.js';

export function attachInput(canvas, handlers) {
  const pos = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height),
    };
  };
  canvas.addEventListener('click', (ev) => {
    const p = pos(ev);
    for (const b of BUTTONS) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handlers.button(b.id); return;
      }
    }
    const tx = Math.floor((p.x - GX) / TILE), ty = Math.floor((p.y - GY) / TILE);
    if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS) handlers.tile(tx, ty);
    else handlers.point(p.x, p.y);
  });
  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    const tx = Math.floor((p.x - GX) / TILE), ty = Math.floor((p.y - GY) / TILE);
    handlers.hover(tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS ? { x: tx, y: ty } : null);
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'tab') { ev.preventDefault(); handlers.nextUnit(); }
    else if (k === ' ') { ev.preventDefault(); handlers.button('end'); }
    else if (k === 'escape') handlers.escape();
    else if (k === 'p') handlers.pause();
    else if (k === 'r') handlers.restart();
    else if (k >= '1' && k <= '3') handlers.button('map' + (Number(k) - 1));
  });
}
