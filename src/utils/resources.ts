import { z } from 'astro/zod';
import entries from '../content/links.json';

const text = z.string().trim().min(1);
const localizedText = z.union([text, z.object({ zh: text, en: text.optional(), ja: text.optional() })]);

// Omitted or blank artwork uses the section fallback. Only serve images from public/.
const localImage = z.string().trim()
  .refine(value => !value || (/^\/(?!\/)[^?#\\]+\.(?:svg|png|jpe?g|webp|avif|gif|ico)$/i.test(value)
    && !value.split('/').includes('..')), '图片应为 public 中以 / 开头的本地图片路径')
  .transform(value => value || undefined).optional();

const resourceSchema = z.object({
  label: localizedText,
  order: z.number().int().optional(),
  pinned: z.boolean().default(false),
  icon: localImage,
  iconScale: z.number().min(1).max(2).optional(),
  cover: localImage,
  href: text.refine(href =>
    /^(?:\/|https?:\/\/)/i.test(href) && URL.canParse(href, 'https://example.org'),
    '资源地址应为 HTTP/HTTPS 网址或以 / 开头的站内路径',
  ),
  description: localizedText.optional(),
});

const resourceSectionSchema = z.object({
  title: localizedText,
  kind: z.enum(['links', 'projects']).default('links'),
  description: localizedText.optional(),
  empty: localizedText.optional(),
  // Array.sort is stable: equal priorities retain their order within the JSON section.
  items: z.array(resourceSchema).transform(items => items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.order === b.order) return 0;
    return (a.order ?? Infinity) - (b.order ?? Infinity);
  })),
});

export const resourceSections = z.array(resourceSectionSchema).parse(entries);
export const resources = resourceSections.flatMap(section => section.items);
export type ResourceLink = z.infer<typeof resourceSchema>;
export type ResourceSection = z.infer<typeof resourceSectionSchema>;
export type ResourceText = z.infer<typeof localizedText>;

/** Return localized string for the requested UI locale, falling back to Chinese. */
export const textFor = (value: ResourceText, lang: SimpleMeLanguage) =>
  typeof value === 'string' ? value : value[lang] ?? value.zh;
