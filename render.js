function reference(path) {
  if (path.startsWith('https:')) return path;
  const [file, anchor] = path.split('#');
  return `${framework}/blob/${tag}/docs/${file}.md${anchor ? '#' + anchor : ''}`;
}
const sidebar = chapters.map(([name, symbol], i) => `<details ${(!practice && i < 2) || i + 1 === chapter ? 'open' : ''}>
  <summary ${overview && i + 1 === chapter ? 'aria-current="page"' : ''}>${icon(symbol)}${i + 1}. ${name}${icon('down')}</summary>
  <div>${lessons.filter(item => item.chapter === i + 1).map(item => `<a href="${href(item)}" ${item === current ? 'aria-current="page"' : ''}><span>${item.number}</span>${item.title}<i></i></a>`).join('')}</div>
</details>`).join('') + `
<details class="practice-group" ${practice ? 'open' : ''}>
  <summary>${icon('code')}Latihan mandiri${icon('down')}</summary>
  <div>
    <a href="?latihan" ${practice && !project ? 'aria-current="page"' : ''}>${icon('list')}Semua latihan</a>
    ${projects.map(item => `<a href="${href(item)}" ${item === project ? 'aria-current="page"' : ''}>${icon(item.level)}${item.title}<span class="sr-only">${item.level}</span></a>`).join('')}
  </div>
</details>`;
const chapterItems = overview ? lessons.filter(item => item.chapter === chapter) : [];
const headings = [title, ...(lessonPage ? [...sections.map(([text]) => text), 'Latihan', 'Kuis singkat'] : project ? ['Kebutuhan aplikasi', 'Tahap pengerjaan', 'Cek hasil', 'Tantangan tambahan'] : practice ? [...new Set(projects.map(item => item.level))] : ['Daftar materi'])];
const toc = headings.map((text, i) => `<a href="#${identifier(text)}" ${i ? '' : 'aria-current="location"'}>${text}</a>`).join('');
const refLinks = lessonPage ? sources.map(([name, path]) => `<a href="${reference(path)}" target="_blank" rel="noopener">${name}${icon('external')}</a>`).join('') : project ? project.related.map(id => {
  const item = lessons.find(entry => entry.slug === id);
  return `<a href="${href(item)}">${item.number} ${item.title}${icon('right')}</a>`;
}).join('') : practice ? '<a href="?materi=pengenalan">Kembali ke kurikulum</a>' : '<a href="?latihan">Latihan mandiri</a>';
const refTitle = lessonPage ? 'Referensi' : project ? 'Materi terkait' : 'Jelajahi';
const rail = `<h2>${icon('list')}Di halaman ini</h2><div class="outline">${toc}</div>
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
const content = `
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

// Tautan dalam materi lama memakai format query relatif.
function pageLinks(html) {
  return html.replace(/href="(\?[^"&]+)"/g, (_, path) => 'href="' + editionHref(path) + '"');
}
