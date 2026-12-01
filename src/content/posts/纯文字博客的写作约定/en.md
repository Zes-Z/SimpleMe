---
title: Writing conventions for a text-only blog
date: 2026-11-29
category: 笔记
tags: [Astro, Markdown, 排版]
description: How this site organizes .md files and supports basic formatting.
pinned: 0
draft: false
---

To keep things light and focused, this blog is built around `.md` files: no image hosting, covers, complicated comments, or external plugins.

## Directories and files

Posts live under `src/content/posts/`. Each article has its own directory containing `zh.md`, `en.md`, and `ja.md` for Chinese, English, and Japanese. Article directories can also be nested inside topic directories.

The about and friends pages follow the same structure. Friend-card data is stored in `src/content/friends.json`:

```text
src/content/
├── about/
│   ├── en.md
│   ├── ja.md
│   └── zh.md
├── friends/
│   ├── en.md
│   ├── ja.md
│   └── zh.md
├── posts/
│   ├── Markdown写作指北/
│   │   ├── en.md
│   │   ├── ja.md
│   │   ├── zh.md
│   │   └── 落日余晖.jpg
│   ├── 一个安静的下午/
│   │   ├── en.md
│   │   ├── ja.md
│   │   └── zh.md
│   └── 纯文字博客的写作约定/
│       ├── en.md
│       ├── ja.md
│       └── zh.md
└── friends.json
```

Each Markdown file owns its localized title, summary, and body; article content does not belong in the UI translation dictionary. Article URLs are generated from their directory paths relative to `src/content/posts/`. Renaming an article directory also changes its URL.

Run `pnpm new "article-name"` to create three language drafts interactively, or add `--yes` to generate templates with the default values.

### Frontmatter fields

Each post needs only basic metadata:

| Field | Purpose | Required |
| --- | --- | --- |
| `title` | Post title | Yes |
| `date` | Publication date (also accepts `pubDate` / `published`) | Recommended |
| `category` | Category, defaults to `随笔` | No |
| `tags` | Array of tags | No |
| `description` | Summary for lists and SEO | No |
| `pinned` | 0 disables pinning; 1–3 set the home-page order, up to the configured limit | No |
| `draft` | Set to `true` to keep unpublished | No |

## Common formatting

Press <kbd>⌘</kbd> + <kbd>K</kbd> or `/` to open site search at any time.

### Checklist

- [x] Content and about page powered by `.md`
- [x] Light and dark themes
- [x] Yearly archives, category filters, and a table of contents
- [ ] Keep writing

### A note

<details>
<summary>Why no images?</summary>

Without images, attention returns to sentences, rhythm, and whitespace. Building and backing up also remain a matter of handling lightweight text files.

</details>
