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
