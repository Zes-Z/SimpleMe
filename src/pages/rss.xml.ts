import { withBase } from '../utils/url';
import type { APIRoute } from 'astro';
import { siteConfig } from '../../SiteConfig';
import { getPublishedPosts, postDate } from '../utils/posts';

const escapeXml = (str: string) =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://example.com';
  const posts = await getPublishedPosts();

  const items = posts
    .map((post) => {
      const link = `${origin}${withBase(`/posts/${post.id}/`)}`;
      const pubDate = postDate(post).toUTCString();
      const desc = escapeXml(post.data.description ?? '');
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid>${escapeXml(link)}</guid>
      ${postDate(post).getTime() !== 0 ? `<pubDate>${pubDate}</pubDate>` : ''}
      <description>${desc}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <description>${escapeXml(siteConfig.description)}</description>
    <link>${escapeXml(origin + withBase('/'))}</link>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
