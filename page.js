const framework = 'https://github.com/laravel/rust-framework';
const tag = `v${edition.rust}`;
const latest = editions[0];
const url = new URLSearchParams(route);
const practice = url.has('latihan');
const chapterId = Number(url.get('bab'));
const overview = !practice && Number.isInteger(chapterId) && !!chapters[chapterId - 1];
const project = practice && projects.find(item => item.slug === url.get('latihan'));
const lessonPage = !practice && !overview;
const current = practice ? project : overview ? null : lessons.find(item => item.slug === url.get('materi')) || lessons[0];
const collection = practice ? projects : lessons;
const index = collection.indexOf(current);
const {slug, minutes, intro, sections, task, quiz, sources} = current || {};
const chapter = overview ? chapterId : current?.chapter;
const [group, , level] = practice ? ['Latihan mandiri', 'code', project?.level] : chapters[chapter - 1];
const title = current?.title || group;
const href = item => editionHref(item.chapter ? `?materi=${item.slug}` : `?latihan=${item.slug}`);
const identifier = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const next = current && collection[index + 1];
const prev = current && collection[index - 1];
const currentRoute = practice ? (project ? '?latihan=' + slug : '?latihan') : overview ? '?bab=' + chapter : '?materi=' + slug;
const missing = (url.get('materi') && lessonPage && slug !== url.get('materi')) ||
  (practice && url.get('latihan') && !project) || (!practice && url.has('bab') && !overview);

function editionHref(path, id = versionPath) {
  if (!pathsByVersion) return path + '&versi=' + id;
  const pages = pathsByVersion[id];
  const key = path.slice(1);
  if (Object.hasOwn(pages, key)) return root + pages[key];
  return root + pages[key.startsWith('latihan') ? 'latihan' : 'materi=pengenalan'] + '?absen=1';
}
