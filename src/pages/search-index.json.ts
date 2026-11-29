import { withBase } from '../utils/url';
import type { APIRoute } from 'astro';
import { formatDate, getPublishedPosts, postDate, stripMarkdown } from '../utils/posts';

const translations = import.meta.glob('../i18n/{en,ja}/posts/**/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  const payload = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description ?? '',
    category: post.data.category || '随笔',
    tags: post.data.tags,
    date: formatDate(postDate(post), 'dot'),
    href: withBase(`/posts/${post.id}/`),
    body: stripMarkdown(post.body ?? '').slice(0, 600),
    bodyEn: stripMarkdown(translations[`../i18n/en/posts/${post.id}.md`] ?? post.body ?? '').slice(0, 600),
    bodyJa: stripMarkdown(translations[`../i18n/ja/posts/${post.id}.md`] ?? post.body ?? '').slice(0, 600),
  }));

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
