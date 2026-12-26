import { chmodSync, mkdirSync, writeFileSync, existsSync, readdirSync, unlinkSync, openSync, closeSync, renameSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { findBrowser, launch, screenshotFile } from './browser.mjs';
import { captionsSafeForStory } from '@agent-unwrapped/shared';
import { injectExportMeta, buildExportMeta } from '@agent-unwrapped/story';
import {
  captionFor,
  buildCaptions,
  formatCaptionsFile,
  formatMetadataSidecar,
  EXPORT_FORMATS,
} from './captions.mjs';

export { captionFor, buildCaptions, formatCaptionsFile, formatMetadataSidecar, EXPORT_FORMATS } from './captions.mjs';

export async function refreshExportShareMeta(story, dir, shareUrl) {
  const path = join(dir, 'story.html');
  if (!existsSync(path)) return;
  const html = readFileSync(path, 'utf8');
  const next = injectExportMeta(html, buildExportMeta(story, {
    captions: captionsSafeForStory(story, buildCaptions(story)),
    shareUrl,
    files: {
      card: EXPORT_FORMATS['4x5'].cardFile,
      cardPortrait: EXPORT_FORMATS['9x16'].cardFile,
      videoPortrait: 'wrapped-portrait.mp4',
      videoFeed: 'wrapped-feed.mp4',
    },
  }));
  writePrivate(path, next);
}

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

function cardSvgBody(story, { width, height, layout }) {
  const year = new Date(story.generatedAt || Date.now()).getFullYear();
  const agents = story.agents?.length || 0;
  const active = story.totals?.activeDays || 0;
  const cache = Math.round((story.highlights?.cacheShare || 0) * 100);
  const tokensY = layout === 'portrait' ? 480 : 410;
  const tokensLabelY = layout === 'portrait' ? 540 : 470;
  const costY = layout === 'portrait' ? 700 : 610;
  const costLabelY = layout === 'portrait' ? 758 : 668;
  const metaY = layout === 'portrait' ? 880 : 780;
  const topY = layout === 'portrait' ? 980 : 875;
  const footerY = layout === 'portrait' ? 1680 : 1225;
  const fineY = layout === 'portrait' ? 1740 : 1275;
  const tapeY = layout === 'portrait' ? 100 : 70;
  const brandY = layout === 'portrait' ? 160 : 130;
  const wrapY = layout === 'portrait' ? 280 : 235;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17142e"/><stop offset=".55" stop-color="#090913"/><stop offset="1" stop-color="#073043"/></linearGradient><linearGradient id="hot" x1="0" x2="1"><stop stop-color="#ff4d9d"/><stop offset=".5" stop-color="#ffd166"/><stop offset="1" stop-color="#b7ff4d"/></linearGradient></defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect x="-80" y="${tapeY}" width="${width + 160}" height="88" fill="url(#hot)" transform="rotate(-4 ${width / 2} ${tapeY + 44})"/>
  <text x="80" y="${brandY}" fill="#120815" font-family="Inter,Arial,sans-serif" font-size="42" font-weight="950">AGENT-UNWRAPPED</text>
  <text x="80" y="${wrapY}" fill="#52e5ff" font-family="Inter,Arial,sans-serif" font-size="38" font-weight="850" letter-spacing="5">${year} WRAPPED</text>
  <text x="72" y="${tokensY}" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="172" font-weight="950" letter-spacing="-8">${esc(compact(story.totals?.tokens))}</text>
  <text x="82" y="${tokensLabelY}" fill="#aaa3bd" font-family="Inter,Arial,sans-serif" font-size="42" font-weight="800">TOKENS</text>
  <text x="72" y="${costY}" fill="#ffd166" font-family="Inter,Arial,sans-serif" font-size="105" font-weight="950" letter-spacing="-4">${esc(money(story.totals?.cost))}</text>
  <text x="82" y="${costLabelY}" fill="#aaa3bd" font-family="Inter,Arial,sans-serif" font-size="34" font-weight="700">AT PUBLIC API PRICES</text>
  <text x="80" y="${metaY}" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="44" font-weight="800">${agents} agents · ${active} active days · ${cache}% cache</text>
  <text x="80" y="${topY}" fill="#b7ff4d" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="950">Top agent: ${esc(story.highlights?.topAgent?.id || 'none')}</text>
  <text x="80" y="${footerY}" fill="#ffffff88" font-family="Inter,Arial,sans-serif" font-size="34" font-weight="800">npx agent-unwrapped</text>
  <text x="80" y="${fineY}" fill="#ffffff44" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700">computed locally · no transcripts uploaded</text>
</svg>`;
}

export function cardSvg(story, aspect = '4x5') {
  const format = EXPORT_FORMATS[aspect] || EXPORT_FORMATS['4x5'];
  return cardSvgBody(story, {
    width: format.width,
    height: format.height,
    layout: aspect === '9x16' ? 'portrait' : 'feed',
  });
}

function cardHtmlForSvg(svg) {
  return `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#090913}svg{display:block;width:100vw;height:100vh}</style>${svg}`;
}

function writeCardAssets(story, dir) {
  const written = {};
  for (const key of ['4x5', '9x16']) {
    const format = EXPORT_FORMATS[key];
    const svg = cardSvg(story, key);
    writePrivate(join(dir, format.cardSvgFile), svg);
    writePrivate(join(dir, format.cardHtmlFile), cardHtmlForSvg(svg));
    written[key] = { svg, html: join(dir, format.cardHtmlFile) };
  }
  return written;
}

function writeTextArtifacts(story, dir) {
  const defaultCaption = buildCaptions(story).default;
  writePrivate(join(dir, 'post.txt'), `${defaultCaption}\n`);
  writePrivate(join(dir, 'captions.txt'), formatCaptionsFile(story));
  writePrivate(join(dir, '4x5.sidecar.json'), formatMetadataSidecar(story, '4x5'));
  writePrivate(join(dir, '9x16.sidecar.json'), formatMetadataSidecar(story, '9x16'));
}

async function exportWithDevTools(browser, cardUrls, storyUrl, dir, result, slideViewport) {
  const session = await launch(browser);
  try {
    for (const [aspect, cardUrl] of Object.entries(cardUrls)) {
      const format = EXPORT_FORMATS[aspect];
      const cardPage = await session.newPage(format.width, format.height, 1);
      await cardPage.goto(cardUrl);
      const out = join(dir, format.cardFile);
      writePrivate(out, await cardPage.screenshot());
      if (aspect === '4x5') result.card = out;
      else result.cardPortrait = out;
      await cardPage.close();
    }

    const page = await session.newPage(slideViewport.width, slideViewport.height, 1);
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
  const exportHtml = injectExportMeta(
    html,
    buildExportMeta(story, {
      captions: captionsSafeForStory(story, buildCaptions(story)),
      files: {
        card: EXPORT_FORMATS['4x5'].cardFile,
        cardPortrait: EXPORT_FORMATS['9x16'].cardFile,
        videoPortrait: 'wrapped-portrait.mp4',
        videoFeed: 'wrapped-feed.mp4',
      },
    }),
  );
  writePrivate(join(dir, 'story.html'), exportHtml);
  writeTextArtifacts(story, dir);
  const cards = writeCardAssets(story, dir);
  const slideFormat = EXPORT_FORMATS['9x16'];
  const browser = options.browser === undefined ? findBrowser() : options.browser;
  const result = {
    dir,
    browser: Boolean(browser),
    card: null,
    cardPortrait: null,
    slides: [],
    captions: join(dir, 'captions.txt'),
    sidecars: {
      '4x5': join(dir, '4x5.sidecar.json'),
      '9x16': join(dir, '9x16.sidecar.json'),
    },
  };
  if (!browser) {
    return Object.assign(result, {
      warning: 'Chrome/Edge/Chromium not found; wrote story.html, captions.txt, card SVGs, and format sidecars only',
    });
  }

  const storyUrl = pathToFileURL(join(dir, 'story.html')).href;
  const cardUrls = Object.fromEntries(
    Object.entries(cards).map(([aspect, { html: cardHtml }]) => [aspect, pathToFileURL(cardHtml).href]),
  );
  if (!options.screenshotFile) {
    try {
      await exportWithDevTools(browser, cardUrls, storyUrl, dir, result, {
        width: slideFormat.slideWidth,
        height: slideFormat.slideHeight,
      });
      return result;
    } catch (error) {
      result.warning = `DevTools export failed, trying browser CLI fallback: ${error.message}`;
    }
  }
  const shot = options.screenshotFile || screenshotFile;
  for (const aspect of ['4x5', '9x16']) {
    const format = EXPORT_FORMATS[aspect];
    try {
      await shot(browser, cardUrls[aspect], join(dir, format.cardFile), { width: format.width, height: format.height });
      const cardPath = join(dir, format.cardFile);
      if (existsSync(cardPath)) {
        chmodSync(cardPath, 0o600);
        if (aspect === '4x5') result.card = cardPath;
        else result.cardPortrait = cardPath;
      }
    } catch (error) {
      result.warning = result.warning ? `${result.warning}; ${aspect} card: ${error.message}` : `${aspect} card screenshot failed: ${error.message}`;
    }
  }
  const slideCount = Math.min(options.slideCount || 12, 12);
  for (let i = 0; i < slideCount; i++) {
    const out = join(dir, 'slides', `${String(i + 1).padStart(2, '0')}.png`);
    try {
      await shot(browser, `${storyUrl}?manual&export=1&slide=${i}`, out, {
        width: slideFormat.slideWidth,
        height: slideFormat.slideHeight,
      });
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