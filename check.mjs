import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const editions = runInNewContext(read('editions.js') + '\neditions');
const ui = read('ui.js');
const {code} = runInNewContext(ui + '\n({code})');
const snippet = `let a: Vec<&str> = vec!["<div>"];\n\n// a & b`;
const rendered = code('contoh.rs', snippet).split('<code>')[1].split('</code>')[0];
const copied = rendered.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
assert.equal(copied, snippet);
assert.ok(editions.length, 'Belum ada edisi');
for (const [i, {id, rust}] of editions.entries()) {
  for (const value of [id, rust]) assert.match(value, /^\d+\.\d+\.\d+$/);
  if (i) assert.ok(id.localeCompare(editions[i-1].id, 'en', {numeric: true}) < 0, `Urutan atau duplikasi versi: ${id}`);
  const src = [ui, read(`editions/${id}/course.js`), read(`editions/${id}/practice.js`)].join('\n');
  const {lessons, projects} = runInNewContext(src + '\n({lessons, projects})');
  const slugs = new Set(lessons.map(item => item.slug));
  assert.equal(new Set([...lessons, ...projects].map(item => item.slug)).size, lessons.length + projects.length, 'Penanda latihan dan materi bertabrakan');
  for (const {slug, related} of projects) {
    for (const link of related) assert.ok(slugs.has(link), `${id} ${slug}: materi terkait tidak ditemukan: ${link}`);
  }
  for (const {slug, quiz, sections} of lessons) {
    assert.ok(quiz[1][quiz[2]], `Jawaban tidak tersedia: ${slug}`);
    assert.equal(new Set(quiz[1]).size, quiz[1].length, `Pilihan ganda identik: ${slug}`);
    for (const [, html] of sections) {
      for (const [, link] of html.matchAll(/href="\?materi=([^"]+)"/g)) assert.ok(slugs.has(link), `${id}: tautan rusak: ${link}`);
    }
  }
  const migration = lessons.find(item => item.slug === 'migrasi');
  if (migration && ['0.2.0', '0.3.0'].includes(rust)) {
    const type = rust === '0.2.0' ? 'AnyTransaction' : 'Transaction';
    assert.ok(migration.sections.some(([, html]) => html.replace(/<[^>]*>/g, '').includes('use laravel::db::' + type + ';')), `Contoh migrasi salah versi: ${id}`);
  }
  console.log(`Materi ${id} · Laravel Rust ${rust}: ${lessons.length} materi, ${projects.length} studi kasus OK`);
}
