// Render trusted local article files at build time, with raw HTML disabled.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const tools = process.env.ELIAN_BLOG_TOOLS || 'D:/Apps/elian-blog';
const MarkdownIt = createRequire(path.resolve(tools, 'package.json'))('markdown-it');
const md = new MarkdownIt({ html: false });
const escape = md.utils.escapeHtml;

md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const name = token.attrGet('src');
  if (!/^[\w.-]+\.(png|jpe?g|webp|gif)$/i.test(name) || !fs.existsSync(path.join(env.directory, name))) {
    throw new Error('Invalid or missing article image: ' + name);
  }
  const src = 'assets/articles/' + env.id + '/' + name;
  const alt = token.content === 'alt text' ? env.imageAlt : renderer.renderInlineAsText(token.children, options, env);
  const caption = env.captions?.[name];
  const link = `<a class="article-image" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${escape(alt || '')}" decoding="async"></a>`;
  return caption ? link + `<span class="image-caption">${escape(caption)}</span>` : link;
};

module.exports = function renderMarkdown(id, lang, content) {
  const directory = path.resolve(__dirname, '../assets/articles', id);
  const source = fs.readFileSync(path.join(directory, lang + '.md'), 'utf8')
    .replace(/^\uFEFF?#[ \t]+[^\r\n]+/, '')
    .replace(/^(#{2,6} .+?) --- /gm, '$1——');
  const body = md.render(source, { directory, id, imageAlt: content.imageAlt, captions: content.captions });
  const locale = lang === 'zh' ? 'zh-CN' : 'en';
  const title = escape(content.title).replace(/——(.+)$/, '<span class="article-subtitle">——$1</span>');
  return `<article class="markdown-article" data-thought-id="${id}" data-markdown-lang="${lang}" lang="${locale}"${lang === 'en' ? '' : ' hidden'}>
<h1 class="thought-title">${title}</h1>
${body}</article>`;
};
