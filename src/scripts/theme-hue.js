// @ts-check
(() => {
  const state = /** @type {Window & { __simplemeThemeHue?: boolean }} */ (window);
  if (state.__simplemeThemeHue) return;
  state.__simplemeThemeHue = true;
  const KEY = 'simpleme-light-background-hue:v1';
  /** @param {unknown} value @param {number} fallback */
  function normalize(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(255, Math.round(number))) : fallback;
  }
  /** @param {Document} doc */
  function defaultHue(doc) { return normalize(doc.documentElement.dataset.defaultLightHue, 170); }
  /** @param {Document} doc */
  function savedHue(doc) {
    try { return normalize(localStorage.getItem(KEY), defaultHue(doc)); }
    catch { return defaultHue(doc); }
  }
  /** @param {Document} doc @param {number} value */
  function apply(doc, value) {
    doc.documentElement.style.setProperty('--light-hue', String(value * 360 / 255));
    doc.documentElement.dataset.lightHue = String(value);
  }
  function controls() {
    const value = normalize(document.documentElement.dataset.lightHue, savedHue(document));
    const lang = document.documentElement.lang;
    const labels = lang === 'en' ? ['Background color', 'Reset'] : lang === 'ja' ? ['背景色', '初期値に戻す'] : ['背景色', '恢复默认'];
    document.querySelectorAll('[data-hue-label]').forEach(el => { el.textContent = labels[0]; });
    document.querySelectorAll('[data-hue-reset]').forEach(el => { el.textContent = labels[1]; });
    document.querySelectorAll('[data-hue-output]').forEach(el => { el.textContent = String(value); });
    document.querySelectorAll('[data-theme-hue]').forEach(el => {
      if (el instanceof HTMLInputElement) el.value = String(value);
    });
  }
  /** @param {number} value @param {boolean} [reset] */
  function select(value, reset = false) {
    apply(document, value);
    try { if (reset) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(value)); } catch {}
    // Update visible values even when browser storage is unavailable.
    document.querySelectorAll('[data-hue-output]').forEach(el => { el.textContent = String(value); });
    document.querySelectorAll('[data-theme-hue]').forEach(el => {
      if (el instanceof HTMLInputElement) el.value = String(value);
    });
  }
  /** @param {HTMLElement} panel */
  function position(panel) {
    const trigger = document.querySelector('[data-hue-open]');
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    panel.style.left = `${Math.max(12, Math.min(rect.right + 10, window.innerWidth - width - 12))}px`;
    panel.style.top = `${Math.max(12, Math.min(rect.top - height + rect.height, window.innerHeight - height - 12))}px`;
  }
  function closePanel() {
    const panel = document.querySelector('#theme-hue-panel');
    if (panel instanceof HTMLElement && panel.matches(':popover-open')) panel.hidePopover();
  }
  const observer = new MutationObserver(() => {
    if (document.documentElement.dataset.theme === 'dark') closePanel();
  });
  function connect() {
    apply(document, savedHue(document));
    controls();
    observer.disconnect();
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  apply(document, savedHue(document));
  document.addEventListener('DOMContentLoaded', connect);
  document.addEventListener('astro:page-load', connect);
  document.addEventListener('astro:before-swap', event => {
    closePanel();
    if ('newDocument' in event && event.newDocument instanceof Document) apply(event.newDocument, savedHue(event.newDocument));
  });
  document.addEventListener('simpleme:language-change', controls);
  document.addEventListener('input', event => {
    if (document.documentElement.dataset.theme === 'dark') return;
    if (event.target instanceof HTMLInputElement && event.target.matches('[data-theme-hue]')) select(normalize(event.target.value, defaultHue(document)));
  });
  document.addEventListener('click', event => {
    if (document.documentElement.dataset.theme === 'dark') return;
    if (event.target instanceof Element && event.target.closest('[data-hue-reset]')) select(defaultHue(document), true);
  });
  document.addEventListener('toggle', event => {
    if (event.target instanceof HTMLElement && event.target.id === 'theme-hue-panel' && event.target.matches(':popover-open')) position(event.target);
  }, true);
  window.addEventListener('resize', closePanel);
})();
