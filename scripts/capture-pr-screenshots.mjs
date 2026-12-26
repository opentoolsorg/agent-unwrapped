import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { demoStory } from '@agent-unwrapped/core';
import { render, injectExportMeta, buildExportMeta } from '@agent-unwrapped/story';
import { buildCaptions } from '@agent-unwrapped/core/captions';
import { captionsSafeForStory } from '@agent-unwrapped/shared';
import { chromium } from 'playwright';

const artifacts = '/opt/cursor/artifacts';
const story = demoStory({ now: 1800000000000 });
const dir = mkdtempSync(join(tmpdir(), 'aw-shot-'));
let html = render(story);
html = injectExportMeta(
  html,
  buildExportMeta(story, {
    captions: captionsSafeForStory(story, buildCaptions(story)),
    shareUrl: 'https://agent-wrapped.princepal.dev/w/demo-recap',
    files: { card: 'card.png', videoPortrait: 'wrapped-portrait.mp4' },
  }),
);
const storyPath = join(dir, 'story.html');
writeFileSync(storyPath, html);

const cliMenuHtml = `<!doctype html><meta charset=utf-8><title>CLI last step</title>
<style>
  body{margin:0;background:#0c0c0c;color:#e8e8e8;font:15px/1.45 ui-monospace,Menlo,Consolas,monospace;padding:28px}
  .box{max-width:720px;border:1px solid #333;border-radius:12px;padding:18px 20px;background:#141414}
  h1{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#b7ff4d;margin:0 0 10px}
  .note{opacity:.9;margin-bottom:16px;white-space:pre-wrap}
  .q{color:#52e5ff;margin:14px 0 8px}
  ul{margin:0;padding:0;list-style:none}
  li{padding:6px 0;border-bottom:1px solid #222}
  li.active{color:#fff;font-weight:700}
  li.active:before{content:'◆ ';color:#ff4d9d}
  li:before{content:'◇ ';color:#555}
</style>
<div class="box">
<h1>Your summary is ready</h1>
<div class="note">Link: https://agent-wrapped.princepal.dev/w/demo-recap
Folder: agent-unwrapped-export
Share opens platforms · Save opens export folder</div>
<p class="q">? Share your Wrapped</p>
<ul>
<li class="active">Share (pick a platform)</li>
<li>Save image — open export folder</li>
<li>↺ Replay — open story.html</li>
<li>Copy share link</li>
<li>Done</li>
</ul>
</div>`;
const cliPath = join(dir, 'cli-menu.html');
writeFileSync(cliPath, cliMenuHtml);

const shareCss = resolve('apps/web/src/components/share/share.css');
const webMockHtml = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Recap — Agent Wrapped</title>
<link rel=stylesheet href="file://${shareCss}">
<style>
  body{margin:0;background:#090913;color:#eae7f2;font-family:Inter,system-ui,sans-serif}
  .wrap{max-width:920px;margin:0 auto;padding:32px 20px}
  h1{margin:0 0 6px;font-size:2rem}
  .lede{opacity:.82;margin:0 0 20px}
  dl{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 8px}
  dt{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;opacity:.7}
  dd{margin:4px 0 0;font-size:1.25rem;font-weight:800}
</style>
<div class="wrap lb-detail">
  <h1>Demo developer</h1>
  <p class="lede">The Orchestrator</p>
  <dl>
    <div><dt>Tokens</dt><dd>11.1M</dd></div>
    <div><dt>Sessions</dt><dd>214</dd></div>
    <div><dt>Est. cost</dt><dd>$90</dd></div>
  </dl>
  <section class="aw-ending" aria-label="Share and download">
    <div class="aw-ending-primary">
      <button type="button" class="aw-ending-cta primary">Share</button>
      <button type="button" class="aw-ending-cta outline">Save image</button>
    </div>
    <div class="aw-ending-secondary">
      <a class="aw-ending-link make" href="#">Make yours →</a>
      <button type="button" class="aw-ending-link subtle">Copy link</button>
    </div>
    <p class="aw-ending-note">The link opens your Wrapped preview. Attach exported MP4 and card when posting to X or LinkedIn.</p>
  </section>
</div>`;
const webPath = join(dir, 'web-w.html');
writeFileSync(webPath, webMockHtml);

const browser = await chromium.launch();
const page = await browser.newPage();

async function gotoStoryLastSlide() {
  await page.goto(`file://${storyPath}`);
  await page.evaluate(() => {
    const slides = document.querySelectorAll('.slide');
    if (typeof show === 'function') show(slides.length - 1);
  });
  await page.waitForTimeout(600);
}

await gotoStoryLastSlide();
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: join(artifacts, 'agent-wrapped-ending-mobile.png') });
await page.click('#ending-share');
await page.waitForTimeout(350);
await page.screenshot({ path: join(artifacts, 'agent-wrapped-share-sheet-mobile.png') });
await page.click('#sheet-backdrop');
await page.waitForTimeout(200);
await page.click('#ending-save');
await page.waitForTimeout(350);
await page.screenshot({ path: join(artifacts, 'agent-wrapped-save-sheet-mobile.png') });

await gotoStoryLastSlide();
await page.setViewportSize({ width: 1280, height: 800 });
await page.screenshot({ path: join(artifacts, 'story-final-share-slide.png') });

await page.setViewportSize({ width: 820, height: 520 });
await page.goto(`file://${cliPath}`);
await page.screenshot({ path: join(artifacts, 'cli-last-step-menu.png') });

await page.setViewportSize({ width: 1100, height: 720 });
await page.goto(`file://${webPath}`);
await page.screenshot({ path: join(artifacts, 'web-w-share-page.png') });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`file://${webPath}`);
await page.screenshot({ path: join(artifacts, 'agent-wrapped-web-w-mobile.png') });

await browser.close();
console.log('saved screenshots to', artifacts);