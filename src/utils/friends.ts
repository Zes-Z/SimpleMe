import { z } from 'astro/zod';
import friendsData from '../content/friends.json';

const requiredText = z.string().trim().min(1);
const localizedText = z.union([
  requiredText,
  z.object({ zh: requiredText, en: requiredText, jp: requiredText }),
]);
const websiteUrl = z.string().url().refine(
  (value) => /^https?:\/\//i.test(value),
  '友链地址必须使用 http 或 https',
);
const avatar = z.string().refine(
  (value) => !value || /^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value),
  '头像必须使用 / 开头的站内路径或 HTTP/HTTPS 地址',
).default('');
const friendSchema = z.union([
  z.object({ name: localizedText, url: websiteUrl, description: localizedText, avatar }),
  z.object({ name: localizedText, link: websiteUrl, desc: localizedText, avatar })
    .transform(({ name, link, desc, avatar }) => ({ name, url: link, description: desc, avatar })),
]);
export const friends = z.array(friendSchema).parse(friendsData);
export const locales = ['zh', 'en', 'ja'] as const;
export type FriendLocale = typeof locales[number];
export type Friend = z.infer<typeof friendSchema>;

export function friendText(value: z.infer<typeof localizedText>, locale: FriendLocale): string {
  // The JSON uses jp; the site's HTML language code for Japanese is ja.
  return typeof value === 'string' ? value : value[locale === 'ja' ? 'jp' : locale];
}
