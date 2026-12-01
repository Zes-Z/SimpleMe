#!/usr/bin/env node
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'src/content/posts');
const args = process.argv.slice(2);
const yes = args.includes('--yes') || args.includes('-y');
const help = args.includes('--help') || args.includes('-h');
const usage = '用法：pnpm new "文章名" [--yes]\n交互填写三语标题、分类、标签和简介；--yes 使用默认值创建三语模板。';
const name = args.filter(arg => !['--yes', '-y', '--help', '-h', '--'].includes(arg)).join(' ').trim();

function validateName(value) {
  return value && !value.startsWith('/') && !/[<>:"|?*#%\\\x00-\x1f]/u.test(value)
    && value.split('/').every(part => part.trim() && part !== '.' && part !== '..');
}

async function main() {
  if (help) { console.log(usage); return; }
  if (!validateName(name)) throw new Error(`${usage}\n文章名可以包含子目录，但不能包含 ..、绝对路径或 URL 特殊字符。`);
  const folder = resolve(postsDir, name);
  if (!folder.startsWith(postsDir + sep)) throw new Error('文章目录必须位于 src/content/posts/ 内。');
  if (existsSync(folder)) throw new Error(`目录已存在，未覆盖：${relative(root, folder)}`);
  const articlePath = relative(postsDir, folder).split(sep).join('/');
  const answers = { en: name.split('/').at(-1), ja: name.split('/').at(-1), category: '', tags: '生活, Markdown', zhDesc: '', enDesc: '', jaDesc: '', draft: false };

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
      console.log('\n分类：0. 留空  1. 随笔  2. 笔记  3. 日常  4. 新建分类');
      let choice = await ask('选择分类', '0');
      while (!['0', '1', '2', '3', '4'].includes(choice)) choice = await ask('请输入 0–4', '0');
      if (choice === '4') {
        answers.category = await ask('新分类名称');
        while (!answers.category) answers.category = await ask('分类名称不能为空');
      } else answers.category = ['', '随笔', '笔记', '日常'][Number(choice)];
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
    `category: ${answers.category ? JSON.stringify(answers.category) : ''}`,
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
  console.log(`\n日期：${date} · 分类：${answers.category || '留空（按随笔展示）'} · 草稿：${answers.draft ? '是' : '否'}`);
  console.log(`文章地址：/posts/${articlePath}/\n`);
}
main().catch(error => { console.error(`\n${error.message}`); process.exitCode = 1; });
