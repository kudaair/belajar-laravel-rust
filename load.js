const requestedEdition = new URLSearchParams(location.search).get('versi');
let preferredEdition;
try { preferredEdition = localStorage.getItem('buku:versi'); } catch { /* URL tetap bisa digunakan. */ }
const edition = editions.find(item => item.id === (requestedEdition ?? preferredEdition)) || editions[0];
const unknownEdition = requestedEdition !== null && requestedEdition !== edition.id;
if (requestedEdition !== edition.id) {
  const corrected = new URL(location.href);
  corrected.searchParams.set('versi', edition.id);
  history.replaceState(null, '', corrected);
}

async function loadBook() {
  for (const file of [`editions/${edition.id}/course.js`, `editions/${edition.id}/practice.js`, 'app.js?v=1.2.0']) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = file;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
}
loadBook().catch(() => {
  document.querySelector('#materi').innerHTML = `<p>Materi v${edition.id} gagal dimuat. <a href="?versi=${editions[0].id}">Buka edisi terbaru</a> atau muat ulang halaman.</p>`;
});
