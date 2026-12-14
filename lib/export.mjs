import { chmodSync, mkdirSync, writeFileSync, existsSync, readdirSync, unlinkSync, openSync, closeSync, renameSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { findBrowser, launch, screenshotFile } from './browser.mjs';

function writePrivate(path, data) {
  const tmp = `${path}.${process.pid}.${randomUUID()}.tmp`;
  const fd = openSync(tmp, 'wx', 0o600);
  try {
    writeFileSync(fd, data);
    closeSync(fd);
  } catch (error) {
    try { closeSync(fd); } catch {}
    try { unlinkSync(tmp); } catch {}
    throw error;
  }
  try {
    renameSync(tmp, path);
  } catch (error) {
    unlinkSync(tmp);
    throw error;
  }
}

const esc = (x) => String(x ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const money = (n) => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n || 0);

export function captionFor(story) {
  const top = story.highlights?.topAgent?.id || 'AI agents';
  return `My agent-unwrapped: ${compact(story.totals?.tokens)} tokens across ${story.agents?.length || 0} coding agents, led by ${top}. ${money(story.totals?.cost)} at API prices.`;
}

export function cardSvg(story) {
  const year = new Date(story.generatedAt || Date.now()).getFullYear();
  const agents = story.agents?.length || 0;
  const active = story.totals?.activeDays || 0;
  const cache = Math.round((story.highlights?.cacheShare || 0) * 100);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17142e"/><stop offset=".55" stop-color="#090913"/><stop offset="1" stop-color="#073043"/></linearGradient><linearGradient id="hot" x1="0" x2="1"><stop stop-color="#ff4d9d"/><stop offset=".5" stop-color="#ffd166"/><stop offset="1" stop-color="#b7ff4d"/></linearGradient></defs>
  <rect width="1080" height="1350" fill="url(#bg)"/>
  <rect x="-80" y="70" width="1240" height="88" fill="url(#hot)" transform="rotate(-4 540 114)"/>
  <text x="80" y="130" fill="#120815" font-family="Inter,Arial,sans-serif" font-size="42" font-weight="950">AGENT-UNWRAPPED</text>
  <text x="80" y="235" fill="#52e5ff" font-family="Inter,Arial,sans-serif" font-size="38" font-weight="850" letter-spacing="5">${year} WRAPPED</text>
  <text x="72" y="410" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="172" font-weight="950" letter-spacing="-8">${esc(compact(story.totals?.tokens))}</text>
  <text x="82" y="470" fill="#aaa3bd" font-family="Inter,Arial,sans-serif" font-size="42" font-weight="800">TOKENS</text>
  <text x="72" y="610" fill="#ffd166" font-family="Inter,Arial,sans-serif" font-size="105" font-weight="950" letter-spacing="-4">${esc(money(story.totals?.cost))}</text>
  <text x="82" y="668" fill="#aaa3bd" font-family="Inter,Arial,sans-serif" font-size="34" font-weight="700">AT PUBLIC API PRICES</text>
  <text x="80" y="780" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="44" font-weight="800">${agents} agents · ${active} active days · ${cache}% cache</text>
  <text x="80" y="875" fill="#b7ff4d" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="950">Top agent: ${esc(story.highlights?.topAgent?.id || 'none')}</text>
  <text x="80" y="1225" fill="#ffffff88" font-family="Inter,Arial,sans-serif" font-size="34" font-weight="800">npx agent-unwrapped</text>
  <text x="80" y="1275" fill="#ffffff44" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700">computed locally · no transcripts uploaded</text>
</svg>`;
}

async function exportWithDevTools(browser, cardUrl, storyUrl, dir, result) {
  const session = await launch(browser);
  try {
    const cardPage = await session.newPage(1080, 1350, 1);
    await cardPage.goto(cardUrl);
    writePrivate(join(dir, 'card.png'), await cardPage.screenshot());
    result.card = join(dir, 'card.png');
    await cardPage.close();

    const page = await session.newPage(540, 960, 1);
    await page.goto(`${storyUrl}?manual&export=1`);
    const count = await page.eval('document.querySelectorAll(".slide").length');
    for (let i = 0; i < count; i++) {
      await page.eval(`show(${i})`);
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 80));
      const out = join(dir, 'slides', `${String(i + 1).padStart(2, '0')}.png`);
      writePrivate(out, await page.screenshot());
      result.slides.push(out);
    }
    await page.close();
  } finally {
    await session.close();
  }
}

export async function exportStory(story, html, outputDir = 'agent-unwrapped-export', options = {}) {
  const dir = resolve(outputDir);
  const dirExisted = existsSync(dir);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (!dirExisted) chmodSync(dir, 0o700);
  const slidesDir = join(dir, 'slides');
  const slidesExisted = existsSync(slidesDir);
  mkdirSync(slidesDir, { recursive: true, mode: 0o700 });
  if (!slidesExisted) chmodSync(slidesDir, 0o700);
  for (const file of readdirSync(slidesDir)) {
    if (/^\d+\.png$/.test(file)) unlinkSync(join(slidesDir, file));
  }
  writePrivate(join(dir, 'story.html'), html);
  writePrivate(join(dir, 'post.txt'), `${captionFor(story)}\n`);
  const svg = cardSvg(story);
  writePrivate(join(dir, 'card.svg'), svg);
  writePrivate(join(dir, 'card.html'), `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#090913}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  const browser = options.browser === undefined ? findBrowser() : options.browser;
  const result = { dir, browser: Boolean(browser), card: null, slides: [] };
  if (!browser) return Object.assign(result, { warning: 'Chrome/Edge/Chromium not found; wrote story.html, post.txt, and card.svg only' });

  const storyUrl = pathToFileURL(join(dir, 'story.html')).href;
  const cardUrl = pathToFileURL(join(dir, 'card.html')).href;
  if (!options.screenshotFile) {
    try {
      await exportWithDevTools(browser, cardUrl, storyUrl, dir, result);
      return result;
    } catch (error) {
      result.warning = `DevTools export failed, trying browser CLI fallback: ${error.message}`;
    }
  }
  const shot = options.screenshotFile || screenshotFile;
  try {
    await shot(browser, cardUrl, join(dir, 'card.png'), { width: 1080, height: 1350 });
    if (existsSync(join(dir, 'card.png'))) chmodSync(join(dir, 'card.png'), 0o600);
    result.card = join(dir, 'card.png');
  } catch (error) {
    result.warning = `card screenshot failed: ${error.message}`;
  }
  const slideCount = Math.min(options.slideCount || 12, 12);
  for (let i = 0; i < slideCount; i++) {
    const out = join(dir, 'slides', `${String(i + 1).padStart(2, '0')}.png`);
    try {
      await shot(browser, `${storyUrl}?manual&export=1&slide=${i}`, out, { width: 540, height: 960 });
      if (existsSync(out)) {
        chmodSync(out, 0o600);
        result.slides.push(out);
      }
    } catch {
      break;
    }
  }
  return result;
}
