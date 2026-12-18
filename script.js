// Foto: una foto grande con le frecce ai lati e sotto le dieci miniature.
//
// Per usare foto vere: metti i file nella cartella /foto e compila PHOTOS qui sotto,
// una lista per ogni sezione, fino a 10 file. Esempio:
//   PHOTOS['Identità'] = ['foto/identita-1.jpg', 'foto/identita-2.jpg'];
// Le foto mancanti restano come riquadri vuoti numerati.
const PHOTOS = {};
const COUNT = 10;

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

function buildGallery(box) {
  const name = box.dataset.prefix;
  const files = PHOTOS[name] || [];
  let cur = 0;

  const stage = document.createElement('div');
  stage.className = 'stage';
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';

  const show = (i) => {
    cur = (i + COUNT) % COUNT;
    stage.replaceChildren(photoNode(name, files, cur, 'div'));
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

  for (let i = 0; i < COUNT; i++) {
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
document.querySelectorAll('[aria-controls]').forEach((btn) => {
  const panel = document.getElementById(btn.getAttribute('aria-controls'));
  if (!panel) return;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    panel.classList.toggle('open', !open);
    document.querySelectorAll('[aria-controls="' + panel.id + '"]').forEach((b) => {
      b.setAttribute('aria-expanded', String(!open));
    });
  });
});
