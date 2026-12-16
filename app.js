const $ = selector => document.querySelector(selector);
const url = new URL(location.href);
const framework = 'https://github.com/laravel/rust-framework';
const tag = `v${edition.rust}`;
const latest = editions[0];
function versionLink(id) {
  const target = new URL(location.href);
  target.searchParams.set('versi', id);
  return escapeText(target.href).replaceAll('"', '&quot;');
}
function editionHref(path) {
  const target = new URL(path, location.href);
  target.searchParams.set('versi', edition.id);
  return target.href;
}
function reference(path) {
  if (path.startsWith('https:')) return path;
  const [file, anchor] = path.split('#');
  return `${framework}/blob/${tag}/docs/${file}.md${anchor ? '#' + anchor : ''}`;
}
const practice = url.searchParams.has('latihan');
const chapterId = Number(url.searchParams.get('bab'));
const overview = !practice && Number.isInteger(chapterId) && !!chapters[chapterId - 1];
const project = practice && projects.find(item => item.slug === url.searchParams.get('latihan'));
const lessonPage = !practice && !overview;
const current = practice ? project : overview ? null : lessons.find(item => item.slug === url.searchParams.get('materi')) || lessons[0];
const collection = practice ? projects : lessons;
const index = collection.indexOf(current);
const {slug, minutes, intro, sections, task, quiz, sources} = current || {};
const chapter = overview ? chapterId : current?.chapter;
const [group, , level] = practice ? ['Latihan mandiri', 'code', project?.level] : chapters[chapter - 1];
const title = current?.title || group;
const href = item => editionHref(item.chapter ? `?materi=${item.slug}` : `?latihan=${item.slug}`);
const identifier = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const article = $('#materi');
const dialog = $('#finder');
const input = dialog.querySelector('input');
const results = $('#results');
const mobile = matchMedia('(max-width: 900px)');
let noticeTimer;
function notify(message) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = message;
  noticeTimer = setTimeout(() => $('#notice').textContent = '', 2600);
}
const state = new Map();
function storageKey(key) {
  // The original 1.1.0 release stored progress without an edition prefix.
  return key === 'theme' || edition.id === '1.1.0' ? 'buku:' + key : `buku:${edition.id}:${key}`;
}
function get(key) {
  if (state.has(key)) return state.get(key);
  try { return localStorage.getItem(storageKey(key)); } catch { return null; }
}
function set(key, value) {
  state.set(key, value);
  try { localStorage.setItem(storageKey(key), value); }
  catch { notify('Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di halaman ini.'); }
}
function has(key, item = current) { return get(key + item.slug) === '1'; }
function toggle(key) { set(key + slug, has(key) ? '0' : '1'); }
function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}
function setTheme() {
  const dark = get('theme') === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  label($('#theme'), dark ? 'Tema terang' : 'Tema gelap');
}
setTheme();
$('#theme').onclick = () => { set('theme', get('theme') === 'dark' ? 'light' : 'dark'); setTheme(); };
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
document.title = `${title} — Laravel Rust ${tag} · Materi v${edition.id}`;
$('#edition span').textContent = tag;
label($('#edition'), `Pilih versi dokumentasi: Laravel Rust ${tag}, materi v${edition.id}`);
$('footer a').href = `${framework}/tree/${tag}`;
$('footer a b').textContent = tag;
$('#footer-version b').textContent = `v${edition.id}`;

