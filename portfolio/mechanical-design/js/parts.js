import cfg from './config.js';
const $ = s => document.querySelector(s);

export function initParts() {
  const list = cfg.parts, n = list.length; if (!n) return;
  let i = 0;
  const imgs = list.map(p => { const m = new Image(); m.loading = 'lazy'; m.src = p.image; m.alt = p.name; $('#stack').append(m); return m; });
  const show = () => {
    imgs.forEach((m, k) => {
      const d = (k - i + n) % n, seen = d < 3;
      m.style.transform = `translateX(${seen ? [0, 44, 74][d] : -20}%) scale(${seen ? [1, .74, .56][d] : .9})`;
      m.style.opacity = seen ? [1, .8, .55][d] : 0;
      m.style.filter = d ? 'brightness(.4) blur(2px)' : 'none'; m.style.zIndex = n - d;
    });
    const p = list[i], info = $('#info'), dl = info.querySelector('dl');
    info.querySelector('h2').textContent = p.name; info.querySelector('p').textContent = p.description || '';
    dl.replaceChildren(...Object.entries(p.specs || {}).flatMap(([k, v]) => [['dt', k], ['dd', v]].map(([t, c]) => Object.assign(document.createElement(t), { textContent: c }))));
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  };
  const go = d => { i = (i + d + n) % n; show(); };
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
  $('#parts').onkeydown = e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
  let start; $('#stack').onpointerdown = e => start = e.clientX;
  $('#stack').onpointerup = e => { if (Math.abs(e.clientX - start) > 40) go(e.clientX < start ? 1 : -1); };
  $('#stack').style.touchAction = 'pan-y';
  show();
}