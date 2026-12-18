// Foto: una foto grande con le frecce ai lati e sotto le dieci miniature.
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
    const big = photoNode(name, files, cur, 'div');
    big.classList.add('big');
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
