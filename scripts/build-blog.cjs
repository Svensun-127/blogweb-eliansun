// Generate static entry points so shared blog URLs work without server rewrites.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const posts = require('../js/nav.js');

const root = path.resolve(__dirname, '..');
const homeFile = path.join(root, 'index.html');
const navFile = path.join(root, 'js', 'nav.js');
const home = fs.readFileSync(homeFile, 'utf8');
const source = fs.readFileSync(navFile, 'utf8');
const newline = source.includes('\r\n') ? '\r\n' : '\n';
let updated = source;
const pages = new Map([['', null]]);

if (!home.includes('<base href="./">') || !home.includes('<title>Elian</title>')) {
  throw new Error('The home page base or title changed. Update the blog template replacements.');
}

// Reserve published addresses before assigning any new ones.
for (const [id, { slug }] of Object.entries(posts)) {
  if (slug === undefined) continue;
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || pages.has(slug)) {
    throw new Error(`Invalid or duplicate blog slug: ${slug}`);
  }
  pages.set(slug, id);
}

for (const [id, post] of Object.entries(posts)) {
  if (post.slug !== undefined) continue;
  if (!/^[1-9]\d*$/.test(id)) throw new Error('Expected a numeric blog ID: ' + id);

  let stem = post.en.title.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 72).replace(/^-|-$/g, '');
  if (!stem || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(stem)) stem = 'post-' + id;

  let slug = stem;
  let attempt = 0;
  while (pages.has(slug) || fs.existsSync(path.join(root, 'blog', slug))) {
    attempt++;
    slug = stem + '-' + id + (attempt > 1 ? '-' + attempt : '');
  }

  // Save once in the article record so a later title edit never changes the URL.
  const marker = new RegExp("^([ \\t]*)['\"]?" + id + "['\"]?[ \\t]*:[ \\t]*\\{", 'gm');
  if (updated.match(marker)?.length !== 1) throw new Error('Cannot locate unique blog entry ' + id);
  updated = updated.replace(marker, (line, indent) => line + newline + indent + "  slug: '" + slug + "',");
  pages.set(slug, id);
  console.log('New permalink: /blog/' + slug + '/');
}

// Invalidate cached article data on every content change, regardless of checkout line endings.
const version = createHash('sha256').update(updated.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
const template = home.replace(/js\/nav\.js\?v=[\w-]+/, 'js/nav.js?v=' + version);
if (updated !== source) fs.writeFileSync(navFile, updated);
if (template !== home) fs.writeFileSync(homeFile, template);

for (const [slug, id] of pages) {
  const post = posts[id];
  const title = post ? post.en.title : 'Blog';
  const directory = path.join(root, 'blog', slug);
  const base = slug ? '../../' : '../';
  const escaped = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  let html = template
    .replace('<base href="./">', `<base href="${base}">`)
    .replace('<body>', slug ? '<body class="is-reading">' : '<body>')
    .replace('<title>Elian</title>', () => `<title>${escaped} | Elian</title>`);
  if (post?.markdown) {
    const renderMarkdown = require('./render-markdown.cjs');
    const articles = ['en', 'zh'].map(lang => renderMarkdown(id, lang, post[lang])).join('\n');
    const css = fs.readFileSync(path.join(root, 'css/markdown.css'), 'utf8');
    const revision = createHash('sha256').update(css.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
    html = html
      .replace('</head>', '  <link rel="stylesheet" href="css/markdown.css?v=' + revision + '">\n</head>')
      .replace('id="page-thoughts" class="page"', 'id="page-thoughts" class="page visible"')
      .replace('class="thoughts-list-view"', 'class="thoughts-list-view" style="display:none"')
      .replace('id="thought-detail-view" style="display:none"', 'id="thought-detail-view"')
      .replace('<article class="thought-detail-article">', () => articles + '\n            <article class="thought-detail-article" hidden>');
  }
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'index.html'), html);
}

console.log(`Generated the blog index and ${pages.size - 1} article pages.`);
