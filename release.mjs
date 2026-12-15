import { copyFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const [id, rust, note] = process.argv.slice(2);
const version = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
if (!version.test(id) || !version.test(rust) || !note?.trim()) {
  throw new Error('Gunakan: node release.mjs VERSI_MATERI VERSI_LARAVEL_RUST "Ringkasan perubahan" (format versi: 1.2.3)');
}
const manifest = new URL('editions.js', import.meta.url);
const entries = runInNewContext(readFileSync(manifest, 'utf8') + '\neditions');
const previous = entries[0].id;
if (id.localeCompare(previous, 'en', {numeric: true}) <= 0) {
  throw new Error(`Versi materi harus lebih baru dari ${previous}.`);
}
const folder = new URL(`editions/${id}/`, manifest);
mkdirSync(folder);
for (const file of ['course.js', 'practice.js']) {
  copyFileSync(new URL(`../${previous}/${file}`, folder), new URL(file, folder));
}
entries.unshift({id, rust, note: note.trim()});
const temp = new URL('editions.js.tmp', manifest);
const rows = entries.map(entry => '  ' + JSON.stringify(entry)).join(',\n');
writeFileSync(temp, `const editions = [\n${rows}\n];\n`, {flag: 'wx'});
renameSync(temp, manifest);
console.log(`Edit editions/${id}/, lalu jalankan node check.mjs sebelum menerbitkan situs.`);
