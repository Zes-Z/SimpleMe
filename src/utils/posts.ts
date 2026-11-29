import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig } from '../../SiteConfig';

export type PostEntry = CollectionEntry<'posts'>;

/** 兼容 date / pubDate / published 三种常见的 Markdown frontmatter 日期字段 */
export function postDate(post: PostEntry): Date {
  return post.data.date ?? post.data.pubDate ?? post.data.published ?? new Date(0);
}

/** 获取所有已发布文章（按日期降序，置顶文章可选优先） */
export async function getPublishedPosts(options?: { pinnedFirst?: boolean }): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);

  return posts.sort((a, b) => {
    if (options?.pinnedFirst) {
      if (a.data.pinned !== b.data.pinned) {
        return a.data.pinned ? -1 : 1;
      }
    }
    return postDate(b).getTime() - postDate(a).getTime();
  });
}

/** 格式化日期：2026.11.29 / 2026-11-29 / 2026年11月29日 */
export function formatDate(date: Date, style: 'dot' | 'iso' | 'long' | 'short' = 'dot'): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  if (style === 'iso') return `${y}-${m}-${d}`;
  if (style === 'short') return `${m}-${d}`;
  if (style === 'long') return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`;
  return `${y}.${m}.${d}`;
}

/** 判断是否为近期新文章 */
export function isNewPost(post: PostEntry): boolean {
  if (siteConfig.newPostDays <= 0 || post.data.draft) return false;
  const diffDays = (Date.now() - postDate(post).getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= siteConfig.newPostDays;
}

/** 统计字数与预计阅读分钟数（支持中英文混排） */
export function readingStats(body?: string): { words: number; minutes: number } {
  if (!body) return { words: 0, minutes: 1 };
  const clean = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_\-\[\]()!]/g, ' ');
  const cjk = (clean.match(/[\u4e00-\u9fff\u3040-\u30ff]/g) ?? []).length;
  const latin = (clean.replace(/[\u4e00-\u9fff\u3040-\u30ff]/g, ' ').match(/\b\w+\b/g) ?? []).length;
  const words = cjk + latin;
  const minutes = Math.max(1, Math.ceil(cjk / 350 + latin / 200));
  return { words, minutes };
}

/** 统计所有分类及数量（按文章数降序） */
export function getCategories(posts: PostEntry[]): [string, number][] {
  const map = new Map<string, number>();
  for (const post of posts) {
    const category = post.data.category || '随笔';
    map.set(category, (map.get(category) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/** 统计所有标签及数量（按文章数降序） */
export function getTags(posts: PostEntry[]): [string, number][] {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/** 按年份分组文章（年份降序） */
export function groupPostsByYear(posts: PostEntry[]): { year: number; posts: PostEntry[] }[] {
  const map = new Map<number, PostEntry[]>();
  for (const post of posts) {
    const year = postDate(post).getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, posts: items }));
}

/** 获取上一篇（较新）与下一篇（较旧）文章 */
export function getAdjacentPosts(
  posts: PostEntry[],
  currentId: string,
): { prev?: PostEntry; next?: PostEntry } {
  const idx = posts.findIndex((p) => p.id === currentId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? posts[idx - 1] : undefined,
    next: idx < posts.length - 1 ? posts[idx + 1] : undefined,
  };
}

/** 将 Markdown 转为纯文本摘要（用于全文搜索索引） */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[>*_~|\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
