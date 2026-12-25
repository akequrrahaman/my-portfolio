// ===== RATES: BDT per sq ft. Change these to your own figures =====
const RATES = { Basic: 2500, Standard: 3000, Premium: 4000 };
const COMMERCIAL = 1.12;      // commercial costs 12% more
const EXTRA_PER_FLOOR = 0.015; // added for each floor above 6
const LOW = 0.90, HIGH = 1.15; // cost range
const SPLIT = { "Structure": 45, "Finishing": 30, "Electrical & plumbing": 17, "Other": 8 };
const ABOUT = {
  Basic: "Basic: functional finishes and economical local materials.",
  Standard: "Standard: good quality materials and mid-range finishes.",
  Premium: "Premium: higher-grade materials, fittings and finishes."
};

const $ = id => document.getElementById(id);
const taka = n => "৳ " + Math.round(n).toLocaleString("en-IN");

function estimate() {
  const area = +$("area").value, floors = +$("floors").value;
  const rate = RATES[$("level").value]
    * ($("type").value === "Commercial" ? COMMERCIAL : 1)
    * (1 + Math.max(0, floors - 6) * EXTRA_PER_FLOOR);
  const total = area * rate;
  $("total").textContent = taka(total);
  $("rate").textContent = taka(rate) + " per sq ft";
  $("range").textContent = "Range: " + taka(total * LOW) + " to " + taka(total * HIGH);
  $("about").textContent = ABOUT[$("level").value];
  $("bars").innerHTML = Object.entries(SPLIT).map(([name, pc]) =>
    `<p>${name}: ${taka(total * pc / 100)} (${pc}%)</p><i style="--w:${pc}%"></i>`).join("");
}
$("assume").textContent = `Base rates per sq ft are Basic ${taka(RATES.Basic)}, Standard ${taka(RATES.Standard)} and Premium ${taka(RATES.Premium)}. Commercial adds ${Math.round((COMMERCIAL - 1) * 100)}%, and each floor above 6 adds ${EXTRA_PER_FLOOR * 100}%. Land, design fees, approvals, lifts and external works are not included.`;
$("form").addEventListener("submit", e => { e.preventDefault(); estimate(); });
$("form").addEventListener("input", () => { if ($("form").checkValidity()) estimate(); });
estimate();

// Tabs
document.querySelectorAll(".tabs button").forEach(btn => btn.onclick = () => {
  document.querySelectorAll(".tabs button, .panel").forEach(el => el.classList.remove("on"));
  btn.classList.add("on");
  $(btn.dataset.tab).classList.add("on");
});

// Light / dark mode
$("themeBtn").onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
};
