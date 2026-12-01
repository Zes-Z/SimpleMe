import { micromark } from 'micromark';

/** The author's public Markdown is fetched only after the Easter egg is opened. */
export function renderAuthorMarkdown(source: string): string {
  const body = source.replace(/^\uFEFF/, '').replace(/^---\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)(?:\r?\n|$)/, '').trim();
  // Keep the parser's safe defaults: raw HTML and unsafe link protocols are disabled.
  return body ? micromark(body) : '';
}
