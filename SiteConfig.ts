export interface NavItem {
  label: string;
  href: string;
}

export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export const siteConfig = {
  /** 站点名称 */
  name: 'SimpleMe',
  /** 站点副标题 / 侧边栏简短签名 */
  tagline: '念来者之可追。',
  /** 站点描述（用于 SEO meta） */
  description: '一个只保留 Markdown 文字与安静阅读体验的极简个人博客。',
  /** 作者 */
  author: 'Zes',
  /** 建站年份 */
  since: '2026',
  /** 浅色背景色：0–255 对应色相环，默认 170 为浅蓝；不改变按钮色与深色配色。 */
  theme: {
    lightBackgroundHue: 170,
  },

  /** 首页欢迎区文案 */
  hero: {
    eyebrow: 'PERSONAL NOTES · TEXT ONLY',
    title: '写给自己的纯文字角落。',
    description:
      '没有封面图，也没有复杂的组件。只有普通的 Markdown 文件，按时间静静排列，打开就能读。',
  },
  /** 首页：置顶顺序范围为 1～pinnedCount，postCount 含置顶文章 */
  home: {
    pinnedCount: 3,
    postCount: 6,
  },

  /** 多少天内的文章显示 NEW 标记（0 表示关闭） */
  newPostDays: 14,

  /** 左侧主导航 */
  nav: [
    { label: '首页', href: '/' },
    { label: '归档', href: '/archive/' },
    { label: '关于', href: '/about/' },
    { label: '友链', href: '/friends/' },
    { label: '简历', href: '/resume/' },
  ] satisfies NavItem[],

  /** 简历 PDF：文件放在 public/ 下，路径相对于站点根目录 */
  resume: {
    file: '/郑在时 cv.pdf',
    downloadName: '郑在时 cv.pdf',
  },

  /** 侧边栏底部文字/图标链接 */
  links: [
    { label: 'GitHub', href: 'https://github.com/Zes-Z', external: true },
    { label: 'Email', href: 'mailto:zzs234@yeah.net' },
    { label: 'RSS', href: '/rss.xml' },
  ] satisfies LinkItem[],

  /** 页脚文案 */
  footer: 'Only Markdown, nothing extra.',
};
