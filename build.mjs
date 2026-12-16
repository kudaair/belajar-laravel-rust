import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';

const site = 'https://kudaair.github.io/belajar-laravel-rust/';
const out = new URL('dist/', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
if (verification && !/^[\w-]+$/.test(verification)) throw Error('GOOGLE_SITE_VERIFICATION harus berisi nilai content saja.');
const editions = runInNewContext(read('editions.js') + '\neditions');
const template = read('index.html');
const ui = read('ui.js');
const { escapeText, icon } = runInNewContext(ui + '\n({escapeText, icon})');
const escape = text => escapeText(text).replaceAll('"', '&quot;');
const render = new Script(`${read('page.js')}\n${read('render.js')}
  ({title, intro, group, parentLink, current, chapterItems, project, practice, lessonPage,
    sidebar: pageLinks(sidebar), content: pageLinks(content), rail: pageLinks(rail), tag, framework})`);
const books = new Map();
const pathsByVersion = {};
const urls = new Set();
const titles = new Set();
const targets = new Set();
const canonicals = new Map();
const pages = new Map();
const baseRoute = 'materi=pengenalan';
const socialImage = site + 'assets/cover.png';

// Use the existing public slugs for links and localStorage, independent of display titles.
const cases = {ongkir:'kalkulator-ongkir', perpustakaan:'perpustakaan-mini', anggaran:'dompet-pribadi', reservasi:'reservasi-ruang-belajar', pesanan:'pesanan-kedai-kopi'};
function routesFor({lessons, chapters, projects}, version) {
  const docs = `docs/${version}/`;
  const practice = (version === 'latest' ? '' : docs) + 'latihan/';
  const routes = {latihan: practice};
  chapters.forEach((_, i) => routes['bab=' + (i+1)] = docs + `bab/${i+1}/`);
  for (const {slug} of lessons) routes['materi=' + slug] = docs + slug + '/';
  for (const {slug} of projects) routes['latihan=' + slug] = practice + (cases[slug] ?? slug) + '/';
  for (const path of Object.values(routes)) assert.match(path, /^(?:[a-z0-9][a-z0-9.-]*\/)+$/);
  return routes;
}
for (const edition of editions) {
  assert.match(edition.id, /^\d+\.\d+\.\d+$/);
  const dir = `editions/${edition.id}/`;
  const book = runInNewContext([ui, read(dir+'course.js'), read(dir+'practice.js'),
    '({lessons, chapters, projects, code, icon, escapeText})'].join('\n'));
  books.set(edition.id, book);
  pathsByVersion[edition.id] = routesFor(book, edition.id);
}
pathsByVersion.latest = routesFor(books.get(editions[0].id), 'latest');

function metadata(view, edition, version, route, canonical, home) {
  const {title, intro, current, group, parentLink, chapterItems, practice, project, lessonPage} = view;
  const prefix = home ? 'Belajar Laravel Rust Bahasa Indonesia — Dari Pemula hingga Mahir' :
    `${project ? 'Latihan: ' : ''}${title} — Laravel Rust`;
  const suffix = version === 'latest' ? '' : ` ${view.tag} · Materi v${edition.id}`;
  const name = prefix + suffix;
  assert(!titles.has(name), `Judul halaman duplikat: ${name}`);
  titles.add(name);
  const summary = home ? 'Panduan Laravel Rust berbahasa Indonesia. Bangun Papan Catatan dari rute pertama sampai deployment, lalu uji kemampuanmu dengan studi kasus mandiri.' :
    intro || (practice ? 'Latih kemampuan Laravel Rust dengan membangun aplikasi mandiri. Setiap studi kasus memiliki spesifikasi, petunjuk, dan checklist pengujian.' :
    `Pelajari ${title} di Laravel Rust: ${chapterItems.map(item => item.title).join(', ')}.`);
  const text = summary.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  const description = (text.length > 160 ? text.slice(0,157).replace(/\s+\S*$/, '') + '…' : text) + suffix;
  const graph = [];
  if (current) graph.push({ '@type':'TechArticle', headline:title, description, inLanguage:'id', url:canonical,
    image:socialImage, mainEntityOfPage:canonical, about:'Laravel Rust ' + view.tag });
  if (!home) {
    const crumbs = [['Beranda', site]];
    if (current) crumbs.push([group, site + pathsByVersion[version][parentLink.slice(1)]]);
    crumbs.push([title, site + pathsByVersion[version][route]]);
    graph.push({'@type':'BreadcrumbList', itemListElement:crumbs.map(([name,item], i) => ({'@type':'ListItem',position:i+1,name,item}))});
  }
  const json = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return `<title>${escape(name)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="id_ID">
  <meta property="og:site_name" content="Belajar Laravel Rust">
  <meta property="og:type" content="${lessonPage || project ? 'article' : 'website'}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${escape(name)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${socialImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Belajar Laravel Rust dalam bahasa Indonesia">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(name)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${socialImage}">
  ${home && verification ? `<meta name="google-site-verification" content="${verification}">` : ''}
  <script type="application/ld+json">${json}</script>`;
}

function build(edition, version, route, path) {
  const book = books.get(edition.id);
  const home = !path;
  const root = '../'.repeat(path.split('/').length-1) || './';
  const view = render.runInNewContext({...book, URLSearchParams, editions, edition, pathsByVersion, versionPath:version, route, root});
  const {sidebar, rail, content, tag, framework, current, chapterItems} = view;
  // Compare actual lesson/project data, not navigation or release labels. Newest equivalent wins.
  const signature = JSON.stringify([route, current || (view.practice ? book.projects : [view.title, chapterItems.map(l => [l.slug, l.title, l.minutes])])]);
  if (!canonicals.has(signature)) canonicals.set(signature, site + path);
  const canonical = canonicals.get(signature);
  urls.add(canonical);
  const head = metadata(view, edition, version, route, canonical, home);
  const attrs = `data-route="${escape(route)}" data-root="${root}" data-path="${version}"` + (home ? '' : ` data-version="${edition.id}"`);
  const html = template.replace('<html lang="id">', `<html lang="id" ${attrs}>`)
    .replace(/<title>.*?\n  <meta name="description" .*?>/, () => head)
    .replace('src="load.js', 'src="routes.js"></script>\n  <script defer src="load.js')
    .replace('href="?materi=pengenalan"', `href="${root}${pathsByVersion[version][baseRoute]}"`)
    .replace('id="chapters" aria-label="Kurikulum">', () => `id="chapters" aria-label="Kurikulum">${sidebar}`)
    .replace('id="materi" tabindex="-1">', () => `id="materi" tabindex="-1">${content}`)
    .replace('id="toc">', () => `id="toc">${rail}`)
    .replace('<a target="_blank" rel="noopener">Laravel Rust <b></b>', `<a href="${framework}/tree/${tag}" target="_blank" rel="noopener">Laravel Rust <b>${tag}</b>`)
    .replace('Materi <b></b>', `Materi <b>v${edition.id}</b>`)
    .replace('<span></span><span data-icon="down">', `<span>${tag}</span><span data-icon="down">`)
    .replace(/(data-icon="(\w+)">)/g, (_, start, id) => start + icon(id))
    .replace('<noscript>Aktifkan JavaScript untuk mencoba simulasi, kuis, dan menyimpan progres.</noscript>', '')
    .replace('</head>', `<noscript><style>
      .top button,.side-title button,#bookmark,.copy,.finish,.help,#demo,.quiz button,#progress{display:none!important}
      #footer-version{pointer-events:none}#footer-version svg{display:none}
      @media(max-width:900px){#sidebar{display:block;position:static;width:100%;border:0}#chapters details>div{display:none}#chapters details[open]>div{display:block}}
    </style></noscript></head>`)
    .replace(/(src|href)="(?=assets\/|[\w.-]+\.(?:js|css)\b)/g, `$1="${root}`);
  const address = site + path;
  assert(!pages.has(address), `URL duplikat: ${address}`);
  assert(html.includes(`<h1>${view.title}</h1>`) && html.includes(`<link rel="canonical" href="${canonical}">`), `HTML statis tidak lengkap: ${address}`);
  const structured = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  for (const entry of structured['@graph']) {
    if (entry['@type'] === 'BreadcrumbList') {
      assert.equal(entry.itemListElement.at(-1).item, address);
      for (const crumb of entry.itemListElement) targets.add(crumb.item);
    }
  }
  assert(!html.includes('href="?') && !html.includes('d="undefined"'), `Markup tidak lengkap: ${address}`);
  for (const [, link] of html.matchAll(/<a\b[^>]* href="([^"#]+)"/g)) {
    if (!link.startsWith('https:')) targets.add(new URL(link, address).href);
  }
  pages.set(address, html);
}

build(editions[0], 'latest', baseRoute, '');
for (const version of ['latest', ...editions.map(e => e.id)]) {
  const edition = version === 'latest' ? editions[0] : editions.find(e => e.id === version);
  for (const [key,path] of Object.entries(pathsByVersion[version])) build(edition, version, key, path);
}
for (const target of targets) assert(pages.has(target), `Tujuan tidak tersedia: ${target}`);
for (const url of urls) assert(pages.get(url)?.includes(`<link rel="canonical" href="${url}">`), `Canonical berantai: ${url}`);
rmSync(out, {recursive:true, force:true});
mkdirSync(out);
for (const file of ['assets','editions','app.js','page.js','load.js','ui.js','editions.js','style.css']) {
  cpSync(new URL(file, import.meta.url), new URL(file, out), {recursive:true});
}
for (const [url, html] of pages) {
  const dir = new URL(url.slice(site.length), out);
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html', dir), html);
}
writeFileSync(new URL('routes.js', out), `const routes = ${JSON.stringify(pathsByVersion)};\n`);
writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n')}
</urlset>\n`);
writeFileSync(new URL('404.html', out), read('404.html').replaceAll('SITE_ROOT/', new URL(site).pathname));
console.log(`${pages.size} halaman, ${urls.size} URL canonical di dist/sitemap.xml`);
