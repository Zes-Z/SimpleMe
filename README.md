# SimpleMe

一个只展示头像和 Markdown 文章的极简 Astro 博客。首页和文章页均静态生成，站内链接使用 Astro ClientRouter 顺滑切换。

## 开始

```bash
pnpm install
pnpm dev
```

访问终端输出的本地地址。运行 `pnpm build` 生成 `dist/`，可部署到任意静态托管服务。

## 修改内容

- 站点名字、介绍和头像列表：`src/site.ts`
- 头像图片：`public/avatars/`；替换图片后同步修改 `src/site.ts` 的路径和替代文字
- 文章：每篇文章使用一个目录，三个语言版本放在同一目录中：

```text
src/content/posts/
├── 欢迎/
│   ├── zh.md
│   ├── en.md
│   └── jp.md
├── 安静的一天/
│   ├── zh.md
│   ├── en.md
│   └── jp.md
└── 纯文字博客的写作约定/
    ├── zh.md
    ├── en.md
    └── jp.md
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
      "jp": "サイトの短い紹介文。"
    }
  }
]
```

`name` 和 `desc` 都可以使用普通字符串（所有语言显示相同内容），也可以使用包含 `zh`、`en`、`jp` 的对象。`link` 必须是完整的 HTTP/HTTPS 地址。构建时会检查这些字段。没有条目时显示空状态。

友链页的三语标题、摘要、开场介绍（`intro`）与交换说明集中在 `src/content/pages/friends/{zh,en,jp}.md`，卡片信息来自 `src/content/friends.json`。关于页采用相同结构：`src/content/pages/about/{zh,en,jp}.md`。每页必须有 `zh.md`，缺少英日译稿时回退至中文。修改内容无需更新 UI 翻译字典，重新构建并部署即可生效。

友链卡片组件位于 `src/components/FriendCard.astro`，使用 Astro 和原生 CSS；数据校验与语言字段读取位于 `src/utils/friends.ts`。

JSON 仅存放友链条目，不设置分组标题与简介；页面题头由 Markdown 的元数据提供。每项使用 `name`、`desc`、`link` 和可选的 `avatar`，语言键为 `zh/en/jp`。

例如 `avatar: "/avatar/name.jpg"` 对应 `public/avatar/name.jpg`。头像留空或加载失败时显示站名首字母，本地头像路径会自动适配 GitHub Pages 的 `/SimpleMe/` 前缀。

## 简历

侧栏的「06 简历」对应 `/resume/`，提供页内 PDF 预览、新标签页查看和下载。简历文件放在 `public/` 下，在 `SiteConfig.ts` 的 `resume.file` 配置访问路径、`resume.downloadName` 配置下载文件名。默认使用 `public/郑在时 cv.pdf`，中英日界面共用同一份 PDF。简历预览使用 PDF.js 按内容区宽度绘制，完整显示每页；没有内层滚动容器，纵向浏览使用网站本身的滚动区域。查看与下载按钮仍打开原始 PDF。

界面翻译字典位于 `src/scripts/language.js`，由 `src/components/Language.astro` 内联加载，在页面首次绘制前应用语言。

## 新建文章

```bash
pnpm new "文章名"
pnpm new "notes/文章名"
pnpm new "文章名" --yes
```

交互流程参照 Zes4U：填写英日标题、选择或新建分类、填写标签和三语简介、选择草稿状态，随后一次生成 `zh.md/en.md/jp.md`。日期按北京时间自动填写，默认 `draft: false`、`pinned: 0`，文章地址由目录路径生成。`--yes` 跳过提问、创建默认模板，英日标题暂用文章名，需自行填写译文。已有目录会报错，不会覆盖文件。运行 `pnpm new --help` 查看说明。

首页数量配置位于 `SiteConfig.ts` 的 `home`：`pinnedCount`（默认 3）控制置顶数量和顺序范围，`postCount`（默认 6）控制首页文章总数，包含置顶文章。中文稿的 `pinned: 0` 不置顶，`1`、`2`、`3` 依次排序；同一数字按发布日期排序，超过置顶数量的文章进入普通文章排序。

新建 Markdown 的格式在 `cli/new.mjs` 的 `frontmatter` 和 `body` 中自定义。日期按北京时间自动填写，分类、简介默认留空，标签默认 `[生活, Markdown]`；分类留空时页面按“随笔”显示。模板预置空标题和分隔线。
