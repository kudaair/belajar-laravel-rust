const params = new URLSearchParams(location.search);
const page = document.documentElement.dataset;
const root = page.root || './';
const pathsByVersion = typeof routes === 'undefined' ? null : routes;
const requestedEdition = params.get('versi');
let preference;
try { preference = localStorage.getItem('buku:versi'); } catch { /* Pilihan tetap ada dalam URL. */ }
const fromHome = !page.version;
const selection = fromHome ? requestedEdition ?? preference : page.version;
const edition = editions.find(item => item.id === selection) || editions[0];
const unknownEdition = params.has('versi-tidak-ada') || (fromHome && requestedEdition !== null && requestedEdition !== edition.id);
const route = page.route || location.search;
const versionPath = page.path || edition.id;

function redirectLegacy() {
  const pages = pathsByVersion[requestedEdition || preference ? edition.id : 'latest'];
  const key = params.has('latihan') ? (params.get('latihan') ? 'latihan=' + params.get('latihan') : 'latihan') :
    params.has('bab') ? 'bab=' + params.get('bab') : 'materi=' + (params.get('materi') || 'pengenalan');
  const found = Object.hasOwn(pages, key);
  const target = new URL(found ? pages[key] : pages[params.has('latihan') ? 'latihan' : 'materi=pengenalan'], location.href);
  if (!found) target.searchParams.set('absen', '1');
  if (unknownEdition) target.searchParams.set('versi-tidak-ada', '1');
  if (found) target.hash = location.hash;
  location.replace(target);
}

async function loadBook() {
  const directory = `editions/${edition.id}/`;
  const files = [directory + 'course.js', directory + 'practice.js', 'page.js'];
  if (!pathsByVersion) files.push('render.js');
  files.push('app.js?v=1.3');
  await Promise.all(files.map(file => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.async = false;
    script.src = root + file;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  })));
}
if (pathsByVersion && fromHome && (edition !== editions[0] || ['materi', 'latihan', 'bab', 'versi'].some(key => params.has(key)))) {
  redirectLegacy();
} else {
  loadBook().catch(() => {
    document.querySelector('#materi').insertAdjacentHTML('afterbegin', '<p role="alert">Fitur interaktif gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p>');
  });
}
