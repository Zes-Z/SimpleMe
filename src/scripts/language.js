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
    '分享文章':['Share article','記事を共有'],
    '生成素描':['Create sketch','スケッチを作成'],
    '写信给我':['Write to me','メールを書く'],
    '微信好友与朋友圈':['WeChat & Moments','WeChat・モーメンツ'],
    '用微信扫码打开文章，再点右上角的「…」分享。':['Scan with WeChat, then tap “…” to share.','WeChat で読み取り、右上の「…」から共有できます。'],
    '复制链接':['Copy link','リンクをコピー'],
    '系统分享':['Share via device','端末で共有'],
    'QQ 空间':['Qzone','Qzone'],
    '微博':['Weibo','Weibo'],
    '保存图片':['Save image','画像を保存'],
    '分享图片':['Share image','画像を共有'],
    '正在绘制…':['Drawing…','作成中…'],
    '链接已复制':['Link copied','リンクをコピーしました'],
    '请手动复制选中的链接。':['Copy the selected link manually.','選択したリンクを手動でコピーしてください。'],
    '生成失败，请重试。':['Could not create the sketch. Please try again.','作成できませんでした。もう一度お試しください。'],
    '分享失败，请重试。':['Could not share. Please try again.','共有できませんでした。もう一度お試しください。'],
    '简历':['Résumé','履歴書'],
    '在线查看，或下载 PDF 保存。':['View online or download a PDF.','閲覧、または PDF をダウンロード。'],
    '在新标签页查看':['Open in a new tab','新しいタブで開く'],
    '下载 PDF':['Download PDF','PDF をダウンロード'],
    '随想':['Capriccio','きそうきょく'], '日常':['Daily life','日常'], '笔记':['Notes','ノート'],
    '生活':['Life','暮らし'], '开始':['Beginnings','はじまり'], '写作':['Writing','執筆'], '排版':['Formatting','書式'],
    '念来者之可追。':['What\'s past is prologue.','来者は猶追うべし。'],
    '写给某人的纯文字角落。':['A quiet corner for words.','ある人の、言葉の居場所。'],
    '查看全部 →':['View all →','すべて見る →'],
    '文章归档':['Archive','記事一覧'], '按时间与分类整理的所有文字。':['All writing, organized by date and topic.','時系列とカテゴリで整理した文章。'],
    '全部':['All','すべて'], '该分类下暂无文章。':['No posts in this category.','このカテゴリに記事はありません。'],
    '← 返回首页':['← Back home','← ホームへ'], '目录':['Contents','目次'], '← 上一篇':['← Previous','← 前の記事'], '下一篇 →':['Next →','次の記事 →'],
    '置顶':['Pinned','固定'], '搜索文章…':['Search posts…','記事を検索…'],
    '输入关键词开始检索':['Enter keywords to search','キーワードを入力して検索'], '选择':['Select','選択'], '打开':['Open','開く'],
    '这一页没有找到。':['Page not found.','ページが見つかりません。'], '可能是链接已经变化，或者这篇文章还没有写完。':['The link may have changed, or this post may not be ready yet.','リンクが変更されたか、記事がまだ完成していない可能性があります。'], '← 回到首页':['← Back home','← ホームへ'],
    'Links':['Links','Links'],
    '还没有文章，在 src/content/posts/ 中新建一个 .md 文件即可开始。':['No posts yet. Add a .md file in src/content/posts/ to get started.','記事はまだありません。src/content/posts/ に .md ファイルを追加してください。']
  };
  /** @type {Translations} */
  const nav = {'/':['Home','ホーム'], '/archive/':['Archive','アーカイブ'], '/about/':['About','プロフィール'], '/links/':['Resources','リンク集'], '/friends/':['Friends','友達'], '/resume/':['Résumé','履歴書']};
  /** @type {Translations} */
  const attrs = {'文章列表':['Post list','記事一覧'], '简历 PDF 预览':['Résumé PDF preview','履歴書 PDF プレビュー'], '站点导航':['Site navigation','サイトナビゲーション'], '搜索文章':['Search posts','記事を検索'], '展开导航菜单':['Open navigation','ナビゲーションを開く'], '按分类筛选':['Filter by category','カテゴリで絞り込む'], '文章目录':['Table of contents','目次'], '相邻文章':['Adjacent posts','前後の記事'], '站内文章搜索':['Search posts','記事を検索'], '关闭搜索':['Close search','検索を閉じる'], '输入关键词搜索标题、正文、分类或标签…':['Search titles, text, categories or tags…','タイトル、本文、カテゴリ、タグを検索…']};
  /** @returns {Language} */
  function current(url = new URL(location.href)) {
    // Shared posts can specify a language without changing the reader's preference.
    const requested = url.searchParams.get('lang');
    if (requested === 'zh' || requested === 'en' || requested === 'ja') return requested;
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
    if ((m = value.match(/^(\d+) 节$/))) return i ? `${m[1]} 節` : `${m[1]} sections`;
    if ((m = value.match(/^约 (\d+) 字 · (\d+) 分钟$/))) return i ? `約 ${m[1]} 字 · ${m[2]} 分` : `About ${m[1]} words · ${m[2]} min`;
    return value;
  }
  /** @param {Document} doc @param {Language} lang @param {boolean} [measure] */
  function apply(doc, lang, measure = false) {
    if (measure) {
      doc.documentElement.dataset.measureLang = lang;
    } else {
      delete doc.documentElement.dataset.measureLang;
      doc.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
      const article = doc.querySelector(`[data-page-title][data-content-lang="${lang}"]`);
      if (article instanceof HTMLElement && article.dataset.pageTitle) {
        doc.title = `${article.dataset.pageTitle} · ${doc.documentElement.dataset.siteName ?? 'SimpleMe'}`;
        doc.querySelector('meta[name="description"]')?.setAttribute('content', article.dataset.pageDescription ?? article.dataset.pageTitle);
      }
      doc.querySelectorAll('[data-lang-label]').forEach(el => { el.textContent = { zh: 'Zh', en: 'En', ja: 'Ja' }[lang]; });
      doc.body.querySelectorAll('[title]').forEach(el => el.removeAttribute('title'));
    }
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
    if (!measure) {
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
  }
  // Stabilize the adjacent navigation region without reserving blank lines inside its cards.
  const stableBlocks = '.brand-row, .search-trigger, .nav-link, .filter-pill, .adjacent-nav';
  function stabilizeLayout() {
    const lang = current();
    const main = document.querySelector('.site-main');
    const template = document.querySelector('[data-header-reference]');
    /** @type {HTMLElement | null} */
    let reference = null;
    if (main instanceof HTMLElement && template instanceof HTMLTemplateElement) {
      main.style.removeProperty('--page-title-height');
      main.style.removeProperty('--page-subtitle-height');
      const node = template.content.firstElementChild?.cloneNode(true);
      if (node instanceof HTMLElement) {
        reference = node;
        const style = getComputedStyle(main);
        const width = main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        reference.style.cssText = `position:absolute;left:-10000px;top:0;visibility:hidden;pointer-events:none;width:${width}px`;
        main.append(reference);
      }
    }
    let titleHeight = 0;
    let subtitleHeight = 0;
    const blocks = [...document.querySelectorAll(stableBlocks)].filter(
      /** @returns {el is HTMLElement} */ (el) => el instanceof HTMLElement
    );
    blocks.forEach(el => { el.style.minHeight = ''; });
    /** @type {Map<HTMLElement, number>} */
    const heights = new Map();
    for (const candidate of languages) {
      apply(document, candidate, true);
      blocks.forEach(el => {
        if (el.getClientRects().length) heights.set(el, Math.max(heights.get(el) || 0, el.getBoundingClientRect().height));
      });
      document.querySelectorAll('.page-head').forEach(header => {
        if (!header.getClientRects().length) return;
        const title = header.querySelector('.page-title');
        const subtitle = header.querySelector('.resume-toolbar, .page-subtitle');
        if (title) titleHeight = Math.max(titleHeight, title.getBoundingClientRect().height);
        if (subtitle) {
          const style = getComputedStyle(subtitle);
          subtitleHeight = Math.max(subtitleHeight, subtitle.getBoundingClientRect().height + parseFloat(style.marginTop) + parseFloat(style.marginBottom));
        }
      });
    }
    apply(document, lang);
    reference?.remove();
    if (main instanceof HTMLElement) {
      main.style.setProperty('--page-title-height', `${Math.ceil(titleHeight)}px`);
      main.style.setProperty('--page-subtitle-height', `${Math.ceil(subtitleHeight)}px`);
    }
    heights.forEach((height, el) => { el.style.minHeight = `${height}px`; });
  }
  window.simplemeLanguage = { current, apply: (doc, lang) => apply(doc, lang), translate };
  stabilizeLayout();
  document.addEventListener('astro:after-swap', stabilizeLayout);
  document.addEventListener('simpleme:layout-change', stabilizeLayout);
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(stabilizeLayout);
  });
  document.fonts?.ready.then(stabilizeLayout);
  document.addEventListener('click', e => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-lang-picker]')) return;
    const lang = languages[(languages.indexOf(current()) + 1) % languages.length];
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url);
    }
    try { localStorage.setItem('simpleme-lang', lang); } catch {}
    apply(document, lang);
    document.dispatchEvent(new CustomEvent('simpleme:language-change'));
  });
  document.addEventListener('astro:before-swap', e => {
    if ('newDocument' in e && e.newDocument instanceof Document) {
      apply(e.newDocument, current('to' in e && e.to instanceof URL ? e.to : undefined));
    }
  });
})();
