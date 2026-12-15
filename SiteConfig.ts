export interface NavItem {
  label: string;
  href: string;
}

export interface LinkItem {
  label: string;
  href: string;
  /** 图标 ID 对应 public/icon/sidebar.svg 中的 symbol */
  icon?: string;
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
    title: '写给某人的纯文字角落。',
    description: {
      zh: '没有图片和复杂的组件。只有静静等待读者的 Markdown 文件，按时间静静排列。',
      en: 'No images or complex components. Just Markdown files in chronological order, quietly waiting to be read.',
      ja: '画像も複雑なコンポーネントもありません。時系列に並んだ Markdown ファイルが、静かに読者を待っています。',
    },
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
    { label: '友链', href: '/friends/' },
    { label: '归档', href: '/archive/' },
    { label: '关于', href: '/about/' },
    { label: '资源', href: '/links/' },
    { label: '简历', href: '/resume/' },
  ] satisfies NavItem[],

  /** 简历 PDF：文件放在 public/ 下，路径相对于站点根目录 */
  resume: {
    file: '/郑在时 cv.pdf',
    downloadName: '郑在时 cv.pdf',
  },

  /** 侧边栏底部文字/图标链接 */
  links: [
    { label: 'Main site', href: 'https://zs4u.pages.dev', icon: 'home', external: true },
    { label: 'GitHub', href: 'https://github.com/Zes-Z', icon: 'github', external: true },
    {label: '小红书',href: 'https://www.xiaohongshu.com/user/profile/5e5cd2a5000000000100171d',icon: 'xiaohongshu',external: true,},
    { label: 'Email', href: 'mailto:zzs234@yeah.net', icon: 'email' },
    { label: 'RSS', href: '/rss.xml', icon: 'rss' },
  ] satisfies LinkItem[],

  /** 页脚文案 */
  footer: 'Only Markdown, only u.',
};