$('#chapters').innerHTML = chapters.map(([name, symbol], i) => `<details ${(!practice && i < 2) || i + 1 === chapter ? 'open' : ''}>
  <summary>${icon(symbol)}${i + 1}. ${name}${icon('down')}</summary>
  <div>${lessons.filter(item => item.chapter === i + 1).map(item => `<a href="${href(item)}" ${item === current ? 'aria-current="page"' : ''}><span>${item.number}</span>${item.title}<i></i></a>`).join('')}</div>
</details>`).join('') + `
<details class="practice-group" ${practice ? 'open' : ''}>
  <summary>${icon('code')}Latihan mandiri${icon('down')}</summary>
  <div>
    <a href="?latihan" ${practice && !project ? 'aria-current="page"' : ''}>${icon('list')}Semua latihan</a>
    ${projects.map(item => `<a href="${href(item)}" ${item === project ? 'aria-current="page"' : ''}>${icon(item.level)}${item.title}<span class="sr-only">${item.level}</span></a>`).join('')}
  </div>
</details>`;
const groups = [...document.querySelectorAll('#chapters details')];
if (overview) groups[chapter - 1].querySelector('summary').setAttribute('aria-current', 'page');
const collapse = $('#collapse');
function updateFold() {
  const open = groups.some(el => el.open);
  label(collapse, open ? 'Tutup semua bab' : 'Buka semua bab');
  collapse.classList.toggle('unfold', !open);
}
groups.forEach(el => el.ontoggle = updateFold);
collapse.onclick = () => {
  const expand = !groups.some(el => el.open);
  groups.forEach(el => el.open = expand);
};
function revealCurrent() {
  const active = $('#chapters [aria-current="page"]');
  if (!active) return;
  const panel = $('#chapters');
  if (active.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom) {
    panel.scrollTop += active.getBoundingClientRect().top - panel.getBoundingClientRect().top - 85;
  }
}
revealCurrent();
function showMenu(open) {
  document.body.classList.toggle('menu-open', open);
  $('#shade').hidden = !open;
  $('#menu').setAttribute('aria-expanded', open);
  $('.layout').inert = open;
  $('.top').inert = open;
  if (open) {
    revealCurrent();
    $('#close-menu').focus();
  } else if (mobile.matches) $('#menu').focus();
}
$('#menu').onclick = () => showMenu(true);
$('#close-menu').onclick = $('#shade').onclick = () => showMenu(false);
mobile.onchange = () => { if (!$('#shade').hidden) showMenu(false); };

const next = current && collection[index + 1];
const prev = current && collection[index - 1];
const chapterItems = overview ? lessons.filter(item => item.chapter === chapter) : [];
const headings = [title, ...(lessonPage ? [...sections.map(([text]) => text), 'Latihan', 'Kuis singkat'] : project ? ['Kebutuhan aplikasi', 'Tahap pengerjaan', 'Cek hasil', 'Tantangan tambahan'] : practice ? [...new Set(projects.map(item => item.level))] : ['Daftar materi'])];
const toc = headings.map((text, i) => `<a href="#${identifier(text)}" ${i ? '' : 'aria-current="location"'}>${text}</a>`).join('');
const refLinks = lessonPage ? sources.map(([name, path]) => `<a href="${reference(path)}" target="_blank" rel="noopener">${name}${icon('external')}</a>`).join('') : project ? project.related.map(id => {
  const item = lessons.find(entry => entry.slug === id);
  return `<a href="${href(item)}">${item.number} ${item.title}${icon('right')}</a>`;
}).join('') : practice ? '<a href="?materi=pengenalan">Kembali ke kurikulum</a>' : '<a href="?latihan">Latihan mandiri</a>';
const refTitle = lessonPage ? 'Referensi' : project ? 'Materi terkait' : 'Jelajahi';
$('#toc').innerHTML = `<h2>${icon('list')}Di halaman ini</h2><div class="outline">${toc}</div>
  <div class="references"><h2>${icon('link')}${refTitle}</h2>${refLinks}</div>
  <button class="help">${icon('keys')}Pintasan keyboard<kbd>?</kbd></button>`;
