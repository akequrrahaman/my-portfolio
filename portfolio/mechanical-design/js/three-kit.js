import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/'));

export function stage(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.append(renderer.domElement);
  const studio = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .01, 500);
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 2), sun);
  scene.environment = studio; // soft light from all sides
  camera.position.set(5, 4, 7);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = el; if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect); camera.updateProjectionMatrix();
  }).observe(el);
  const s = { el, scene, camera, renderer, controls, tick: () => {} }, clock = new THREE.Clock();
  // render only while on screen
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? () => {
    s.tick(Math.min(clock.getDelta(), .1)); controls.update(); renderer.render(scene, camera);
  } : null)).observe(el);
  return s;
}

// Scale to a common size and centre
export function normalise(obj, size = 5) {
  const box = new THREE.Box3().setFromObject(obj), d = box.getSize(new THREE.Vector3());
  const k = size / (Math.max(d.x, d.y, d.z) || 1);
  const wrap = new THREE.Group(); wrap.add(obj); wrap.scale.setScalar(k);
  wrap.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-k);
  return wrap;
}

export async function load(url, fallback, el) {
  const note = document.createElement('div'); note.className = 'msg'; el.append(note);
  if (!url) { note.textContent = 'Placeholder model'; return { scene: fallback(), animations: [], placeholder: true }; }
  note.textContent = 'Loading model…';
  try {
    const g = await loader.loadAsync(url, e => { if (e.total) note.textContent = `Loading ${Math.round(e.loaded / e.total * 100)}%`; });
    // CAD exports are often fully metallic, which looks black
    g.scene.traverse(m => { for (const x of [m.material].flat()) if (x?.isMeshStandardMaterial) x.metalness = Math.min(x.metalness, .3); });
    note.remove(); return g;
  } catch (err) {
    console.error(err); note.textContent = `Could not load ${url}. Showing a placeholder.`;
    return { scene: fallback(), animations: [], placeholder: true };
  }
}

const mat = c => new THREE.MeshStandardMaterial({ color: c, metalness: .4, roughness: .45 });
const cyl = (r1, r2, h, c, seg = 32) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(c));
const box = (x, y, z, c) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat(c));

export function shape(type) {
  const g = new THREE.Group(); g.name = type;
  if (type === 'shaft') { const m = cyl(.12, .12, 3, 0x55565f); m.rotation.z = Math.PI / 2; g.add(m); }
  if (type === 'hub') { g.add(box(1.2, .35, .8, 0xaeb2c4), cyl(.2, .2, .65, 0x9296aa)); }
  if (type === 'gear') {
    g.add(cyl(.6, .6, .25, 0x777a88));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, t = box(.18, .25, .14, 0x777a88); t.position.set(Math.cos(a) * .66, 0, Math.sin(a) * .66); t.rotation.y = -a; g.add(t); }
  }
  if (type === 'pin') { const h = cyl(.2, .2, .14, 0x9296aa); h.position.y = .4; g.add(cyl(.09, .09, .8, 0x9296aa), h); }
  return g;
}

export function rotor() {
  const root = new THREE.Group(), rot = new THREE.Group(); rot.name = 'Rotor'; root.add(rot);
  const add = (name, obj, x, y, z, ex) => { obj.name = name; obj.position.set(x, y, z); obj.userData.explode = ex; rot.add(obj); return obj; };
  for (const s of [-1, 1]) {
    add(s < 0 ? 'Left_blade_rod' : 'Right_blade_rod', shape('shaft'), s * 1.9, 0, 0, [s, 0, 0]);
    const tip = add(s < 0 ? 'Left_tip' : 'Right_tip', cyl(.12, .28, 1, 0x55565f), s * 3.9, 0, 0, [s * 1.8, 0, 0]); tip.rotation.z = s * Math.PI / 2;
    add(s < 0 ? 'Front_pin' : 'Rear_pin', shape('pin'), 0, 0, s * .55, [0, 0, s * 1.5]).rotation.x = s * Math.PI / 2;
  }
  add('Rotor_hub', shape('hub'), 0, .2, 0, [0, 1.6, 0]);
  return root;
}
export const spinClip = () => new THREE.AnimationClip('Spin', 4, [new THREE.NumberKeyframeTrack('Rotor.rotation[y]', [0, 4], [0, Math.PI * 2])]);