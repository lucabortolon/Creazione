// Foto: una foto grande con le frecce ai lati e sotto le dieci miniature.
// Cliccando la foto grande si apre l'ingrandimento, con zoom.
//
// Per usare foto vere: metti i file nella cartella /foto e compila PHOTOS qui sotto,
// una lista per ogni sezione (5 per Identità, 10 per Studio tecnico, 15 per Impresa, 10 per Amministrazione). Esempio:
//   PHOTOS['Identità'] = ['foto/identita-1.jpg', 'foto/identita-2.jpg'];
// Le foto mancanti restano come riquadri vuoti numerati.
const PHOTOS = {};
// Quante foto per ogni sezione (le altre hanno 10)
const COUNTS = { 'Identità': 5, 'Studio tecnico': 10, 'Impresa di costruzione': 15 };
const countOf = (name) => COUNTS[name] || 10;

function photoNode(name, files, i, tag) {
  const el = document.createElement(tag);
  if (tag === 'button') el.type = 'button';
  el.className = 'ph';
  if (files[i]) {
    const img = document.createElement('img');
    img.src = files[i];
    img.alt = name + ', foto ' + (i + 1);
    img.loading = 'lazy';
    el.append(img);
  } else {
    el.textContent = 'Foto ' + (i + 1);
  }
  return el;
}

/* ---------- ingrandimento con zoom ---------- */
const lb = document.getElementById('lightbox');
const view = lb.querySelector('.lb-view');
const holder = lb.querySelector('.lb-holder');
const Z = { scale: 1, tx: 0, ty: 0 };
const ZMIN = 1;
const ZMAX = 5;
const lbState = { name: '', files: [], i: 0, n: 10 };

function clampPan() {
  const el = holder.firstElementChild;
  if (!el) return;
  const mx = Math.max(0, (el.offsetWidth * Z.scale - view.clientWidth) / 2);
  const my = Math.max(0, (el.offsetHeight * Z.scale - view.clientHeight) / 2);
  Z.tx = Math.min(mx, Math.max(-mx, Z.tx));
  Z.ty = Math.min(my, Math.max(-my, Z.ty));
}
function applyZoom() {
  clampPan();
  holder.style.transform = 'translate(' + Z.tx + 'px,' + Z.ty + 'px) scale(' + Z.scale + ')';
  lb.querySelector('.lb-zoom').textContent = Math.round(Z.scale * 100) + '%';
  lb.querySelector('.lb-out').disabled = Z.scale <= ZMIN;
  lb.querySelector('.lb-in').disabled = Z.scale >= ZMAX;
  view.classList.toggle('zoomed', Z.scale > 1);
}
// zoom attorno a un punto dello schermo, cosi' la parte sotto il dito o il mouse resta ferma
function zoomAt(clientX, clientY, newScale) {
  const r = view.getBoundingClientRect();
  const px = clientX - r.left - r.width / 2;
  const py = clientY - r.top - r.height / 2;
  const s2 = Math.min(ZMAX, Math.max(ZMIN, newScale));
  const k = s2 / Z.scale;
  Z.tx = px - (px - Z.tx) * k;
  Z.ty = py - (py - Z.ty) * k;
  Z.scale = s2;
  applyZoom();
}
function zoomCenter(factor) {
  const r = view.getBoundingClientRect();
  zoomAt(r.left + r.width / 2, r.top + r.height / 2, Z.scale * factor);
}
function zoomReset() { Z.scale = 1; Z.tx = 0; Z.ty = 0; applyZoom(); }

function lbRender() {
  const f = lbState.files[lbState.i];
  let node;
  if (f) {
    node = document.createElement('img');
    node.src = f;
    node.alt = lbState.name + ', foto ' + (lbState.i + 1);
    node.draggable = false;
  } else {
    node = document.createElement('div');
    node.textContent = 'Foto ' + (lbState.i + 1);
  }
  node.className = 'lb-photo';
  holder.replaceChildren(node);
  lb.querySelector('.lb-count').textContent = lbState.name + ', foto ' + (lbState.i + 1) + ' di ' + lbState.n;
  zoomReset();
}
function lbOpen(name, files, i) {
  if (!lb.showModal) return;
  Object.assign(lbState, { name, files, i, n: countOf(name) });
  lbRender();
  lb.showModal();
  applyZoom();
}
function lbStep(d) { lbState.i = (lbState.i + d + lbState.n) % lbState.n; lbRender(); }

lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
lb.querySelector('.lb-prev').addEventListener('click', () => lbStep(-1));
lb.querySelector('.lb-next').addEventListener('click', () => lbStep(1));
lb.querySelector('.lb-in').addEventListener('click', () => zoomCenter(1.5));
lb.querySelector('.lb-out').addEventListener('click', () => zoomCenter(1 / 1.5));
lb.querySelector('.lb-zoom').addEventListener('click', zoomReset);
lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
window.addEventListener('resize', () => { if (lb.open) applyZoom(); });

