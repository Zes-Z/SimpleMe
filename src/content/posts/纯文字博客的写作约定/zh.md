---
title: 纯文字博客的写作约定
date: 2026-11-29
category: 笔记
tags: [Astro, Markdown, 排版]
description: 说明这个小站如何组织 .md 文件，以及支持的基础排版元素。
pinned: 0
draft: false
---

为了保持轻盈与专注，整座博客只围绕 `.md` 文件构建：没有图床，没有封面图，也没有复杂的评论或外部插件。

## 目录与文件组织

文章放在 `src/content/posts/` 下，每篇文章使用一个独立目录，在目录内集中维护 `zh.md`、`en.md` 和 `jp.md`，分别对应中文、英文与日文。也可以在文章目录外再按主题分组。

关于页和友链页采用相同的三语目录结构；友链卡片数据统一保存在 `src/content/friends.json` 中：

```text
src/content/
├── friends.json
├── pages/
│   ├── about/
│   │   ├── zh.md
│   │   ├── en.md
│   │   └── jp.md
│   └── friends/
│       ├── zh.md
│       ├── en.md
│       └── jp.md
└── posts/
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

每份 Markdown 自带对应语言的标题、摘要和正文，无需再到界面翻译字典中登记。文章地址由 `src/content/posts/` 下的相对目录路径自动生成；重命名文章目录时，访问地址也会随之改变。

运行 `pnpm new "文章名"` 可以交互式生成三语草稿；加上 `--yes` 则直接使用默认值生成模板。

### Frontmatter 字段

每篇文章只需提供最基础的元数据：

| 字段 | 作用 | 是否必填 |
| --- | --- | --- |
| `title` | 文章标题 | 是 |
| `date` | 发布日期（也兼容 `pubDate` / `published`） | 建议填写 |
| `category` | 分类名称，默认 `随笔` | 否 |
| `tags` | 标签数组 | 否 |
| `description` | 列表页与 SEO 摘要 | 否 |
| `pinned` | 0 不置顶；1～3 表示首页置顶顺序，上限由站点配置决定 | 否 |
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
