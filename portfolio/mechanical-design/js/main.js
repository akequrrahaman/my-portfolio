import { initViewer } from './viewer.js';
import { initParts } from './parts.js';
import { initAssembly } from './assembly.js';
initParts();
// build each 3D scene only when its section is near
for (const [id, init] of [['viewer', initViewer], ['assembly', initAssembly]]) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); init(); } }, { rootMargin: '300px' });
  io.observe(document.getElementById(id));
}
