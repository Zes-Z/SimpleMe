import { z } from 'astro/zod';
import entries from '../content/links.json';

const text = z.string().trim().min(1);
const localizedText = z.union([text, z.object({ zh: text, en: text.optional(), ja: text.optional() })]);
const resourceSchema = z.object({
  label: localizedText,
  href: text.refine(href =>
    /^(?:\/|https?:\/\/)/i.test(href) && URL.canParse(href, 'https://example.org'),
    '资源地址应为 HTTP/HTTPS 网址或以 / 开头的站内路径',
  ),
  description: localizedText.optional(),
});

export const resources = z.array(resourceSchema).parse(entries);
export type ResourceLink = z.infer<typeof resourceSchema>;
export type ResourceText = z.infer<typeof localizedText>;
