import { z } from 'astro/zod';
import friendsData from '../content/friends.json';

const localizedText = z.union([
  z.string().trim().min(1),
  z.object({
    zh: z.string().trim().min(1),
    en: z.string().trim().min(1),
    ja: z.string().trim().min(1),
  }),
]);

const friendSchema = z.object({
  name: localizedText,
  url: z.string().url().refine(
    (value) => /^https?:\/\//i.test(value),
    '友链地址必须使用 http 或 https',
  ),
  description: localizedText,
});

export const friends = z.array(friendSchema).parse(friendsData);
export const locales = ['zh', 'en', 'ja'] as const;
export type FriendLocale = typeof locales[number];
export type Friend = z.infer<typeof friendSchema>;

export function friendText(value: z.infer<typeof localizedText>, locale: FriendLocale): string {
  return typeof value === 'string' ? value : value[locale];
}
