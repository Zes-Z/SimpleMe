import { encode } from 'uqr';

function drawQr(canvas: HTMLCanvasElement, url: string) {
  const { data, size } = encode(url, { ecc: 'M', border: 4 });
  const scale = 8;
  canvas.width = canvas.height = size * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#111';
  data.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) ctx.fillRect(x * scale, y * scale, scale, scale);
  }));
}

function initActions() {
  const el = document.querySelector<HTMLElement>('[data-article-actions]');
  if (!el) return;
  const dialog = el.querySelector('dialog')!;
  const qr = dialog.querySelector('canvas')!;
  const urlField = dialog.querySelector('input')!;
  const preview = dialog.querySelector('img')!;
  const save = dialog.querySelector<HTMLAnchorElement>('[data-save]')!;
  const imageShare = dialog.querySelector<HTMLButtonElement>('[data-share-image]')!;
  const nativeShare = dialog.querySelector<HTMLButtonElement>('[data-native]')!;
  const feedback = dialog.querySelector<HTMLElement>('.feedback')!;
  const sketchFeedback = dialog.querySelector<HTMLElement>('.sketch-feedback')!;
  const root = document.documentElement;
  let image: File | undefined;
  let revision = 0;

  function language(): SimpleMeLanguage {
    return root.lang === 'en' || root.lang === 'ja' ? root.lang : 'zh';
  }

  function status(message: string, target = feedback) {
    target.textContent = window.simplemeLanguage?.translate(message, language()) ?? message;
  }

  function reset() {
    revision++;
    if (preview.hasAttribute('src')) URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');
    save.removeAttribute('href');
    save.setAttribute('aria-disabled', 'true');
    imageShare.disabled = true;
    imageShare.hidden = true;
    image = undefined;
    preview.hidden = true;
    status('');
    status('', sketchFeedback);
  }

  function closeDialog() {
    if (!dialog.open) return;
    dialog.close();
    reset();
  }

  function article() {
    const lang = language();
    const post = document.querySelector<HTMLElement>(`[data-post-content][lang="${lang}"]`)!;
    const url = new URL(el!.dataset.url!);
    url.searchParams.set('lang', lang);
    const excerpt = post.querySelector('.article-desc')?.textContent?.trim()
      || post.querySelector('.markdown-body > p')?.textContent?.trim()
      || '';
    return {
      lang, url: url.href, title: post.dataset.pageTitle!, excerpt,
      date: post.querySelector('time')!.textContent!.trim(),
    };
  }

  function socialLink(selector: string, base: string, params: Record<string, string>) {
    dialog.querySelector<HTMLAnchorElement>(selector)!.href = base + '?' + new URLSearchParams(params);
  }

  function openShare() {
    if (dialog.open) return;
    reset();
    const { title, url, excerpt } = article();
    dialog.dataset.mode = 'share';
    dialog.querySelector('.share-title')!.textContent = title;
    urlField.value = url;
    const params = { url, title, summary: Array.from(excerpt).slice(0, 100).join('') };
    socialLink('[data-qq]', 'https://connect.qq.com/widget/shareqq/index.html', params);
    socialLink('[data-zone]', 'https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey', params);
    socialLink('[data-weibo]', 'https://service.weibo.com/share/share.php', { title, url });
    nativeShare.hidden = !navigator.share;
    try {
      drawQr(qr, url);
      qr.parentElement!.hidden = false;
    } catch {
      qr.parentElement!.hidden = true;
    }
    dialog.showModal();
  }

  async function openSketch() {
    if (dialog.open) return;
    reset();
    const entry = article();
    const request = ++revision;
    dialog.dataset.mode = 'sketch';
    imageShare.hidden = !navigator.share || !navigator.canShare;
    status('正在绘制…', sketchFeedback);
    dialog.showModal();
    try {
      const { createArticleSketch } = await import('./article-sketch');
      if (revision !== request) return;
      drawQr(qr, entry.url);
      const blob = await createArticleSketch({
        ...entry, qr,
        siteName: root.dataset.siteName!,
        avatarUrl: el!.dataset.avatar!,
        author: el!.dataset.author!,
        tagline: document.querySelector('.brand-text small')?.textContent ?? '',
        dark: root.dataset.theme === 'dark',
        hue: Number(root.dataset.lightHue) * 360 / 255,
      });
      if (revision !== request || !dialog.open) return;
      const name = entry.title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 90) + '.png';
      preview.alt = entry.title;
      const objectUrl = URL.createObjectURL(blob);
      preview.src = objectUrl;
      await preview.decode();
      if (revision !== request || !dialog.open) return;

      image = new File([blob], name, { type: 'image/png' });
      save.download = name;
      save.href = objectUrl;
      save.removeAttribute('aria-disabled');
      // Unsupported native file sharing must never prevent saving the PNG.
      try {
        imageShare.hidden = !navigator.share || !navigator.canShare?.({ files: [image] });
      } catch {
        imageShare.hidden = true;
      }
      imageShare.disabled = false;
      preview.hidden = false;
      status('', sketchFeedback);
    } catch {
      if (revision === request && dialog.open) {
        reset();
        status('生成失败，请重试。', sketchFeedback);
      }
    }
  }

  async function share(data: ShareData) {
    try {
      await navigator.share(data);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) status('分享失败，请重试。');
    }
  }

  el.querySelector('[data-share-post]')!.addEventListener('click', openShare);
  el.querySelector('[data-sketch-post]')!.addEventListener('click', openSketch);
  nativeShare.addEventListener('click', () => {
    const { title, url } = article();
    void share({ title, url });
  });
  imageShare.addEventListener('click', () => {
    if (image) void share({ files: [image] });
  });
  urlField.addEventListener('click', () => urlField.select());
  dialog.querySelector('[data-copy]')!.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(urlField.value);
      status('链接已复制');
    } catch {
      urlField.focus();
      urlField.select();
      status('请手动复制选中的链接。');
    }
  });
  dialog.querySelector('.close')!.addEventListener('click', closeDialog);
  dialog.addEventListener('click', e => {
    if (e.target === dialog) closeDialog();
  });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeDialog();
  });
  dialog.addEventListener('close', () => {
    // A queued close event must not clear a dialog that has already reopened.
    if (!dialog.open) reset();
  });
  document.addEventListener('astro:before-swap', closeDialog, { once: true });
}

document.addEventListener('astro:page-load', initActions);
