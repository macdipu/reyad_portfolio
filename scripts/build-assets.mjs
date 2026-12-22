// Builds the public CV (PDF) and social share image from the same data as the site.
// Run `npm run assets` after changing any data file. Needs Chrome or Edge;
// set CHROME_PATH if it is not found.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { site } from '../src/shared/config/site.ts';
import { hero } from '../src/features/hero/hero.data.ts';
import { about } from '../src/features/about/about.data.ts';
import { expertise } from '../src/features/expertise/expertise.data.ts';
import { experience } from '../src/features/experience/experience.data.ts';
import { credentials as c } from '../src/features/credentials/credentials.data.ts';
import { contact } from '../src/features/contact/contact.data.ts';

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
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const font = (pkg) =>
  pathToFileURL(join(root, `node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`)).href;
const fonts = `
@font-face{font-family:Besley;src:url(${font('besley')});font-weight:400 900}
@font-face{font-family:Franklin;src:url(${font('libre-franklin')});font-weight:100 900}`;

const cv = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(site.name)} - CV</title><style>${fonts}
@page{size:A4;margin:11mm 14mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font:8.6pt/1.36 Franklin,sans-serif;color:#26334c}
h1{font:600 21pt/1.15 Besley,serif;color:#14284b}
h2{font:600 12pt/1.2 Besley,serif;color:#14284b;border-bottom:1pt solid #14284b;padding-bottom:2pt;margin:8pt 0 4pt;break-after:avoid}
h3{font-size:9.6pt;color:#14284b;line-height:1.3}
a{color:#2e6e5a}
.sub{font-size:10.5pt;margin:2pt 0 4pt}.contact span{margin-right:14pt}
.job{margin-bottom:5pt}.head{display:flex;justify-content:space-between;gap:14pt;break-after:avoid}
.when{white-space:nowrap;color:#2e6e5a;font-weight:500}
ul{padding-left:12pt}li{margin:1.2pt 0;break-inside:avoid}li::marker{color:#2e6e5a}
.row{display:grid;grid-template-columns:48mm 1fr;gap:8pt;margin:2.5pt 0;break-inside:avoid}.row b,.edu b{color:#14284b}
.edu{display:grid;grid-template-columns:1.1fr 1.3fr .4fr .8fr;margin:2pt 0;break-inside:avoid}.edu :last-child{text-align:right}
</style><body>
<h1>${esc(site.name)}</h1><p class="sub">${esc(hero.headline)}</p>
<p class="contact"><span>${esc(contact.location)}</span><span><a href="mailto:${contact.email}">${contact.email}</a></span><span><a href="${contact.linkedin.url}">${contact.linkedin.label}</a></span></p>
<h2>Professional summary</h2><p>${esc(about.cvSummary)}</p>
<h2>Core competencies</h2>${expertise.map((g) => `<div class="row"><b>${esc(g.group)}</b><span>${esc(g.skills.join('; '))}</span></div>`).join('')}
<h2>Professional experience</h2>${experience.map((j) => `<div class="job"><div class="head"><div><h3>${esc(j.role)}</h3><p>${esc(j.orgFull)}</p></div><span class="when">${j.period}</span></div>${list(j.cvPoints)}</div>`).join('')}
<h2>Professional qualification</h2><p>${esc(c.ca.title)}: ${c.ca.completed} of ${c.ca.total} papers completed, ${c.ca.total - c.ca.completed} remaining.</p>
<h2>Education</h2>${c.education.map((e) => `<div class="edu"><b>${esc(e.award)}</b><span>${esc(e.institution)}</span><span>${e.year}</span><span>${e.result}</span></div>`).join('')}
<h2>Certifications</h2>${list(c.certifications.map((x) => `${x.name} (${x.issuer})`))}
<h2>Achievements</h2>${list(c.achievements)}
<h2>Languages</h2><p>${esc(c.languages.join(', '))}</p>
<h2>References</h2><p>${esc(contact.references)}.</p>
</body></html>`;

const og = `<!doctype html><meta charset="utf-8"><style>${fonts}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#14284b;color:#fff;padding:90px;display:flex;flex-direction:column;justify-content:center;font-family:Franklin}
svg{width:92px;margin-bottom:34px}h1{font:600 80px/1.08 Besley}p{font-size:36px;line-height:1.35;color:#cbd6e6;margin-top:28px;max-width:900px}</style>
<svg viewBox="2 2 21 20" fill="none" stroke="#8fc9b4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13.2C5 14.6 6.8 17.2 8.2 20.4C10.8 13.4 15.4 7.2 21.4 3.2"/></svg>
<h1>${esc(site.name)}</h1><p>${esc(hero.headline)}</p>`;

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
  render('cv.html', cv, join(root, 'public', site.cvPath), (o) => ['--no-pdf-header-footer', `--print-to-pdf=${o}`]);
  render('og.html', og, join(root, 'public/og.png'), (o) => ['--hide-scrollbars', '--window-size=1200,630', `--screenshot=${o}`]);
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