function heading(text, symbol) {
  const id = identifier(text);
  return `<h2 id="${id}"><a href="#${id}">${symbol ? icon(symbol) : ''}${text}</a></h2>`;
}
function chapterOverview() {
  return `<section>${heading('Daftar materi', 'book')}
    ${chapterItems.map(item => `<a class="chapter-row" href="${href(item)}"><b>${item.number}</b><span>${item.title}</span><small>${item.minutes} menit</small>${icon('right')}</a>`).join('')}
    </section><nav class="adjacent" aria-label="Urutan bab">
    ${chapter > 1 ? `<a href="?bab=${chapter - 1}">${icon('back')} Bab sebelumnya</a>` : ''}
    <a class="next" href="${chapter < chapters.length ? '?bab=' + (chapter + 1) : '?latihan'}">${chapter < chapters.length ? 'Bab selanjutnya' : 'Latihan mandiri'}${icon('arrow')}</a></nav>`;
}
function checkKey(item, i) { return `praktik:${item.slug}:${i}`; }
function practiceOverview() {
  return `<p class="intro">Pilih satu kasus dan bangun aplikasinya di proyek Laravel Rust baru. Coba sendiri sebelum membuka petunjuk. Checklist latihan disimpan di browser ini dan tidak mengubah progres kurikulum.</p>
  ${headings.slice(1).map(name => `<section>${heading(name, name)}
    ${projects.filter(item => item.level === name).map(item => `<a class="case-card" href="${href(item)}">
      <strong>${item.title}${icon('arrow')}</strong><span>${item.intro}</span>
      <small>${icon('clock')}${item.time}<span data-progress="${item.slug}"></span></small></a>`).join('')}</section>`).join('')}`;
}
function projectDetail() {
  return `<p class="intro">${intro}</p>
    <section>${heading('Kebutuhan aplikasi', 'book')}<p>${project.brief}</p><p>${project.data}</p>
    ${code('Contoh permintaan dan hasil', project.example, 'text')}</section>
    <section>${heading('Tahap pengerjaan', 'layers')}
    <ol class="steps">${project.steps.map(([name, body, hint]) => `<li><strong>${name}</strong><p>${body}</p><details class="solution"><summary>Petunjuk</summary><p>${hint}</p></details></li>`).join('')}</ol></section>
    <section>${heading('Cek hasil', 'circle')}<p>Uji aplikasi yang kamu buat, lalu centang setiap hasil yang sudah kamu buktikan. Ini penilaian mandiri, bukan tes otomatis.</p>
    <div class="checklist"><strong role="status" data-progress="${slug}"></strong>
    ${project.checks.map((check, i) => `<label><input type="checkbox" value="${i}">${check}</label>`).join('')}</div></section>
    <section>${heading('Tantangan tambahan', 'trophy')}<p>${project.bonus}</p></section>`;
}
const parentLink = practice ? '?latihan' : `?bab=${chapter}`;
const eyebrow = lessonPage ? `Materi ${current.number}` : overview ? `Bab ${chapter}` : project ? `Studi kasus ${index + 1}` : 'Studi kasus';
const meta = lessonPage ? `${minutes} menit baca` : overview ? `${chapterItems.length} materi` : project ? project.time : `${projects.length} proyek`;
article.innerHTML = `
  <nav class="crumb" aria-label="Jejak navigasi"><a href="?materi=pengenalan" aria-label="Beranda">${icon('home')}</a>${icon('right')}
    ${current ? `<a href="${parentLink}">${group}</a>${icon('right')}` : ''}
    <a href="#${identifier(title)}" aria-current="page">${title}</a>
    ${current ? `<button class="square" id="bookmark" aria-label="Simpan materi">${icon('bookmark')}</button>` : ''}
  </nav>
  <div class="hero" id="${identifier(title)}">
    <div class="hero-copy"><div class="eyebrow">${icon(practice ? 'code' : 'book')} ${eyebrow}</div>
    <h1>${title}</h1><div class="meta">${icon(practice && !project ? 'layers' : 'clock')}${meta}<span class="dot"></span>${icon(level || 'list')}${level || 'Semua tingkat'}</div></div>
    <img class="reader" src="assets/reader.svg" alt="" width="282" height="194">
  </div>
  ${lessonPage ? `<p class="intro">${intro}</p>
  ${sections.map(([text, body], i) => `<section>${heading(text, !index ? ['code','layers','book'][i] : '')}${body}</section>`).join('')}
  <section>${heading('Latihan', 'pencil')}<p>${task}</p></section>
  <section>${heading('Kuis singkat', 'bulb')}<div class="quiz"><p>${escapeText(quiz[0])}</p>
    ${quiz[1].map((answer, i) => `<button data-choice="${i}"><span>${'ABC'[i]}</span>${escapeText(answer)}</button>`).join('')}
    <div role="status" id="answer"></div></div></section>
  <div class="finish"><button class="primary" id="done"></button><span id="finished"></span></div>` : overview ? chapterOverview() : project ? projectDetail() : practiceOverview()}
  <div class="mobile-refs"><h3>${refTitle}</h3>${refLinks}</div>
  ${current ? `<nav class="adjacent" aria-label="Urutan materi">
  ${prev ? `<a href="${href(prev)}">${icon('back')}<div><small>Sebelumnya</small>${prev.title}</div></a>` : ''}
  ${next ? `<a class="next" href="${href(next)}"><div><small>Selanjutnya</small>${next.title}</div>${icon('arrow')}</a>` : `<a class="next" href="?latihan">${practice ? 'Semua studi kasus' : 'Latihan mandiri'} ${icon('arrow')}</a>`}</nav>` : ''}`;
