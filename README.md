# Blogweb-eliansun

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
