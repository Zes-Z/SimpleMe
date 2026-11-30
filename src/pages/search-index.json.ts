import { withBase } from '../utils/url';
import type { APIRoute } from 'astro';
import { formatDate, getPublishedPosts, postDate, stripMarkdown, postLocales, localizedPost } from '../utils/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const payload = posts.map(post => {
    const translations = Object.fromEntries(postLocales.map(locale => {
      const entry = localizedPost(post, locale);
      return [locale, {
        title: entry.data.title,
        description: entry.data.description ?? '',
        category: entry.data.category,
        tags: entry.data.tags,
        body: stripMarkdown(entry.body ?? ''),
      }];
    }));
    return {
      date: formatDate(postDate(post), 'dot'),
      href: withBase(`/posts/${post.id}/`),
      translations,
    };
  });
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
