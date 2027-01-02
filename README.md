# SimpleMe

一个只展示头像和 Markdown 文章的极简 Astro 博客。首页和文章页均静态生成，站内链接使用 Astro ClientRouter 顺滑切换。

## 开始

```bash
pnpm install
pnpm dev
```

访问终端输出的本地地址。运行 `pnpm build` 生成 `dist/`，可部署到任意静态托管服务。

## 修改内容

- 站点名字、介绍、导航与主题配置：根目录的 `SiteConfig.ts`
- 左上角主头像：`public/avatar.jpg`；友链头像放在 `public/avatar/`，由 `src/content/friends.json` 对应朋友的 `avatar` 字段引用。
- 文章：每篇文章使用一个目录，三个语言版本放在同一目录中：

```text
src/content/posts/
├── 欢迎/
│   ├── zh.md
│   ├── en.md
│   └── ja.md
├── 安静的一天/
│   ├── zh.md
│   ├── en.md
│   └── ja.md
└── 纯文字博客的写作约定/
    ├── zh.md
    ├── en.md
    └── ja.md
```

每份 Markdown 自带该语言的 `title`、`description` 和正文。日期、分类标识、标签、置顶状态建议在译稿间保持一致：

```yaml
---
title: 文章标题
date: 2026-11-26
description: 一句简介
category: 随笔
tags: [写作]
pinned: 0
draft: false
---
```

文章地址由 `src/content/posts/` 下的相对目录路径生成，重命名目录会改变文章地址。语言由文件名识别，不再从全局界面字典读取文章标题和摘要。首页、归档、分类列表、相邻文章、搜索和文章页均读取对应译稿，RSS 使用中文稿。一组译稿只计为一篇文章。

每篇文章必须有 `zh.md`；缺失或设置为草稿的英日译稿回退到中文稿。中文稿设为 `draft: true` 时整篇文章不发布。新增文章只需添加目录与 Markdown 文件，无需修改语言字典。

## 友链

在 `src/content/friends.json` 数组中添加条目，页面会按数组顺序生成文字卡片：

```json
[
  {
    "name": "朋友的站点",
    "link": "https://example.com/",
    "desc": {
      "zh": "一句话介绍这个站点。",
      "en": "A short introduction to the site.",
      "ja": "サイトの短い紹介文。"
    }
  }
]
```

`name` 和 `desc` 都可以使用普通字符串（所有语言显示相同内容），也可以使用包含 `zh`、`en`、`ja` 的对象。`link` 必须是完整的 HTTP/HTTPS 地址。构建时会检查这些字段。没有条目时显示空状态。

友链页的三语标题、摘要、开场介绍（`intro`）与交换说明集中在 `src/content/friends/{zh,en,ja}.md`，卡片信息来自 `src/content/friends.json`。关于页采用相同结构：`src/content/about/{zh,en,ja}.md`。每页必须有 `zh.md`，缺少英日译稿时回退至中文。修改内容无需更新 UI 翻译字典，重新构建并部署即可生效。

友链卡片组件位于 `src/components/FriendCard.astro`，使用 Astro 和原生 CSS；数据校验与语言字段读取位于 `src/utils/friends.ts`。

JSON 仅存放友链条目，不设置分组标题与简介；页面题头由 Markdown 的元数据提供。每项使用 `name`、`desc`、`link` 和可选的 `avatar`，语言键为 `zh/en/ja`。

页头的朋友数量只取第一区的朋友卡片数；下面交换链接说明里的网址不参与计数。

例如 `avatar: "/avatar/name.jpg"` 对应 `public/avatar/name.jpg`。头像留空或加载失败时显示站名首字母，本地头像路径会自动适配 GitHub Pages 的 `/SimpleMe/` 前缀。

## 资源

在 `src/content/links.json` 中按展示顺序配置资源分区。每个分区包含 `title`（分区标题）、可选的 `description` / `empty`，以及 `items` 数组；每项填写 `label` 和 `href`，可选填 `description`。文案都可以用字符串或三语对象，缺少英日译文时显示中文。链接支持 HTTP/HTTPS 网址和以 `/` 开头的站内路径。

分区按数组顺序显示：依次为 VibeCoding 项目、网络资源、数理、编程、web（前端资源）。各分区内的每个条目都可设 `"pinned": true` 置顶，也可设连续整数 `"order": 1`、`"order": 2`、`"order": 3`… 排序。先显示置顶项；在各自组内，数字越小越靠前，没有 `order` 的排在有编号的后面。排序值相同或都没有编号时，保持 JSON 中的先后顺序。

项目分区设置 `"kind": "projects"`。在 `href` 中保留仓库地址，有展示网站时另填 `website`。卡片显示的域名和“访问资源”按钮优先使用 `website`，省略或留空时使用 `href`。其他分区始终使用 `href`。

项目图标和封面可放入 `public/resources/projects/`，路径不含 `public` 或部署前缀。

```json
{
  "label": "ZsPlayer",
  "href": "https://github.com/Zes-Z/zsplayer",
  "website": "https://zes-z.github.io/zsplayer/",
  "icon": "/resources/projects/zsplayer.svg",
  "cover": "/resources/projects/zsplayer-cover.webp"
}
```

