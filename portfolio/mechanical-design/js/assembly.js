import { THREE, stage, load, normalise, rotor, shape, spinClip } from './three-kit.js';
import cfg from './config.js';
const $ = s => document.querySelector(s), V = () => new THREE.Vector3();

export function initAssembly() {
  const s = stage($('#astage')), dom = s.renderer.domElement, ray = new THREE.Raycaster();
  const mine = new THREE.Group(), bench = new THREE.Group(), grid = new THREE.GridHelper(10, 20, 0x666666, 0x2a2a2a);
  grid.position.y = -.7; bench.add(grid); bench.visible = false; s.scene.add(mine, bench);
  let mode = 'mine', parts = [], placed = [], sel, mixer, action, info = {}, exploded = 0, target = 0, token = 0, drag;

  const tint = (o, on) => o?.traverse(m => m.isMesh && m.material.emissive?.setHex(on ? 0x8a3000 : 0));
  const select = o => {
    tint(sel, false); sel = o; tint(o, true);
    const d = info[o?.name] || {};
    $('#picked').textContent = o ? `${d.title || o.name.replaceAll('_', ' ')}${d.info ? ': ' + d.info : ''}` : '';
  };
  const ownMaterials = o => o.traverse(m => { if (m.isMesh) m.material = m.material.clone(); });

  async function open(a) {
    const t = ++token; select(null); mine.clear(); parts = []; action = null; mixer = null;
    s.el.querySelector('.msg')?.remove();
    const g = await load(a.model, rotor, s.el); if (t !== token) return;
    info = a.parts || {}; ownMaterials(g.scene);
    const wrap = normalise(g.scene, 6); mine.add(wrap); wrap.updateMatrixWorld(true);
    let root = g.scene; while (root.children.length === 1 && root.children[0].children.length) root = root.children[0];
    const centre = new THREE.Box3().setFromObject(wrap).getCenter(V());
    parts = root.children.map(o => {
      const w = o.getWorldPosition(V()), mid = new THREE.Box3().setFromObject(o).getCenter(V());
      const dir = o.userData.explode ? V().fromArray(o.userData.explode) : mid.sub(centre).multiplyScalar(.8);
      const off = o.parent.worldToLocal(w.clone().add(dir)).sub(o.parent.worldToLocal(w.clone()));
      return { o, off, home: o.position.clone() };
    });
    const clips = g.placeholder ? [spinClip()] : g.animations;
    if (clips.length) {
      mixer = new THREE.AnimationMixer(g.scene);
      const all = clips.map(c => mixer.clipAction(c));
      action = { play: () => all.forEach(x => { x.play(); x.paused = false; }), pause: () => all.forEach(x => x.paused = true), stop: () => mixer.stopAllAction() };
    }
    $('#play').disabled = $('#pause').disabled = !action;
  }
  // Explode and motion are exclusive: animation tracks would override exploded positions
  const place = () => parts.forEach(p => p.o.position.copy(p.home).addScaledVector(p.off, exploded));
  const assemble = () => { action?.stop(); target = exploded = 0; place(); $('#explode').textContent = 'Explode'; };
  $('#explode').onclick = () => { action?.stop(); target = target ? 0 : 1; $('#explode').textContent = target ? 'Collapse' : 'Explode'; };
  $('#play').onclick = () => { if (exploded || target) assemble(); action?.play(); };
  $('#pause').onclick = () => action?.pause();
  $('#reset').onclick = () => { assemble(); select(null); s.controls.reset(); };
  cfg.assemblies.forEach((a, i) => $('#pick').add(new Option(a.name, i)));
  $('#pick').onchange = e => { assemble(); open(cfg.assemblies[e.target.value]); };
  s.tick = dt => {
    mixer?.update(dt);
    if (exploded !== target) { exploded += (target - exploded) * Math.min(1, dt * 6); if (Math.abs(target - exploded) < .002) exploded = target; place(); }
  };

  // Builder
  const aim = e => { const r = dom.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), s.camera); };
  const onPlane = (e, h) => { aim(e); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h), V()); };
  async function add(def, at) {
    const g = def.model ? await load(def.model, () => shape(def.shape || 'hub'), s.el) : { scene: shape(def.shape) };
    const o = new THREE.Group(); o.add(def.model ? normalise(g.scene, def.size || 2) : g.scene);
    ownMaterials(o); o.name = def.name; o.userData.snaps = def.snaps || [];
    const n = placed.length;
    o.position.copy(at || new THREE.Vector3((n % 3 - 1) * 1.5, 0, (Math.floor(n / 3) % 3 - 1) * 1.2));
    bench.add(o); placed.push(o); select(o);
  }
  cfg.builderParts.forEach(def => {
    const b = document.createElement('button'); b.textContent = def.name; $('#tray').append(b);
    b.onpointerdown = e => b.setPointerCapture(e.pointerId);
    b.onpointerup = e => {
      const over = document.elementFromPoint(e.clientX, e.clientY);
      if (over === dom) add(def, onPlane(e, 0)); else if (b.contains(over)) add(def);
    };
    b.onkeydown = e => { if (e.key === 'Enter') add(def); };
  });
  function snap(o) {
    if (!$('#snap').checked) return;
    let best = .6, move; o.updateMatrixWorld(true);
    for (const a of o.userData.snaps) {
      const p = o.localToWorld(V().fromArray(a));
      for (const q of placed) if (q !== o) for (const b of q.userData.snaps) {
        q.updateMatrixWorld(true);
        const t = q.localToWorld(V().fromArray(b)), d = p.distanceTo(t);
        if (d < best) { best = d; move = t.sub(p); }
      }
    }
    if (move) { o.position.add(move); $('#picked').textContent = `${o.name} snapped into place`; }
  }
  const hit = (e, list) => { aim(e); const h = ray.intersectObjects(list, true)[0]?.object; let o = h; while (o && !list.includes(o)) o = o.parent; return o; };
  let down;
  dom.addEventListener('pointerdown', e => {
    down = [e.clientX, e.clientY];
    if (mode !== 'build' || e.button) return;
    const o = hit(e, placed); if (!o) return;
    const from = onPlane(e, o.position.y); if (!from) return;
    select(o); s.controls.enabled = false; dom.setPointerCapture(e.pointerId);
    drag = { o, gap: o.position.clone().sub(from) };
  }, true);
  dom.addEventListener('pointermove', e => { if (!drag) return; const p = onPlane(e, drag.o.position.y); if (p) drag.o.position.copy(p.add(drag.gap)); });
  const release = e => {
    const click = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5;
    if (drag) { if (!click) snap(drag.o); drag = null; s.controls.enabled = true; }
    else if (click) select(hit(e, mode === 'mine' ? parts.map(p => p.o) : placed));
    down = null;
  };
  dom.addEventListener('pointerup', release); dom.addEventListener('pointercancel', release);
  document.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => sel && mode === 'build' && sel.rotateOnWorldAxis(new THREE.Vector3(+(b.dataset.rot === 'x'), +(b.dataset.rot === 'y'), +(b.dataset.rot === 'z')), Math.PI / 12));
  document.querySelectorAll('[data-lift]').forEach(b => b.onclick = () => { if (sel) sel.position.y += +b.dataset.lift; });
  $('#remove').onclick = () => { if (!sel) return; bench.remove(sel); placed = placed.filter(o => o !== sel); select(null); };
  $('#clear').onclick = () => { placed.forEach(o => bench.remove(o)); placed = []; select(null); s.controls.reset(); };

  document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
    mode = t.dataset.mode; assemble(); select(null);
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === t));
    const b = mode === 'build';
    mine.visible = !b; bench.visible = b; $('#mine').hidden = b; $('#build').hidden = !b; $('#tray').hidden = !b;
    $('#assembly').classList.toggle('building', b);
    const note = s.el.querySelector('.msg'); if (note) note.hidden = b;
    s.el.animate([{ opacity: 0 }, { opacity: 1 }], 500);
  });
  s.controls.saveState();
  if (cfg.assemblies[0]) open(cfg.assemblies[0]);
}