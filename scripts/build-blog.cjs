// Generate static entry points so shared blog URLs work without server rewrites.
const fs = require('node:fs');
const path = require('node:path');
const posts = require('../js/nav.js');

const root = path.resolve(__dirname, '..');
const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pages = new Map([['', 'Blog']]);

if (!template.includes('<base href="./">') || !template.includes('<title>Elian</title>')) {
  throw new Error('The home page base or title changed. Update the blog template replacements.');
}

for (const { slug, en } of Object.values(posts)) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || pages.has(slug)) {
    throw new Error(`Invalid or duplicate blog slug: ${slug}`);
  }
  pages.set(slug, en.title);
}

for (const [slug, title] of pages) {
  const directory = path.join(root, 'blog', slug);
  const base = slug ? '../../' : '../';
  const escaped = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const html = template
    .replace('<base href="./">', `<base href="${base}">`)
    .replace('<body>', slug ? '<body class="is-reading">' : '<body>')
    .replace('<title>Elian</title>', () => `<title>${escaped} | Elian</title>`);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'index.html'), html);
}

console.log(`Generated the blog index and ${pages.size - 1} article pages.`);
