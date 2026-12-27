interface SketchInput {
  title: string;
  excerpt: string;
  date: string;
  siteName: string;
  author: string;
  tagline: string;
  lang: 'zh' | 'en' | 'ja';
  qr: HTMLCanvasElement;
  avatarUrl: string;
  dark: boolean;
  hue: number;
}

const margin = 80;
const width = 1080 - 2 * margin;
const scanText = { zh: '扫码阅读全文', en: 'Scan to read', ja: '全文を読む' };

// Keep words and closing punctuation together, splitting oversized words only as needed.
function wrap(ctx: CanvasRenderingContext2D, text: string, limit: number) {
  const lines: string[] = [];
  const words = text.trim().replace(/\s+/g, ' ').match(/[「『（“《【(]*([\p{Script=Latin}\d'’_-]+|.)[。，、！？；：」』）”》】!?,.;:)]*/gu) ?? [];
  const fits = (s: string) => ctx.measureText(s).width <= width;
  let current = '';
  for (const word of words) {
    for (const part of fits(word) ? [word] : Array.from(word)) {
      if (current && !fits(current + part)) {
        lines.push(current.trimEnd());
        if (lines.length === limit) {
          const last = Array.from(lines.pop()!.trimEnd().replace(/[，、。,.]+$/, ''));
          while (last.length && !fits(last.join('') + '…')) {
            last.pop();
            if (last.includes(' ')) {
              while (last.length && /[\p{Script=Latin}\d]/u.test(last[last.length - 1])) last.pop();
            }
          }
          return [...lines, last.join('').trimEnd() + '…'];
        }
        current = '';
      }
      current += current ? part : part.trimStart();
    }
  }
  if (current) lines.push(current.trimEnd());
  return lines;
}

// Broken pen strokes, shaded ridges and reflections. A stable seed keeps re-exports identical.
function landscape(ctx: CanvasRenderingContext2D, dark: boolean, seed: number) {
  let state = seed;
  const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const ink = dark ? '#d0dfd9' : '#284d48';
  ctx.save();
  ctx.translate(margin, 715);
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink;
  ctx.fillStyle = dark ? '#f3d39f' : '#e9ad5e';
  ctx.globalAlpha = dark ? 0.86 : 0.6;
  ctx.beginPath();
  ctx.arc(702, 111, 56, 0, Math.PI * 2);
  ctx.fill();

  // Each anchor pair describes a peak or saddle above the shoreline at y=286.
  function ridge(points: number[][], opacity: number) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 286);
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      for (let x = x0; x < x1; x += 3) {
        const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
        ctx.lineTo(x, y + 3 * Math.sin(x / 6) + rand() * 6);
      }
    }
    ctx.lineTo(width, points[points.length - 1][1]);
    ctx.lineTo(width, 286);
    ctx.closePath();
    ctx.globalAlpha = 1;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = ink;
    ctx.globalAlpha = opacity * 0.12;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.globalAlpha = opacity;
    ctx.stroke();
    for (let i = 0; i < 800; i++) {
      const x = rand() * width;
      const y = rand() * 286;
      const length = 12 + rand() * 72;
      const slope = Math.cos(x / 45) * 0.5 - 0.45;
      ctx.globalAlpha = opacity * rand() * 0.5;
      ctx.lineWidth = 0.6 + rand() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + slope * length / 2 + rand() * 5, y + length / 2);
      ctx.lineTo(x + slope * length, y + length);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = dark ? '#192322' : '#f4f8f6';
  ridge([[0, 120], [228, 173], [390, 95], [478, 154], [533, 123], [638, 186], [717, 137], [762, 161], [858, 85], [920, 98]], 0.32);
  ridge([[0, 157], [91, 89], [154, 114], [266, 24], [299, 70], [319, 60], [392, 142], [441, 122], [590, 245], [707, 206], [760, 219], [920, 146]], 0.73);
  ridge([[0, 192], [93, 218], [118, 214], [285, 267], [468, 282], [678, 267], [853, 206], [920, 203]], 0.92);

  for (let i = 0; i < 116; i++) {
    const x = rand() * width;
    const y = 288 + rand() * 74;
    ctx.globalAlpha = (362 - y) / 175;
    ctx.lineWidth = 0.6 + rand();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(Math.min(width, x + 10 + rand() * 90), y + rand() * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 2.4;
  for (const [x, y, size] of [[460, 52, 16], [507, 31, 12], [535, 70, 9]]) {
    ctx.beginPath();
    ctx.moveTo(x - size, y - size / 2);
    ctx.quadraticCurveTo(x - 3, y - size / 2, x, y + 2);
    ctx.quadraticCurveTo(x + 2, y - size / 3, x + size, y - size / 3);
    ctx.stroke();
  }
  ctx.restore();
}

export async function createArticleSketch(input: SketchInput): Promise<Blob> {
  const { title, excerpt, author, siteName, date, lang, dark, hue, qr } = input;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  canvas.lang = lang;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const styles = getComputedStyle(document.documentElement);
  const family = (name: string) => styles.getPropertyValue('--font-' + name).trim();
  const serif = family('serif') || 'serif';
  const sans = family('sans') || 'sans-serif';
  const mono = family('mono') || 'monospace';
  const avatar = new Image();
  avatar.crossOrigin = 'anonymous';
  avatar.src = input.avatarUrl;
  await Promise.all([document.fonts.ready, avatar.decode().catch(() => undefined)]);

  const paper = ctx.createLinearGradient(0, 0, 1080, 1440);
  paper.addColorStop(0, dark ? '#191b1d' : '#fff');
  paper.addColorStop(1, dark ? '#101316' : `hsl(${hue}, 36%, 94%)`);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'middle';
  const ink = dark ? '#f5f5f4' : '#171819';
  const secondary = dark ? '#c6cacd' : '#505559';
  const accent = dark ? '#a2d889' : '#40b501';
  ctx.fillStyle = dark ? '#424548' : '#d4d8da';
  for (const y of [148, 1119]) ctx.fillRect(margin, y, width, 2);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(91, 89, 9, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = `700 39px ${serif}`;
  ctx.fillText(siteName, 119, 89, 480);
  ctx.textAlign = 'right';
  ctx.fillStyle = secondary;
  ctx.font = `28px ${mono}`;
  ctx.fillText(date, 1000, 89, 380);
  ctx.textAlign = 'left';

  let size = 82;
  let headings: string[];
  do {
    ctx.font = `700 ${size}px ${serif}`;
    headings = wrap(ctx, title, 4);
    const lastWidth = ctx.measureText(headings.at(-1) ?? '').width;
    if (size <= 54 || headings.length < 2 || (lastWidth > width / 3 &&
      (headings.length === 2 || (headings.length === 3 && size <= 66)))) break;
    size -= 4;
  } while (true);
  const headingStep = size * 1.28;
  const headingHeight = headingStep * headings.length;
  const excerptStep = 62;
  ctx.font = `39px ${sans}`;
  const lines = wrap(ctx, excerpt, Math.floor((520 - headingHeight) / excerptStep));
  let y = 192 + (520 - headingHeight - excerptStep * lines.length) / 3;
  ctx.font = `700 ${size}px ${serif}`;
  ctx.fillStyle = ink;
  for (const line of headings) {
    ctx.fillText(line, margin, y + headingStep / 2);
    y += headingStep;
  }
  ctx.font = `39px ${sans}`;
  ctx.fillStyle = secondary;
  for (const line of lines) {
    ctx.fillText(line, margin, y + 32 + excerptStep / 2);
    y += excerptStep;
  }
  landscape(ctx, dark, Array.from(date).reduce((s, ch) => s * 31 + ch.charCodeAt(0), 1));

  let authorX = margin;
  if (avatar.naturalWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(margin, 1210, 106, 106, 15);
    ctx.clip();
    ctx.drawImage(avatar, margin, 1210, 106, 106);
    ctx.restore();
    authorX += 136;
  }
  ctx.fillStyle = ink;
  ctx.font = `700 40px ${serif}`;
  ctx.fillText(author, authorX, 1238, 720 - authorX);
  ctx.fillStyle = secondary;
  ctx.font = `29px ${sans}`;
  ctx.fillText(input.tagline, authorX, 1296, 720 - authorX);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 776, 1150, 224, 224);
  ctx.textAlign = 'center';
  ctx.font = `23px ${sans}`;
  ctx.fillText(scanText[lang], 888, 1398);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png');
  });
}