lb.addEventListener('keydown', (e) => {
  if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomCenter(1.5); }
  else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomCenter(1 / 1.5); }
  else if (e.key === '0') { e.preventDefault(); zoomReset(); }
  else if (e.key.startsWith('Arrow')) {
    if (Z.scale > 1 && document.activeElement === lb.querySelector('.lb-view')) {
      e.preventDefault();
      const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
      Z.tx += d[0]; Z.ty += d[1]; applyZoom();
    } else if (e.key === 'ArrowLeft') lbStep(-1);
    else if (e.key === 'ArrowRight') lbStep(1);
  }
});

// rotella del mouse: zoom
view.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoomAt(e.clientX, e.clientY, Z.scale * Math.exp(-e.deltaY * 0.0025));
}, { passive: false });

// doppio clic o doppio tocco: zoom avanti o ritorno a 100%
view.addEventListener('dblclick', (e) => {
  if (Z.scale > 1) zoomReset(); else zoomAt(e.clientX, e.clientY, 2.5);
});

// trascinamento per spostarsi, pellizco con due dita
const pts = new Map();
let pinch = null;
view.addEventListener('pointerdown', (e) => {
  try { view.setPointerCapture(e.pointerId); } catch (err) { /* puntatore non catturabile: si prosegue */ }
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2) {
    const [a, b] = [...pts.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: Z.scale };
  }
});
view.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x;
  const dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  if (pts.size === 2 && pinch) {
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.s * d / pinch.d);
  } else if (pts.size === 1 && Z.scale > 1) {
    Z.tx += dx;
    Z.ty += dy;
    applyZoom();
  }
});
const endPointer = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
view.addEventListener('pointerup', endPointer);
view.addEventListener('pointercancel', endPointer);

/* ---------- galleria ---------- */
function buildGallery(box) {
  const name = box.dataset.prefix;
  const files = PHOTOS[name] || [];
  const n = countOf(name);
  let cur = 0;

  const stage = document.createElement('div');
  stage.className = 'stage';
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';
  thumbs.dataset.n = String(n);
  thumbs.style.setProperty('--n', n);

  const show = (i) => {
    cur = (i + n) % n;
    const big = photoNode(name, files, cur, 'button');
    big.classList.add('big');
    big.setAttribute('aria-label', name + ': ingrandisci la foto ' + (cur + 1));
    big.addEventListener('click', () => lbOpen(name, files, cur));
    stage.replaceChildren(big);
    [['Foto precedente', -1, '‹', 'prev'], ['Foto successiva', 1, '›', 'next']].forEach(([label, d, ch, cls]) => {
      const n = document.createElement('button');
      n.type = 'button';
      n.className = 'car-btn stage-btn ' + cls;
      n.setAttribute('aria-label', label);
      n.textContent = ch;
      n.addEventListener('click', () => show(cur + d));
      stage.append(n);
    });
    thumbs.querySelectorAll('.thumb').forEach((t, k) => t.setAttribute('aria-current', String(k === cur)));
  };

  for (let i = 0; i < n; i++) {
    const t = photoNode(name, files, i, 'button');
    t.classList.add('thumb');
    t.setAttribute('aria-label', name + ': mostra la foto ' + (i + 1));
    if (files[i]) {
      t.replaceChildren(Object.assign(document.createElement('img'), { src: files[i], alt: '' }));
    } else {
      t.textContent = String(i + 1);
    }
    t.addEventListener('click', () => show(i));
    thumbs.append(t);
  }

  box.replaceChildren(stage, thumbs);
  show(0);
}
document.querySelectorAll('.photos').forEach(buildGallery);

// Tendine: titoli, tacche a V e voci con descrizione aprono lo stesso pannello (stato condiviso).
// Gruppi: le tendine grandi delle foto si chiudono tra loro; le voci di ogni sezione (Studio tecnico, Impresa)
// si chiudono tra loro. I due gruppi non si influenzano.
const groupOf = (btn) => {
  const id = btn.getAttribute('aria-controls');
  if (id.startsWith('foto-')) return 'foto';
  const sec = btn.closest('section');
  return sec ? sec.id + '-voci' : null;
};
const controllersOf = (id) => document.querySelectorAll('[aria-controls="' + id + '"]');
const setOpen = (id, open) => {
  const panel = document.getElementById(id);
  if (!panel) return;
  panel.classList.toggle('open', open);
  controllersOf(id).forEach((b) => b.setAttribute('aria-expanded', String(open)));
};
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[aria-controls]').forEach((btn) => {
  const id = btn.getAttribute('aria-controls');
  if (!document.getElementById(id)) return;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    if (open) { setOpen(id, false); return; }
    const group = groupOf(btn);
    let closedOther = false;
    document.querySelectorAll('[aria-controls]').forEach((o) => {
      const oid = o.getAttribute('aria-controls');
      if (oid !== id && groupOf(o) === group && o.getAttribute('aria-expanded') === 'true') { setOpen(oid, false); closedOther = true; }
    });
    setOpen(id, true);
    // Se una tendina sopra si e' chiusa, la pagina si e' spostata: riporta in vista la sezione aperta.
    if (closedOther && group === 'foto') {
      const sec = btn.closest('section');
      setTimeout(() => {
        const r = sec.getBoundingClientRect();
        if (r.top < 0 || r.top > innerHeight * 0.5) sec.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' });
      }, 400);
    }
  });
});
