import { stage, load, normalise, rotor } from './three-kit.js';
import cfg from './config.js';
const $ = s => document.querySelector(s);

export async function initViewer() {
  const box = $('#compare'), img = $('#drawing'), pane = $('#v2d'), handle = $('#handle');
  let split = 50, z = 1, x = 0, y = 0;
  const setSplit = v => { split = Math.max(0, Math.min(100, v)); box.style.setProperty('--s', split + '%'); };
  document.querySelectorAll('[data-split]').forEach(b => b.onclick = () => setSplit(+b.dataset.split));
  handle.onpointerdown = e => { handle.setPointerCapture(e.pointerId); box.classList.add('drag'); };
  handle.onpointermove = e => { if (handle.hasPointerCapture(e.pointerId)) { const r = box.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width * 100); } };
  handle.onlostpointercapture = () => box.classList.remove('drag');
  handle.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) setSplit(split + d); };

  const draw = () => img.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  pane.addEventListener('wheel', e => { e.preventDefault(); z = Math.max(1, Math.min(8, z * (e.deltaY < 0 ? 1.15 : .87))); if (z === 1) x = y = 0; draw(); }, { passive: false });
  const pts = new Map();
  img.onpointerdown = e => { img.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); };
  img.onpointermove = e => {
    const old = pts.get(e.pointerId); if (!old) return;
    const other = [...pts.values()].find(p => p.pointerId !== e.pointerId);
    if (other) { const d = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY); z = Math.max(1, Math.min(8, z * d(e) / (d(old) || 1))); }
    else { x += e.clientX - old.clientX; y += e.clientY - old.clientY; }
    pts.set(e.pointerId, e); draw();
  };
  img.onpointerup = img.onpointercancel = e => pts.delete(e.pointerId);
  img.ondblclick = () => { z = 1; x = y = 0; draw(); };
  Object.entries(cfg.viewer.drawings).forEach(([name, src], i) => {
    const b = document.createElement('button'); b.textContent = name;
    b.onclick = () => { img.src = src; z = 1; x = y = 0; draw(); $('#views .on')?.classList.remove('on'); b.classList.add('on'); };
    $('#views').append(b); if (!i) b.click();
  });
  const s = stage($('#v3d'));
  const g = await load(cfg.viewer.model, rotor, s.el);
  s.scene.add(normalise(g.scene));
}
