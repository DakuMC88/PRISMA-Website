const $ = id => document.getElementById(id);
const links = window.PRISMA_LINKS || {};

document.querySelectorAll('[data-link]').forEach(a => {
  if (links[a.dataset.link]) a.href = links[a.dataset.link];
});
$('year').textContent = new Date().getFullYear();

// Mobile navigation
const menu = $('menu'), menuBtn = $('menuBtn');
const setMenu = open => {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
};
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Opens Google in a new tab; a blank query is ignored
$('searchForm').addEventListener('submit', e => { if (!$('q').value.trim()) e.preventDefault(); });

// Glass demo
const pane = $('pane');
const paint = () => {
  const blur = $('blur').value, alpha = $('alpha').value;
  pane.style.backdropFilter = pane.style.webkitBackdropFilter = `blur(${blur}px)`;
  pane.style.background = `rgba(255,255,255,${alpha / 100})`;
  $('blurOut').textContent = `${blur} px`;
  $('alphaOut').textContent = `${alpha}%`;
};
$('blur').oninput = $('alpha').oninput = paint;

const press = (buttons, chosen) =>
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));

const swatches = document.querySelectorAll('[data-color]');
swatches.forEach(b => b.onclick = () => {
  document.querySelector('#glass').style.setProperty('--accent', b.dataset.color);
  press(swatches, b);
});

// Gallery
const shots = document.querySelectorAll('[data-img]');
shots.forEach(b => b.onclick = () => {
  $('viewImg').src = `assets/${b.dataset.img}.webp`;
  $('viewImg').alt = `${b.textContent} screenshot`;
  press(shots, b);
});
$('viewer').onclick = () => {
  $('bigImg').src = $('viewImg').src;
  $('bigImg').alt = $('viewImg').alt;
  $('lightbox').showModal();
};

// Copy chrome://extensions (browsers do not allow linking to it)
$('copyBtn').onclick = async e => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText('chrome://extensions');
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Type chrome://extensions';
  }
};

// Feedback form opens a prefilled GitHub issue
$('feedback').addEventListener('submit', e => {
  e.preventDefault();
  const params = new URLSearchParams({
    title: `[${$('kind').value}] ${$('title').value.trim()}`,
    body: $('msg').value.trim()
  });
  const url = `${links.issues}/new?${params}`;
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.click();
  const retry = a.cloneNode();
  retry.textContent = 'Open the draft issue';
  $('status').replaceChildren('Finish and submit it on GitHub. ', retry);
});

// Aurora background, the same idea as the extension's default wallpaper
const canvas = $('sky'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random() + 0.3]);
let last = 0;
function draw(t) {
  // Half resolution keeps it cheap
  const w = canvas.width = Math.ceil(innerWidth / 2), h = canvas.height = Math.ceil(innerHeight / 2);
  ctx.fillStyle = '#06061a';
  ctx.fillRect(0, 0, w, h);
  ['#6d28d9', '#1d4ed8', '#4338ca'].forEach((color, i) => {
    const s = t / 11000 + i * 2.2;
    const x = w * (0.5 + 0.42 * Math.sin(s)), y = h * (0.4 + 0.35 * Math.cos(s * 0.8));
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.45);
    g.addColorStop(0, color + '66');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  stars.forEach(([x, y, r]) => ctx.fillRect(x * w, y * h, r, r));
}
function loop(t) {
  if (t - last > 50) { draw(t); last = t; }
  requestAnimationFrame(loop);
}
draw(0);
if (still) addEventListener('resize', () => draw(0));
else requestAnimationFrame(loop);
