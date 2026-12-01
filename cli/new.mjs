#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { load } from 'js-yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'src/content/posts');
const args = process.argv.slice(2);
const yes = args.includes('--yes') || args.includes('-y');
const help = args.includes('--help') || args.includes('-h');
const usage = '用法：pnpm new "文章名" [--yes]\n分类读取已有中文稿，0 为新建，分类不能为空。--yes 使用列表中的第一个已有分类；尚无分类时请使用交互模式。';
const name = args.filter(arg => !['--yes', '-y', '--help', '-h', '--'].includes(arg)).join(' ').trim();

function validateName(value) {
  return value && !value.startsWith('/') && !/[<>:"|?*#%\\\x00-\x1f]/u.test(value)
    && value.split('/').every(part => part.trim() && part !== '.' && part !== '..');
}

function existingCategories() {
  const categories = new Map();
  function walk(directory) {
    if (!existsSync(directory)) return;
    for (const file of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, file.name);
      if (file.isDirectory()) { walk(path); continue; }
      if (!file.isFile() || file.name !== 'zh.md') continue;
      const frontmatter = readFileSync(path, 'utf8').match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)(?:\r?\n|$)/);
      if (!frontmatter) continue;
      let data;
      try { data = load(frontmatter[1]); }
      catch (error) { throw new Error(`无法读取 ${relative(root, path)} 的 YAML：${error.message}`); }
      if (typeof data?.category !== 'string' || !data.category.trim()) continue;
      const category = data.category.trim();
      const stats = categories.get(category) ?? { count: 0, latest: 0 };
      const date = new Date(data.date ?? data.pubDate ?? data.published ?? 0).getTime();
      stats.count++;
      stats.latest = Math.max(stats.latest, Number.isFinite(date) ? date : 0);
      categories.set(category, stats);
    }
  }
  walk(postsDir);
  return [...categories].sort(([nameA, a], [nameB, b]) =>
    b.count - a.count || b.latest - a.latest || nameA.localeCompare(nameB, 'zh-CN')
  ).map(([name]) => name);
}

async function main() {
  if (help) { console.log(usage); return; }
  if (!validateName(name)) throw new Error(`${usage}\n文章名可以包含子目录，但不能包含 ..、绝对路径或 URL 特殊字符。`);
  const folder = resolve(postsDir, name);
  if (!folder.startsWith(postsDir + sep)) throw new Error('文章目录必须位于 src/content/posts/ 内。');
  if (existsSync(folder)) throw new Error(`目录已存在，未覆盖：${relative(root, folder)}`);
  const articlePath = relative(postsDir, folder).split(sep).join('/');
  const categories = existingCategories();
  if (yes && !categories.length) throw new Error('尚无已有分类，请去掉 --yes，在交互模式中输入新分类名称。');
  const answers = { en: name.split('/').at(-1), ja: name.split('/').at(-1), category: categories[0] ?? '', tags: '生活, Markdown', zhDesc: '', enDesc: '', jaDesc: '', draft: false };

  if (!yes) {
    if (!process.stdin.isTTY) throw new Error('交互模式需要终端。自动创建请使用 --yes。');
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    let finished = false;
    rl.on('SIGINT', () => { console.log('\n已取消，未创建文件。'); rl.close(); });
    rl.on('close', () => { if (!finished) process.exit(130); });
    const ask = async (label, initial = '') => (await rl.question(`${label}${initial ? ` [${initial}]` : ''}：`)).trim() || initial;
    try {
      console.log(`\n新建文章：${articlePath}\n`);
      answers.en = await ask('English title', answers.en);
      answers.ja = await ask('日本語タイトル', answers.ja);
      console.log(`\n分类：\n0. 新建${categories.map((category, index) => `\n${index + 1}. ${category}`).join('')}`);
      const defaultChoice = categories.length ? '1' : '0';
      let choice = await ask('选择分类', defaultChoice);
      while (!/^\d+$/.test(choice) || Number(choice) > categories.length) choice = await ask(`请输入 0–${categories.length}`, defaultChoice);
      if (Number(choice) === 0) {
        answers.category = await ask('新分类名称');
        while (!answers.category) answers.category = await ask('分类名称不能为空');
      } else answers.category = categories[Number(choice) - 1];
      answers.tags = await ask('标签（逗号分隔，输入 - 清空）', answers.tags);
      if (answers.tags === '-') answers.tags = '';
      answers.zhDesc = await ask('中文简介（可留空）');
      answers.enDesc = await ask('English description（可留空）');
      answers.jaDesc = await ask('日本語の紹介（可留空）');
      const draft = await ask('保存为草稿？y/N', 'N');
      answers.draft = ['y', 'yes'].includes(draft.toLowerCase());
    } finally { finished = true; rl.close(); }
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = type => parts.find(value => value.type === type).value;
  const date = `${part('year')}-${part('month')}-${part('day')}`;
  const tags = [...new Set(answers.tags.split(/[,，]/u).map(tag => tag.trim()).filter(Boolean))];
  const templates = {
    zh: { title: name.split('/').at(-1), description: answers.zhDesc },
    en: { title: answers.en, description: answers.enDesc },
    ja: { title: answers.ja, description: answers.jaDesc },
  };
  // 自定义新文章格式：修改下面的 frontmatter 与 body 即可。
  const frontmatter = content => [
    '---',
    `title: ${JSON.stringify(content.title)}`,
    `date: ${date}`,
    `category: ${JSON.stringify(answers.category)}`,
    `tags: [${tags.map(tag => /^[\p{L}\p{N}_ -]+$/u.test(tag) && !/^(true|false|null|~|[0-9 -]+)$/i.test(tag) ? tag : JSON.stringify(tag)).join(', ')}]`,
    `description: ${content.description ? JSON.stringify(content.description) : ''}`,
    '',
    'pinned: 0',
    `draft: ${answers.draft}`,
    '---',
  ].join('\n');
  const body = '## \n\n\n\n---\n\n## \n\n\n\n---\n\n## \n\n\n\n';
  mkdirSync(dirname(folder), { recursive: true });
  mkdirSync(folder); // Refuse a folder created concurrently; never overwrite user content.
  try {
    for (const [locale, content] of Object.entries(templates)) {
      const text = `${frontmatter(content)}\n\n${body}`;
      writeFileSync(join(folder, `${locale}.md`), text, { encoding: 'utf8', flag: 'wx' });
      console.log(`已创建 ${relative(root, join(folder, `${locale}.md`))}`);
    }
  } catch (error) { rmSync(folder, { recursive: true, force: true }); throw error; }
  console.log(`\n日期：${date} · 分类：${answers.category} · 草稿：${answers.draft ? '是' : '否'}`);
  console.log(`文章地址：/posts/${articlePath}/\n`);
}
main().catch(error => { console.error(`\n${error.message}`); process.exitCode = 1; });
