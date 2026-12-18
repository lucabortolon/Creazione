// Tendine: titoli (10 foto) e voci con asterisco (breve descrizione).
// Per usare foto vere: metti i file in /foto e compila PHOTOS qui sotto, ad esempio
// PHOTOS['Identità'] = ['foto/identita-1.jpg', ...] (fino a 10 per sezione).
const PHOTOS = {};

document.querySelectorAll('.photos').forEach((box) => {
  const name = box.dataset.prefix;
  const files = PHOTOS[name] || [];
  for (let i = 0; i < 10; i++) {
    const cell = document.createElement('div');
    cell.className = 'ph';
    if (files[i]) {
      const img = document.createElement('img');
      img.src = files[i];
      img.alt = name + ', foto ' + (i + 1);
      img.loading = 'lazy';
      cell.append(img);
    } else {
      cell.textContent = 'Foto ' + (i + 1);
    }
    box.append(cell);
  }
});

// Titoli, tacche a V e voci con asterisco aprono lo stesso pannello: stato condiviso.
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
