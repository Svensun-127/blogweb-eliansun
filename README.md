# Blogweb-eliansun

## 博客永久链接

列表地址为 `/blog/`，每篇文章的中英文版本共用 `/blog/<slug>/`。例如《自由》的地址为 `/blog/freedom/`。发布后请保留原有 `slug`，以免旧链接失效。

在 `js/nav.js` 的 `thoughtData` 中追加递增编号、日期和双语内容即可。首次生成时，脚本会将英文标题转换为短名并保存到文章的 `slug` 字段。重名时追加文章编号，标题无法转换时使用 `post-编号`。已有链接保持不变。

直接推送文章到 `main` 后，GitHub Actions 会自动补齐链接和静态页面。发布前也可以在项目根目录运行同一个脚本，让文章和生成的页面在一次提交中上线。

```cmd
node scripts\build-blog.cjs
```

脚本更新 `js/nav.js` 的短名和 `index.html` 的脚本版本号，再生成 `blog/` 下的静态入口。将这些文件随站点一起发布即可直接访问和刷新，无需配置服务器重写规则。

## Markdown 文章

将双语稿 `zh.md`、`en.md` 和图片放在 `assets/articles/<编号>/` 下。每份稿件首行可有一个一级标题，页面统一使用 `js/nav.js` 中配置的标题。新记录标记 `markdown: true`，每种语言填写 `title` 和 `excerpt`。图片使用同目录文件名，可按文件名在 `captions` 中添加译文图注。

生成脚本使用 markdown-it 将两种语言编译为静态 HTML。首次在本机生成前，在项目根目录准备工具依赖。

```cmd
if not exist D:\Apps\elian-blog mkdir D:\Apps\elian-blog
copy /y scripts\markdown\package*.json D:\Apps\elian-blog
npm ci --ignore-scripts --prefix D:/Apps/elian-blog
node scripts\build-blog.cjs
```

用 `ELIAN_BLOG_TOOLS` 可指定其他依赖目录。文章源文件、配图和生成的页面一起发布。

## Liquid Glass 按钮

站点直接发布静态文件。右上角的语言和主题切换按钮使用 [Liquid Glass UI 的官方 GlassButton](https://liquidglass.onemorethink.dev/docs/button)，源码按 [按钮 Registry](https://liquidglass.onemorethink.dev/r/button.json) 原样保存在 `scripts/liquid-glass/upstream/`，由 `buttons.jsx` 接入页面。仅更新玻璃按钮源码或适配器时需要重新生成 `js/vendor/liquid-glass.js`。

在 Windows CMD 中从项目根目录执行以下命令。依赖安装到项目目录之外。

```cmd
if not exist D:\Apps\elian-liquid-glass mkdir D:\Apps\elian-liquid-glass
copy /y scripts\liquid-glass\package*.json D:\Apps\elian-liquid-glass
npm ci --prefix D:/Apps/elian-liquid-glass
node scripts\liquid-glass\build.cjs
```

自定义依赖目录时，可通过 `ELIAN_GLASS_TOOLS` 指定构建脚本使用的目录。
