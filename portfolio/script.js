// ===== LIGHT / DARK MODE =====
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");

function setTheme(theme) {
  root.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${nextTheme} mode`;
  themeBtn.setAttribute("aria-label", label);
  themeBtn.setAttribute("title", label);
  try { localStorage.setItem("theme", theme); } catch (e) {}
}

setTheme(root.dataset.theme || "light");
themeBtn.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

// ===== TABS WITHOUT A PAGE YET =====
// Once a tab has a real page in href, this no longer affects it
document.querySelectorAll('nav a[href="#"]').forEach(tab => {
  tab.addEventListener("click", event => {
    event.preventDefault();
    document.getElementById("message").textContent = tab.textContent + " page is coming soon.";
  });
});


// ===== MESHING GEARS BACKGROUND =====
(() => {
  const SPEED = 0.15;     // normal turning speed
  const STRENGTH = 0.28;  // line visibility, 0 to 1
  const TOOTH = 12;       // tooth size

  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  document.body.prepend(c);
  const x = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let turn = 0, boost = 0, last = 0;

  addEventListener("pointermove", () => boost = 1);

  function gear(g) {
    const r = TOOTH * g.n / 2, step = Math.PI * 2 / g.n;
    x.save();
    x.translate(g.x, g.y);
    x.rotate(g.a);
    x.beginPath();
    for (let i = 0; i < g.n; i++) {
      // each tooth: [position within the step, radius]
      [[-.3, r - TOOTH], [-.15, r + TOOTH * .8], [.15, r + TOOTH * .8], [.3, r - TOOTH]]
        .forEach(([p, d]) => x.lineTo(d * Math.cos((i + p) * step), d * Math.sin((i + p) * step)));
    }
    x.closePath();
    x.stroke();
    for (const d of [r * .65, r * .18]) { x.beginPath(); x.arc(0, 0, d, 0, 7); x.stroke(); }
    for (let i = 0; i < 6; i++) {   // spokes
      x.rotate(Math.PI / 3);
      x.beginPath(); x.moveTo(r * .18, 0); x.lineTo(r * .65, 0); x.stroke();
    }
    x.setLineDash([4, 6]);          // pitch circle, as in a drawing
    x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
    x.restore();
  }

  // a gear that meshes with the previous one, placed in direction "dir"
  function mesh(p, n, dir) {
    const d = TOOTH * (p.n + n) / 2;
    return { n, x: p.x + d * Math.cos(dir), y: p.y + d * Math.sin(dir),
             a: dir + Math.PI + Math.PI / n - (p.a - dir) * p.n / n };
  }

  function draw(time) {
    const dt = Math.min((time - last) / 1000 || 0, .05);
    last = time;
    turn += dt * (SPEED + boost * .5);
    boost *= .96;

    const w = innerWidth, h = innerHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.clearRect(0, 0, w, h);
    x.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent");
    x.globalAlpha = STRENGTH;
    x.lineWidth = 1.2;

    const a = { n: 36, x: 0, y: h, a: turn };          // bottom left
    const b = mesh(a, 18, -0.5);
    const d = { n: 30, x: w, y: 0, a: -turn };         // top right
    const e = mesh(d, 14, 2.4);
    [a, b, mesh(b, 12, 0.5), d, e].forEach(gear);

    if (!still) requestAnimationFrame(draw);
  }
  draw(0);
  if (still) addEventListener("resize", () => draw(0));
})();