for (const link of document.querySelectorAll('a[href^="?"]')) {
  link.href = editionHref(link.getAttribute('href'));
}
const missing = (url.searchParams.get('materi') && lessonPage && slug !== url.searchParams.get('materi')) ||
  (practice && url.searchParams.get('latihan') && !project) || (!practice && url.searchParams.has('bab') && !overview);
if (missing) {
  url.searchParams.delete('bab');
  url.searchParams.delete('materi');
  if (practice) url.searchParams.set('latihan', '');
  url.hash = '';
  history.replaceState(null, '', url);
}
const warnings = [];
if (unknownEdition) warnings.push('Versi tidak tersedia. Menampilkan edisi terbaru.');
if (missing) warnings.push('Halaman ini belum tersedia di edisi yang dipilih. Kamu dialihkan ke halaman awal.');
if (edition !== latest) warnings.push(`Arsip materi v${edition.id} · Laravel Rust ${tag}. <a href="${versionLink(latest.id)}">Buka edisi terbaru ${icon('arrow')}</a>`);
if (warnings.length) $('.crumb').insertAdjacentHTML('afterend', `<aside class="edition-note">${warnings.map(message => `<div>${message}</div>`).join('')}</aside>`);
document.addEventListener('click', event => {
  const link = event.target.closest('.version-option, .edition-note a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const id = new URL(link.href).searchParams.get('versi');
  try {
    if (id === latest.id) localStorage.removeItem('buku:versi');
    else localStorage.setItem('buku:versi', id);
  } catch { /* Pilihan masih tersimpan dalam URL. */ }
});
const outline = [...document.querySelectorAll('.outline a')];
const targets = headings.map(text => document.getElementById(identifier(text)));
let highlighted = 0;
function followScroll() {
  let active = targets.findLastIndex(el => el.getBoundingClientRect().top <= 135);
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = targets.length - 1;
  active = Math.max(0, active);
  if (highlighted === active) return;
  outline[highlighted].removeAttribute('aria-current');
  outline[active].setAttribute('aria-current', 'location');
  highlighted = active;
}
window.addEventListener('scroll', followScroll, {passive: true});
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

function syncProgress() {
  const done = lessons.filter(item => has('done:', item)).length;
  const percent = Math.round(100 * done / lessons.length);
  $('#progress').innerHTML = `<div>Progres belajar <b>${percent}%</b></div><progress value="${done}" max="${lessons.length}" aria-label="Progres belajar"></progress><small>${done} dari ${lessons.length} materi selesai</small>`;
  document.querySelectorAll('#chapters i').forEach((el, i) => el.innerHTML = has('done:', lessons[i]) ? `<span aria-label="Selesai">${icon('check')}</span>` : '');
  if (lessonPage) {
    const doneHere = has('done:');
    $('#done').setAttribute('aria-pressed', doneHere);
    $('#done').innerHTML = icon('circle') + (doneHere ? 'Materi selesai' : 'Tandai selesai');
    $('#finished').textContent = percent === 100 ? 'Selamat! Semua materi selesai.' : `${done} dari ${lessons.length} materi selesai`;
  }
  if (practice) syncPractice();
  if (current) {
    $('#bookmark').setAttribute('aria-pressed', has('saved:'));
    label($('#bookmark'), has('saved:') ? 'Hapus dari tersimpan' : project ? 'Simpan latihan' : 'Simpan materi');
  }
  $('#saved').classList.toggle('filled', lessons.some(item => has('saved:', item)) || projects.some(item => has('saved:', item)));
}
function syncPractice() {
  for (const item of projects) {
    const status = $(`[data-progress="${item.slug}"]`);
    if (!status) continue;
    const count = item.checks.filter((_, i) => get(checkKey(item, i)) === '1').length;
    status.textContent = count === item.checks.length ? 'Latihan selesai' : `${count} dari ${item.checks.length} kriteria terpenuhi`;
  }
  document.querySelectorAll('.checklist input').forEach(box => box.checked = get(checkKey(project, box.value)) === '1');
}
if (project) $('.checklist').onchange = ({target}) => {
  set(checkKey(project, target.value), target.checked ? '1' : '0');
  syncPractice();
};
syncProgress();
window.addEventListener('pageshow', event => {
  if (event.persisted) { state.clear(); syncProgress(); setTheme(); }
});
if (lessonPage) $('#done').onclick = () => { toggle('done:'); syncProgress(); };
if (current) $('#bookmark').onclick = () => { toggle('saved:'); syncProgress(); notify(has('saved:') ? 'Disimpan' : 'Dihapus dari tersimpan'); };
if (lessonPage) $('.quiz').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const correct = Number(button.dataset.choice) === quiz[2];
  $('.quiz button.chosen')?.classList.remove('chosen', 'correct');
  button.classList.add('chosen');
  button.classList.toggle('correct', correct);
  $('#answer').textContent = correct ? 'Tepat! ' + quiz[3] : 'Belum tepat. Coba jawaban lain.';
};
if ($('#demo')) $('#demo').onsubmit = event => {
  event.preventDefault();
  const path = $('#path').value.trim().split(/[?#]/)[0];
  $('#demo output').textContent = path === '/halo' ? '200 OK · Halo, Laravel Rust!' : '404 Not Found · Simulasi hanya mengenali /halo.';
};
article.addEventListener('click', async event => {
  const button = event.target.closest('.copy');
  if (!button) return;
  const source = button.closest('figure').querySelector('code');
  try {
    await navigator.clipboard.writeText(source.textContent);
    button.innerHTML = icon('check') + ' Tersalin';
    setTimeout(() => button.innerHTML = icon('copy') + ' Salin', 1600);
  } catch {
    window.getSelection().selectAllChildren(source);
    notify('Kode dipilih. Tekan Ctrl+C atau ⌘C untuk menyalin.');
  }
});

const keys = [['Ctrl K', 'Cari materi'], ['/', 'Cari materi'], ['←', 'Materi sebelumnya'], ['→', 'Materi berikutnya'], ['?', 'Pintasan keyboard'], ['Esc', 'Tutup panel']];
const searchIndex = new Map();
const searchableItems = [...lessons, ...projects];
function searchableParts(item) {
  if (!searchIndex.has(item)) {
    const parts = item.chapter ? [[item.title, item.intro], ...item.sections, ['Latihan', item.task], ['Kuis singkat', item.quiz[0]]] : [
      ['Kebutuhan aplikasi', [item.intro, item.brief, item.data, item.example].join(' ')],
      ['Tahap pengerjaan', item.steps.flat().join(' ')], ['Cek hasil', item.checks.join(' ')], ['Tantangan tambahan', item.bonus]
    ];
    const fragment = document.createElement('template');
    searchIndex.set(item, parts.map(([name, html]) => {
      fragment.innerHTML = html;
      return [name, (name + ' ' + fragment.content.textContent).toLowerCase()];
    }));
  }
  return searchIndex.get(item);
}
function search() {
  const q = input.value.trim().toLowerCase();
  const matches = [];
  for (const item of searchableItems) {
    const category = item.chapter ? chapters[item.chapter - 1][0] : `Latihan mandiri · ${item.level}`;
    let section;
    if (input.parentElement.hidden) {
      if (!has('saved:', item)) continue;
    } else if (!`${item.number || ''} ${item.title} ${category}`.toLowerCase().includes(q)) {
      section = searchableParts(item).find(([, text]) => text.includes(q))?.[0];
      if (!section) continue;
    }
    const link = `<a href="${href(item)}${section ? '#' + identifier(section) : ''}"><span>${item.number || icon('code')}</span><div>${item.title}<small>${section || category}</small></div>${icon('right')}</a>`;
    matches.push({link, section});
  }
  results.innerHTML = matches.sort((a,b) => Number(!!a.section) - Number(!!b.section)).map(m => m.link).join('') || `<p>${input.parentElement.hidden ? 'Belum ada materi tersimpan. Pilih ikon penanda di atas judul untuk menyimpan materi.' : 'Materi tidak ditemukan. Coba kata kunci lain.'}</p>`;
}
function openPanel(mode) {
  $('#find-title').textContent = mode;
  input.value = '';
  input.parentElement.hidden = mode !== 'Cari materi';
  if (mode === 'Versi dokumentasi') {
    results.innerHTML = `<p class="version-tip">Cocokkan versi Laravel Rust dengan hasil <code>cargo tree -p laravel-rust --depth 0</code>. Progres, penanda, dan checklist disimpan per edisi di browser ini.</p>` + editions.map(item => `
      <a class="version-option" href="${versionLink(item.id)}" ${item === edition ? 'aria-current="page"' : ''}>
        <div><strong>Laravel Rust v${item.rust}</strong><span>Materi v${item.id}</span><small>${escapeText(item.note)}</small></div>
        <span>${item === latest ? 'Terbaru' : 'Arsip'}</span>${item === edition ? icon('check') : icon('right')}
      </a>`).join('');
  } else if (mode === 'Pintasan keyboard') {
    results.innerHTML = keys.map(([key, name]) => `<div class="shortcut">${name}<kbd>${key}</kbd></div>`).join('');
  } else search();
  dialog.showModal();
  results.scrollTop = 0;
  if (!input.parentElement.hidden) input.focus();
  else if (mode === 'Versi dokumentasi') $('.version-option[aria-current]').focus();
}
$('#edition').onclick = $('#footer-version').onclick = () => openPanel('Versi dokumentasi');
$('#search').onclick = () => openPanel('Cari materi');
$('#saved').onclick = () => openPanel('Materi tersimpan');
$('.help').onclick = () => openPanel('Pintasan keyboard');
$('.dialog-head button').onclick = () => dialog.close();
dialog.onclick = event => {
  const box = dialog.getBoundingClientRect();
  if (event.target.closest('a') || (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom))) dialog.close();
};
input.oninput = search;
window.addEventListener('keydown', event => {
  const key = event.key;
  if (dialog.open) {
    if (key === 'Enter' && event.target === input) results.querySelector('a')?.click();
    if (['ArrowDown', 'ArrowUp'].includes(key)) {
      event.preventDefault();
      const links = [...results.querySelectorAll('a')];
      const pos = links.indexOf(document.activeElement);
      const dest = key === 'ArrowDown' ? pos + 1 : pos - 1;
      (links[dest] || (input.parentElement.hidden ? $('.dialog-head button') : input)).focus();
    }
    return;
  }
  if (!$('#shade').hidden) { if (key === 'Escape') showMenu(false); return; }
  if (event.target.matches('input:not([type=checkbox]), textarea, pre') || event.altKey || event.defaultPrevented) return;
  if ((event.ctrlKey || event.metaKey) && key.toLowerCase() !== 'k') return;
  if (key === '/' || key === 's' || ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'k')) {
    event.preventDefault(); $('#search').click();
  } else if (key === '?') $('.help').click();
  else if (key === 'ArrowRight' && next) location.href = href(next);
  else if (key === 'ArrowLeft' && prev) location.href = href(prev);
});
