To keep things light and focused, this blog is built around `.md` files: no image hosting, covers, complicated comments, or external plugins.

## Directories and files

All posts live under `src/content/posts/`. They can sit directly in that directory or in topic subdirectories (this post, for example, is in `notes/`):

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

### Frontmatter fields

Each post needs only basic metadata:

| Field | Purpose | Required |
| --- | --- | --- |
| `title` | Post title | Yes |
| `date` | Publication date (also accepts `pubDate` / `published`) | Recommended |
| `category` | Category, defaults to `随笔` | No |
| `tags` | Array of tags | No |
| `description` | Summary for lists and SEO | No |
| `pinned` | Pin to the home page | No |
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