`icon` 显示在卡片标题旁，`cover` 在展开后显示完整贴图。仅设置 `cover` 时也会用它作为缩略图。图标默认等比适配；如果应用图标自带透明边距，可按需设 `"iconScale": 1.2`（1 到 2 倍，只影响卡片缩略图，不改原文件或封面）。支持本地 SVG、PNG、JPEG、WebP、AVIF、GIF 和 ICO。资源的 `icon` 也可直接填官网的 HTTPS 图标地址（浏览器按需请求，不发送页面来源）；`cover` 仍只支持本地图片。未配置图标或图片加载失败时，项目显示文件夹，普通链接仍显示书签。

页面的三语主标题、摘要和默认空列表提示在 `src/pages/links.astro` 中维护。

## 简历

侧栏的「06 简历」对应 `/resume/`，提供页内 PDF 预览、新标签页查看和下载。简历文件放在 `public/` 下，在 `SiteConfig.ts` 的 `resume.file` 配置访问路径、`resume.downloadName` 配置下载文件名。默认使用 `public/郑在时 cv.pdf`，中英日界面共用同一份 PDF。简历预览使用 PDF.js 按内容区宽度绘制，完整显示每页；没有内层滚动容器，纵向浏览使用网站本身的滚动区域。查看与下载按钮仍打开原始 PDF。

界面翻译字典位于 `src/scripts/language.js`，由 `src/components/Language.astro` 内联加载，在页面首次绘制前应用语言。

## 头像彩蛋

头像彩蛋的三语正文放在 `public/about-zes/{zh,en,ja}.md`。长按头像 800 毫秒，或在 900 毫秒内连续点击三次，即可打开阅读浮层；Escape、关闭按钮或点击浮层外侧可关闭。正文和 Markdown 解析器只在触发后加载，不加入文章集合、归档、搜索或 RSS，也不生成独立 HTML 页面。点击站点名称仍返回首页。

彩蛋正文可以直接使用 Markdown（可选的 YAML 题头不会显示），图片可以放在同一目录并使用相对路径。浮层内可切换语言，空文件显示待写提示，加载失败提供重试。触发和展示逻辑位于 `src/components/AuthorEasterEgg.astro`，解析逻辑位于 `src/scripts/author-markdown.ts`。

每次打开都会重新校验 Markdown 文件。首篇显示后才预载另两种语言；切换时旧正文保留到译文就绪，并保持相对阅读位置。关闭后释放这次的缓存，下次打开能读到更新后的稿件。开发环境将 `micromark` 加入 Vite 的 `optimizeDeps.include`，处理其 CommonJS 依赖；解析器仍只在浏览器触发彩蛋时加载。

## 音乐

右侧内容区右上角使用 ZsPlayer，宿主布局与主题、语言同步在 `src/components/MusicPlayer.astro` 中维护。播放器通过 Astro 的 `transition:persist` 在站内切页时保留。

音频放在 `public/music/`，可按子目录划分歌单。`pnpm dev` 和 `pnpm build` 会先扫描歌曲、更新 `public/music/data.json`；运行中增删歌曲后可执行 `pnpm exec zsply cre`。空曲库显示“暂无歌曲”。

本地组件包保存在 `vendor/zsplayer-0.1.0.tgz` 并由依赖锁文件固定，部署不依赖相邻的 ZsPlayer 开发目录。升级时建议使用新版本号和新包名，再通过 `pnpm add ./vendor/新包名.tgz` 更新依赖。若覆盖同名包，核对包内容后运行 `pnpm install --update-checksums` 同步校验值，并将压缩包与 `pnpm-lock.yaml` 一起提交。CI 保留 `pnpm install --frozen-lockfile`，无需关闭完整性校验。

## 新建文章

```bash
pnpm new "文章名"
pnpm new "notes/文章名"
pnpm new "文章名" --yes
```

交互流程参照 Zes4U：填写英日标题、选择或新建分类、填写标签和三语简介、选择草稿状态，随后一次生成 `zh.md/en.md/ja.md`。日期按北京时间自动填写，默认 `draft: false`、`pinned: 0`，文章地址由目录路径生成。`--yes` 跳过提问、创建默认模板，英日标题暂用文章名，需自行填写译文。已有目录会报错，不会覆盖文件。运行 `pnpm new --help` 查看说明。

首页数量配置位于 `SiteConfig.ts` 的 `home`：`pinnedCount`（默认 3）控制置顶数量和顺序范围，`postCount`（默认 6）控制首页文章总数，包含置顶文章。中文稿的 `pinned: 0` 不置顶，`1`、`2`、`3` 依次排序；同一数字按发布日期排序，超过置顶数量的文章进入普通文章排序。

新建 Markdown 的格式在 `cli/new.mjs` 的 `frontmatter` 和 `body` 中自定义。日期按北京时间自动填写，简介默认留空，标签默认 `[生活, Markdown]`。分类递归读取已有文章的 `zh.md`，去重后按使用次数、最近文章日期排序；`0. 新建` 后面依次列出已有分类，分类名称不能为空。`--yes` 使用列表中的第一个分类；尚无分类时需要使用交互模式新建分类。模板预置空标题和分隔线。

## 浅色背景色

`SiteConfig.ts` 中的 `theme.lightBackgroundHue` 设置浅色背景的默认色相（0–255，默认 170 为原来的浅蓝色）。浅色模式下点击侧栏调色盘，拖动色条会同步改变整页渐变、正文面板、侧栏、卡片与悬停底色；按钮和链接仍使用原有强调色。支持恢复默认，并在本机浏览器中保存选择，刷新、站内切页后保留。移动端展开菜单后可使用，深色模式配色不变。
