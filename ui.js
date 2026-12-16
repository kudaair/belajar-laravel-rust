const paths = {
  menu: 'M3 5h18M3 12h18M3 19h18', x: 'm6 6 12 12M6 18 18 6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
  bookmarks: 'M5 7h11v14l-5.5-3.6L5 21zM9 3h11v14', bookmark: 'M5.5 4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v17L12 17l-6.5 4z',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z', sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M19 5l-1.4 1.4',
  external: 'M14 4h6v6m0-6-9 9M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', fold: 'm7 3 5 5 5-5M7 21l5-5 5 5M4 12h16',
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  database: 'M20 6c0 4.6-16 4.6-16 0s16-4.6 16 0v12c0 4.6-16 4.6-16 0V6m0 6c0 4.6 16 4.6 16 0',
  boxes: 'm7 3 5-2 5 2v6l-5 3-5-3zM7 3l5 3 5-3m-5 3v6L7 9l-5 3v6l5 3 5-3v-6l5-3 5 3v6l-5 3-5-3M2 12l5 3 5-3 5 3 5-3M7 15v6m10-6v6',
  rocket: 'M8 14C9 9 14 3 21 3c0 7-6 12-11 13ZM11 8 6 8l-3 4 5 1m8 0v5l-4 3-1-5M6 16c-3 0-3 5-3 5s5 0 5-3M17 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16', copy: 'M10 9h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-2-2-2H4Q2 2 2 4v9q0 2 2 2h2',
  check: 'm4 12 5 5L20 6', circle: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
  arrow: 'M3 12h18m-7-7 7 7-7 7', back: 'M21 12H3m7-7-7 7 7 7',
  bulb: 'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4', send: 'M3 3 22 12 3 21l4-9ZM7 12h15',
  list: 'M3 5h.5M3 12h.5M3 19h.5M8 5h13M8 12h13M8 19h13',
  keys: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6',
  pencil: 'm14 5 5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Z',
  link: 'm10 13 4-4m-6 2-3 3a4 4 0 0 0 6 6l4-4m1-3 3-3a4 4 0 0 0-6-6l-4 4',
  terminal: 'm4 5 7 7-7 7m9 0h7', trophy:'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H2q0 7 5 7m10-7h5q0 7-5 7m-5 3v6m-4 0h8',
};
const levelBars = { Pemula: 1, Menengah: 2, Mahir: 3 };
function icon(name) {
  const active = levelBars[name];
  const shape = active ? [5, 10, 16].map((height, i) =>
    `<path d="M${5 + 7 * i} 20v-${height}" stroke-width="3.5" opacity="${i < active ? 1 : 0.22}"/>`
  ).join('') : `<path d="${paths[name]}"/>`;
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
}
function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function highlight(line, lang) {
  if (lang !== 'rust') return escapeText(line);
  const token = /\/\/.*|"(?:\\.|[^"\\])*"|#\[.*?\]|\b(?:pub|fn|use|mod|async|await|let|mut|impl|struct|if|else|as|true|false|crate|self|return)\b|\b[A-Z]\w*|\b\w+!?(?=\()|\b\d+\b|[&|*]+/g;
  let out = '', from = 0;
  for (const {0: value, index} of line.matchAll(token)) {
    const kind = value.startsWith('//') ? 'comment' : value.startsWith('"') ? 'string' : /^[A-Z#0-9]/.test(value) ? 'type' : line[index + value.length] === '(' ? 'fn' : 'keyword';
    out += escapeText(line.slice(from, index)) + `<span class="${kind}">${escapeText(value)}</span>`;
    from = index + value.length;
  }
  return out + escapeText(line.slice(from));
}
function code(label, text, lang = 'rust') {
  const mark = lang === 'rust' ? '<img alt="Rust" width="17" src="assets/rust.svg">' : icon(lang === 'shell' ? 'terminal' : 'code');
  const lines = text.split('\n').map(line => `<span class="line">${highlight(line, lang)}</span>`);
  return `<figure><figcaption>${mark}<span>${escapeText(label)}</span><button class="copy">${icon('copy')} Salin</button></figcaption><pre tabindex="0"><code>${lines.join('\n')}</code></pre></figure>`;
}
