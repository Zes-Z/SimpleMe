import { getEntry, render } from 'astro:content';

/** Each page owns its translated metadata and body, with Chinese as the fallback. */
export async function getPageTranslations(name: string) {
  const page = await getEntry('pages', `${name}/zh`);
  if (!page) throw new Error(`缺少默认页面：src/content/pages/${name}/zh.md`);
  const variants = await Promise.all((['zh', 'en', 'jp'] as const).map(async language => {
    const entry = language === 'zh' ? page : await getEntry('pages', `${name}/${language}`) ?? page;
    return {
      locale: language === 'jp' ? 'ja' as const : language,
      entry,
      ...await render(entry),
    };
  }));
  return { page, variants };
}
