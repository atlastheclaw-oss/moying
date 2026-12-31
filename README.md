# 墨影重叠

[![西安城墙上的林墨与云中的青铜机关](assets/edition/cover.webp)](https://atlastheclaw-oss.github.io/moying/)

> 西安的夜，永远带着一层青铜色的光污染。

2046 年，灵境科技把一枚青铜碎片接入量子回溯系统。发布会现场的屏幕上，一幅墨家机关图开始旋转。四十七秒后，整栋楼陷入黑暗。

[**在线阅读**](https://atlastheclaw-oss.github.io/moying/) · [分镜速读](https://atlastheclaw-oss.github.io/moying/#comic/01) · [Markdown 插图本](墨影重叠.md) · [下载离线版](https://github.com/atlastheclaw-oss/moying/archive/refs/heads/main.zip)

## 篇章

| 篇章 | 场景 | 起始画面 |
| --- | --- | --- |
| [惊蛰](https://atlastheclaw-oss.github.io/moying/#read/01) | 01–17 | 青铜色的夜 |
| [回溯](https://atlastheclaw-oss.github.io/moying/#read/18) | 18–30 | 陆寒 |
| [崩裂](https://atlastheclaw-oss.github.io/moying/#read/31) | 31–41 | 信任 |
| [归墟](https://atlastheclaw-oss.github.io/moying/#read/42) | 42–57 | 父亲 |
| [余烬](https://atlastheclaw-oss.github.io/moying/#read/58) | 58–60 | 七年后 |

## 阅读

- 在电脑上滚动正文，左侧插图会跟着情节切换。手机竖屏时，插图嵌在段落之间。点开任一幅画可以放大浏览。
- 用方向键 ← →、左右轻扫或底部进度条切换场景。分镜速读也支持空格翻页。按 Esc 关闭弹窗或回到封面。
- 从顶栏切换全文和分镜，或用 Aa 调整字号。音效默认关闭。阅读位置和字号存放在当前浏览器中。
- 离线阅读时，解压下载的文件夹，直接打开 `index.html`。所有图片、样式和脚本都在仓库内。

## 维护

阅读网页无需安装依赖。修改内容时，使用 Node.js 运行以下命令。

```sh
npm run build
npm test
```

如需单个 HTML 文件，运行 `npm run offline`。生成的 `dist/墨影重叠.html` 包含所有阅读所需的图片和脚本，可以单独复制到其他设备。

[墨影重叠.md](墨影重叠.md) 收录正文、后记、插图及其位置。每幅图到下一幅图之间的段落构成一幕。[js/scenes.js](js/scenes.js) 提供标题、速读文案与对话。两处图片路径须一致。

[构建脚本](scripts/build.mjs) 校对顺序、篇章分界和图片，生成可直接离线加载的 `js/book.js`。修改原稿后，把生成的文件一起提交。GitHub Pages 从 `gh-pages` 根目录发布。

原版图保存在 [assets/images](assets/images/)。插图本的封面、题字和重绘场景使用内置 ImageGen 生成，另存为 [WebP](assets/edition/)，可查阅[绘图提示词](assets/edition/prompts.md)。仓库中的 `generate-images.py` 为原版图片生成脚本，阅读和构建均不会调用该脚本。
