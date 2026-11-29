---
title: 纯文字博客的写作约定
date: 2026-11-29
category: 笔记
tags: [Astro, Markdown, 排版]
description: 说明这个小站如何组织 .md 文件，以及支持的基础排版元素。
---

为了保持轻盈与专注，整座博客只围绕 `.md` 文件构建：没有图床，没有封面图，也没有复杂的评论或外部插件。

## 目录与文件组织

所有文章都放在 `src/content/posts/` 下，既可以直接平铺，也可以按主题建子目录（例如这篇就在 `notes/` 目录下）：

```text
src/content/
├── pages/
│   └── about.md
└── posts/
    ├── hello.md
    ├── a-quiet-day.md
    └── notes/
        └── markdown-guide.md
```

### Frontmatter 字段

每篇文章只需提供最基础的元数据：

| 字段 | 作用 | 是否必填 |
| --- | --- | --- |
| `title` | 文章标题 | 是 |
| `date` | 发布日期（也兼容 `pubDate` / `published`） | 建议填写 |
| `category` | 分类名称，默认 `随笔` | 否 |
| `tags` | 标签数组 | 否 |
| `description` | 列表页与 SEO 摘要 | 否 |
| `pinned` | 是否在首页置顶 | 否 |
| `draft` | 设为 `true` 时不发布 | 否 |

## 常用排版测试

可以用快捷键 <kbd>⌘</kbd> + <kbd>K</kbd> 或 `/` 随时呼出全站搜索。

### 任务清单

- [x] 纯 `.md` 驱动内容与关于页
- [x] 明暗双主题（温润纸感 × 鼠尾草绿）
- [x] 年份归档、分类筛选与文章目录
- [ ] 持续写下新的文字

### 折叠笔记

<details>
<summary>为什么选择不放图片？</summary>

去掉图片以后，注意力会自然回到句子、节奏和留白本身；构建和备份也只是一堆轻巧的纯文本。

</details>
