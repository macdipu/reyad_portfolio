// Builds the social share image from the site data.
// Run `npm run assets` after changing the name, headline or photo. Needs Chrome or Edge;
// set CHROME_PATH if it is not found.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hero } from '../src/features/hero/hero.data.ts';

const root = resolve(import.meta.dirname, '..');
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome or Edge not found. Set CHROME_PATH.');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const file = (name) => pathToFileURL(join(root, `node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`)).href;
const fonts = `@font-face{font-family:News;src:url(${file('newsreader')});font-weight:200 800}@font-face{font-family:Sans;src:url(${file('instrument-sans')});font-weight:400 700}`;

const photo = pathToFileURL(join(root, 'public', hero.photo.src)).href;
const og = `<!doctype html><meta charset="utf-8"><style>${fonts}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0b3f94;color:#fff;font-family:Sans;overflow:hidden;position:relative}
div{position:absolute;left:60px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center}
h1{font:500 76px/1.04 News;letter-spacing:-.02em}p{font-size:32px;line-height:1.3;margin-top:26px;color:#93c83d}
img{position:absolute;right:0;top:0;height:630px}</style>
<img src="${photo}"><div><h1>${esc(hero.name)}</h1><p>${esc(hero.headline)}</p></div>`;

const tmp = mkdtempSync(join(tmpdir(), 'reyad-assets-'));
function render(name, html, out, args) {
  const src = join(tmp, name);
  writeFileSync(src, html);
  rmSync(out, { force: true });
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${join(tmp, 'profile')}`, '--virtual-time-budget=3000', ...args(out), pathToFileURL(src).href], { stdio: 'ignore' });
  if (!existsSync(out)) throw new Error(`Chrome did not create ${out}`);
  console.log(`${out} (${Math.round(statSync(out).size / 1024)} KB)`);
}
try {
  render('og.html', og, join(root, 'public/og.png'), (o) => ['--hide-scrollbars', '--window-size=1200,630', `--screenshot=${o}`]);
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
