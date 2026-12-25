// Edit this list to add or change websites. Screenshot (optional): shots/<image>
const sites = [
  { name: 'Archimart BD', url: 'https://archimartbd.com/', type: 'Shopping', image: 'archimart.jpg', text: 'Marketplace for construction materials, home appliances and furniture, with categories and a cart.' },
  { name: 'Architecture In Documents', url: 'https://archdocu.com/', type: 'Photography', image: 'archdocu.jpg', text: 'Architectural photography and film, with a project gallery, team and appointment requests.' },
  { name: 'Openhouse Architects & Engineers', url: 'https://openhousearchitectsbd.com/', type: 'Architecture', image: 'openhouse-architects.jpg', text: 'Studio website with a video opening and architecture and interior projects.' },
  { name: 'Shubhro Sinha', url: 'https://shubhrosinha.com/', type: 'Photography', image: 'shubhro.jpg', text: 'Documentary photographer’s site with galleries, blog, films and photo books.' },
  { name: 'Infinity Engineering', url: 'https://infinityengineeringbd.com/', type: 'Architecture', image: 'infinity.jpg', text: 'Real estate and engineering company site presenting services and projects.' },
  { name: 'Openhouse Development', url: 'https://openhousegroupbd.com/index', type: 'Architecture', image: 'openhouse-group.jpg', text: 'Construction company site with project listings, services and booking.' }
];
const main = document.getElementById('sheets');
const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add('in')));
const cards = sites.map((s, i) => {
  const a = document.createElement('a');
  a.className = 'sheet'; a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = `<div class="view"><b>${s.name.split(' ').map(w => w[0]).join('').slice(0, 3)}</b><img src="shots/${s.image}" alt="" loading="lazy"></div>
    <h2>${s.name}</h2><p>${s.text}</p>
    <div class="block"><span>W-0${i + 1}</span><span>${s.type}</span><span>Visit site ↗</span></div>`;
  a.querySelector('img').onerror = e => e.target.remove();
  main.append(a); io.observe(a); return a;
});
['All', ...new Set(sites.map(s => s.type))].forEach((type, i) => {
  const b = document.createElement('button');
  b.textContent = type; b.setAttribute('aria-pressed', !i);
  b.onclick = () => {
    document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-pressed', x === b));
    cards.forEach((c, k) => c.hidden = i > 0 && sites[k].type !== type);
  };
  document.getElementById('filters').append(b);
});
addEventListener('pointermove', e => { x.style.left = e.clientX + 'px'; y.style.top = e.clientY + 'px'; });
