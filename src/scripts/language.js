// @ts-check
/// <reference path="../language.d.ts" />

/** @typedef {'zh' | 'en' | 'ja'} Language */
/** @typedef {Record<string, [string, string]>} Translations */

(() => {
  if (window.__simplemeLanguage) return;
  window.__simplemeLanguage = true;
  /** @type {Language[]} */
  const languages = ['zh', 'en', 'ja'];
  /** @type {WeakMap<Node, string>} */
  const originals = new WeakMap();
  /** @type {Translations} */
  const words = {
    '这里有我的朋友':['Meet my friends','ここにいる友達'],
    '简历':['Résumé','履歴書'],
    '在线查看，或下载 PDF 保存。':['View online or download a PDF.','閲覧、または PDF をダウンロード。'],
    '在新标签页查看':['Open in a new tab','新しいタブで開く'],
    '下载 PDF':['Download PDF','PDF をダウンロード'],
    '关于这里':['About this site','このサイトについて'],
    '只用 Markdown 记录想法的小站。':['A small site for thoughts in Markdown.','Markdown で考えを記録する小さなサイト。'],
    '海内存知己，天涯若比邻。':['Friends near and far.','遠く離れていても、友はそばに。'],
    '从这里开始':['Start here','ここから始める'],
    '关于这个小站的第一篇记录。':['The first note about this little site.','この小さなサイトについての最初の記録。'],
    '一个安静的下午':['A quiet afternoon','静かな午後'],
    '一篇展示 Markdown 排版的示例文章。':['An example of Markdown formatting.','Markdown の書式を紹介するサンプル記事。'],
    '纯文字博客的写作约定':['Writing conventions for a text-only blog','テキストブログの執筆ルール'],
    '说明这个小站如何组织 .md 文件，以及支持的基础排版元素。':['How this site organizes .md files and supports basic formatting.','このサイトの .md ファイル構成と基本的な書式について。'],
    '随笔':['Notes','随筆'], '日常':['Daily life','日常'], '笔记':['Notes','ノート'],
    '生活':['Life','暮らし'], '开始':['Beginnings','はじまり'], '写作':['Writing','執筆'], '排版':['Formatting','書式'],
    '只写文字，慢慢记录。':['Just words, written slowly.','言葉だけを、ゆっくりと。'],
    '写给自己的纯文字角落。':['A quiet corner for words.','自分のための、言葉の居場所。'],
    '没有封面图，也没有复杂的组件。只有普通的 Markdown 文件，按时间静静排列，打开就能读。':['No covers or complex components. Just Markdown files, arranged in time and ready to read.','表紙も複雑な部品もなく、Markdown の文章が時系列に並ぶ場所。'],
    '最近写下':['Recent posts','最近の文章'], '查看全部 →':['View all →','すべて見る →'],
    '文章归档':['Archive','記事一覧'], '按时间与分类整理的所有文字。':['All writing, organized by date and topic.','時系列とカテゴリで整理した文章。'],
    '全部':['All','すべて'], '该分类下暂无文章。':['No posts in this category.','このカテゴリに記事はありません。'],
    '分类与标签':['Categories & tags','カテゴリとタグ'], '按主题快速找到你想读的内容。':['Find something to read by topic.','トピックから読みたい文章を探す。'],
    '分类':['Categories','カテゴリ'], '标签':['Tags','タグ'], '← 所有分类':['← All categories','← カテゴリ一覧'],
    '← 返回首页':['← Back home','← ホームへ'], '目录':['Contents','目次'], '← 上一篇':['← Previous','← 前の記事'], '下一篇 →':['Next →','次の記事 →'],
    '置顶':['Pinned','固定'], '搜索文章…':['Search posts…','記事を検索…'],
    '输入关键词开始检索':['Enter keywords to search','キーワードを入力して検索'], '选择':['Select','選択'], '打开':['Open','開く'],
    '这一页没有找到。':['Page not found.','ページが見つかりません。'], '可能是链接已经变化，或者这篇文章还没有写完。':['The link may have changed, or this post may not be ready yet.','リンクが変更されたか、記事がまだ完成していない可能性があります。'], '← 回到首页':['← Back home','← ホームへ'],
    'FRIENDS · 友链':['FRIENDS · LINKS','FRIENDS · リンク'],
    '还没有文章，在 src/content/posts/ 中新建一个 .md 文件即可开始。':['No posts yet. Add a .md file in src/content/posts/ to get started.','記事はまだありません。src/content/posts/ に .md ファイルを追加してください。']
  };
  /** @type {Translations} */
  const nav = {'/':['Home','ホーム'], '/archive/':['Archive','アーカイブ'], '/categories/':['Topics','カテゴリ'], '/about/':['About','プロフィール'], '/friends/':['Friends','友達'], '/resume/':['Résumé','履歴書']};
  /** @type {Translations} */
  const attrs = {'简历 PDF 预览':['Résumé PDF preview','履歴書 PDF プレビュー'], '站点导航':['Site navigation','サイトナビゲーション'], '搜索文章':['Search posts','記事を検索'], '展开导航菜单':['Open navigation','ナビゲーションを開く'], '按分类筛选':['Filter by category','カテゴリで絞り込む'], '文章目录':['Table of contents','目次'], '相邻文章':['Adjacent posts','前後の記事'], '站内文章搜索':['Search posts','記事を検索'], '关闭搜索':['Close search','検索を閉じる'], '输入关键词搜索标题、正文、分类或标签…':['Search titles, text, categories or tags…','タイトル、本文、カテゴリ、タグを検索…']};
  /** @returns {Language} */
  function current() {
    try {
      const saved = localStorage.getItem('simpleme-lang');
      if (saved === 'zh' || saved === 'en' || saved === 'ja') return saved;
    } catch {}
    return 'zh';
  }
  /** @param {string} value @param {Language} lang */
  function translate(value, lang) {
    if (lang === 'zh') return value;
    const i = lang === 'en' ? 0 : 1;
    if (words[value]) return words[value][i];
    let m;
    if ((m = value.match(/^(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日$/))) return i ? `${m[1]}年${m[2]}月${m[3]}日` : `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    if ((m = value.match(/^(\d+) 篇文字$/))) return i ? `${m[1]} 件の文章` : `${m[1]} posts`;
    if ((m = value.match(/^(\d+) 个分类$/))) return i ? `${m[1]} カテゴリ` : `${m[1]} categories`;
    if ((m = value.match(/^(\d+) 篇$/))) return i ? `${m[1]} 件` : `${m[1]} posts`;
    if ((m = value.match(/^(\d+) 节$/))) return i ? `${m[1]} 節` : `${m[1]} sections`;
    if ((m = value.match(/^约 (\d+) 字 · (\d+) 分钟$/))) return i ? `約 ${m[1]} 字 · ${m[2]} 分` : `About ${m[1]} characters · ${m[2]} min`;
    return value;
  }
  /** @param {Document} doc @param {Language} lang */
  function apply(doc, lang) {
    doc.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    doc.querySelectorAll('[data-lang-label]').forEach(el => { el.textContent = { zh: 'Zh', en: 'En', ja: 'Jp' }[lang]; });
    doc.body.querySelectorAll('[title]').forEach(el => el.removeAttribute('title'));
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, .markdown-body, [translate="no"], [data-search-results], [data-lang-label]')) continue;
      if (!originals.has(node)) originals.set(node, node.nodeValue ?? '');
      const original = originals.get(node) ?? '';
      const trimmed = original.trim();
      if (!trimmed) continue;
      const translated = parent.matches('[data-nav-href]') && nav[parent.getAttribute('data-nav-href') ?? ''] && lang !== 'zh' ? nav[parent.getAttribute('data-nav-href') ?? ''][lang === 'en' ? 0 : 1] : translate(trimmed, lang);
      node.nodeValue = original.replace(trimmed, translated);
    }
    doc.querySelectorAll('[aria-label], [placeholder]').forEach(el => {
      if (!(el instanceof HTMLElement)) return;
      for (const name of ['aria-label', 'placeholder']) {
        if (!el.hasAttribute(name)) continue;
        const key = `original${name === 'aria-label' ? 'Label' : 'Placeholder'}`;
        if (!el.dataset[key]) el.dataset[key] = el.getAttribute(name) ?? '';
        const original = el.dataset[key] ?? '';
        const explicit = name === 'aria-label' ? el.dataset[lang === 'en' ? 'labelEn' : 'labelJa'] : null;
        el.setAttribute(name, lang === 'zh' ? original : explicit || (attrs[original] || [original, original])[lang === 'en' ? 0 : 1]);
      }
    });
  }
  // Reserve enough space for the longest translation at the current viewport width.
  // Measure all languages within one frame, so switching never clips text or moves cards.
  const stableBlocks = '.brand-row, .search-trigger, .nav-link, .hero-title, .hero-desc, .stat-card, .post-row, .page-head, .cat-card, .timeline-item, .filter-pill, .adjacent-card';
  function stabilizeLayout() {
    const lang = current();
    const blocks = [...document.querySelectorAll(stableBlocks)].filter(
      /** @returns {el is HTMLElement} */ (el) => el instanceof HTMLElement
    );
    blocks.forEach(el => { el.style.minHeight = ''; });
    /** @type {Map<HTMLElement, number>} */
    const heights = new Map();
    for (const candidate of languages) {
      apply(document, candidate);
      blocks.forEach(el => {
        if (el.getClientRects().length) heights.set(el, Math.max(heights.get(el) || 0, el.getBoundingClientRect().height));
      });
    }
    apply(document, lang);
    heights.forEach((height, el) => { el.style.minHeight = `${height}px`; });
  }
  window.simplemeLanguage = { current, apply, translate };
  stabilizeLayout();
  document.addEventListener('astro:page-load', stabilizeLayout);
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(stabilizeLayout);
  });
  document.fonts?.ready.then(stabilizeLayout);
  document.addEventListener('click', e => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-lang-picker]')) return;
    const lang = languages[(languages.indexOf(current()) + 1) % languages.length];
    try { localStorage.setItem('simpleme-lang', lang); } catch {}
    apply(document, lang);
    document.dispatchEvent(new CustomEvent('simpleme:language-change'));
  });
  document.addEventListener('astro:before-swap', e => {
    if ('newDocument' in e && e.newDocument instanceof Document) apply(e.newDocument, current());
  });
})();
