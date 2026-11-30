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
- 文章：在 `src/content/posts/` 新建 `.md` 文件，文件名就是文章地址

文章开头需要以下字段：

```yaml
---
title: 文章标题
date: 2026-11-26
description: 一句简介
draft: false
---
```

`description` 和 `draft` 可省略。设置 `draft: true` 后，文章不会出现在首页，也不会生成文章页。仓库中的两篇文章和四张头像都是可替换的示例内容。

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

友链页标题和中文交换说明在 `src/content/pages/friends.md`，英日交换说明分别在 `src/i18n/en/pages/friends.md` 和 `src/i18n/ja/pages/friends.md`。修改后重新构建并部署即可生效。

友链卡片组件位于 `src/components/FriendCard.astro`，使用 Astro 和原生 CSS；数据校验与语言字段读取位于 `src/utils/friends.ts`。

JSON 仅存放友链条目，不设置分组标题与简介；页面题头由 Markdown 的元数据提供。每项使用 `name`、`desc`、`link` 和可选的 `avatar`，语言键为 `zh/en/jp`。

例如 `avatar: "/avatar/name.jpg"` 对应 `public/avatar/name.jpg`。头像留空或加载失败时显示站名首字母，本地头像路径会自动适配 GitHub Pages 的 `/SimpleMe/` 前缀。

## 简历

侧栏的「06 简历」对应 `/resume/`，提供页内 PDF 预览、新标签页查看和下载。简历文件放在 `public/` 下，在 `SiteConfig.ts` 的 `resume.file` 配置访问路径、`resume.downloadName` 配置下载文件名。默认使用 `public/郑在时 cv.pdf`，中英日界面共用同一份 PDF。简历预览使用 PDF.js 按内容区宽度绘制，完整显示每页；没有内层滚动容器，纵向浏览使用网站本身的滚动区域。查看与下载按钮仍打开原始 PDF。

界面翻译字典位于 `src/scripts/language.js`，由 `src/components/Language.astro` 内联加载，在页面首次绘制前应用语言。
