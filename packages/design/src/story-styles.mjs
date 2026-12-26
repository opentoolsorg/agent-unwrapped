import tokens from './tokens.json' with { type: 'json' };
import { storyRootBlock } from './css.mjs';

const { color, typography, layout, effects, motion, themes } = tokens;
const TONES = ['paper', 'ink', 'accent'];
const EASE = motion.easing.emphasized;

function themeVars(theme) {
  const vars = TONES.flatMap((name) => {
    const tone = theme.tones[name];
    return [
      `--${name}-bg:${tone.background}`,
      `--${name}-ink:${tone.ink}`,
      `--${name}-muted:${tone.muted}`,
      `--${name}-mark:${tone.mark}`,
      `--${name}-soft:${tone.soft}`,
    ];
  });
  return `body.theme-${theme.id}{${vars.join(';')};--grain-opacity:${theme.grain}}`;
}

function toneRule(name) {
  const vars = ['bg', 'ink', 'muted', 'mark', 'soft'].map((part) => `--${part}:var(--${name}-${part})`);
  return `.stage[data-tone=${name}]{${vars.join(';')}}`;
}

/** Full stylesheet for packages/story/template/story.html */
export function storyStylesheet() {
  return `
${storyRootBlock()}
${Object.values(themes).map(themeVars).join('\n')}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:${color.background};display:grid;place-items:center;overflow:hidden;font-family:Archivo,"Helvetica Neue",Arial,sans-serif}
body.theme-terminal{font-family:ui-monospace,Menlo,Consolas,monospace}
.stage{container-type:size;position:relative;width:min(100vw,56.25vh);height:min(100vh,177.78vw);max-width:${layout.stageMaxWidth};max-height:${layout.stageMaxHeight};background:var(--bg);color:var(--ink);border-radius:${layout.radiusStage};box-shadow:${effects.shadow.stage};overflow:hidden;transition:background .45s ${EASE},color .3s}
${TONES.map(toneRule).join('\n')}
.grain{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:var(--grain-opacity);background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");mix-blend-mode:overlay}

.progress{position:absolute;top:14px;left:20px;right:20px;display:flex;gap:4px;z-index:5}
.progress i{height:4px;flex:1;background:var(--soft);border-radius:4px;overflow:hidden}
.progress i:before{content:"";display:block;height:100%;width:100%;background:var(--ink);transform:scaleX(0);transform-origin:left}
.progress i.done:before,.progress i.now:before{transform:none}
body.playing .progress i.now:before{animation:fill ${motion.duration.progress} linear both}
.topline{position:absolute;top:30px;left:20px;right:20px;display:flex;justify-content:space-between;align-items:center;z-index:5;font:700 12px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;text-transform:uppercase}
.brand{display:flex;align-items:center;gap:9px}
.brand i{font-style:normal;background:var(--accent-bg);color:var(--accent-ink);border:1.5px solid var(--ink);border-radius:6px;padding:4px 6px}
.count{color:var(--muted)}

.slide{position:absolute;inset:64px 0 66px;padding:0 28px;display:none;flex-direction:column;justify-content:center;gap:2.6cqh;z-index:2}
.slide.active{display:flex}
.kicker{font:700 13px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.huge,.big,.badge{font-weight:${typography.weight.black};letter-spacing:-.06em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.huge{font-size:20cqw;line-height:.92}
.big{font-size:14.5cqw;line-height:.96}
.cover .huge{font-size:16.5cqw}
.phrase{font-size:12.5cqw}
body.theme-terminal :is(.huge,.big,.badge){letter-spacing:-.08em}
body.theme-terminal .huge{font-size:14.5cqw}
body.theme-terminal .big{font-size:12cqw}
.mark{color:var(--mark)}
.quote{font-size:5.2cqw;line-height:1.25;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
.muted{color:var(--muted);font-size:15px;line-height:1.45}

.meter{list-style:none;margin:0;padding:0;display:grid;gap:2.1cqh}
.meter li{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;font-size:17px;font-weight:750;letter-spacing:-.01em}
.meter span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.meter b{font:700 14px/1.5 ui-monospace,Menlo,Consolas,monospace}
.meter small{grid-column:1/-1;color:var(--muted);font-size:13px;font-weight:600}
.meter i{grid-column:1/-1;height:12px;margin-top:6px;background:var(--soft);border-radius:4px;overflow:hidden}
.meter u{display:block;height:100%;background:var(--mark);border-radius:4px;transform-origin:left}

.pills{display:flex;flex-wrap:wrap;gap:8px}
.pills span{border:1.5px solid var(--ink);border-radius:${layout.radiusPill};padding:7px 12px;font-size:13px;font-weight:750}
.calendar{display:grid;grid-template-columns:repeat(14,1fr);gap:4px}
.calendar i{aspect-ratio:1;border-radius:4px;background:color-mix(in srgb,var(--mark) calc(var(--level)*25%),var(--soft))}
.clock{display:flex;align-items:flex-end;gap:3px;height:22cqh}
.clock i{flex:1;background:var(--soft);border-radius:3px 3px 0 0;transform-origin:bottom}
.clock .peak{background:var(--mark)}
.axis{display:flex;justify-content:space-between;margin-top:-1.4cqh;color:var(--muted);font:600 11px/1 ui-monospace,Menlo,Consolas,monospace}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.tiles i{font:700 16px/1 ui-monospace,Menlo,Consolas,monospace;display:grid;place-items:center;aspect-ratio:1;border:1.5px solid var(--ink);border-radius:10px}
.tiles i:nth-child(3n+1){background:var(--mark);color:var(--bg)}
.badge{align-self:flex-start;background:var(--ink-bg);color:var(--ink-ink);font-size:11.5cqw;line-height:1;padding:7cqw 6cqw;border-radius:22px;transform:rotate(-2deg)}
.badge i{display:block;margin-bottom:4cqw;font:700 22px/1 ui-monospace,Menlo,Consolas,monospace;color:var(--ink-mark)}
#card{width:auto;max-width:100%;height:62cqh;align-self:center;border-radius:16px}

.start{display:flex;flex-wrap:wrap;gap:10px}
.sharebar{margin:10px 0 0;padding:12px 14px;border:1.5px solid var(--ink);border-radius:18px;background:color-mix(in srgb,var(--bg) 92%,var(--ink) 8%)}
.slide.share{overflow:auto}
.slide.share #card{height:42cqh;max-height:320px}
.slide.share .sharebar-hint{font-size:10px;line-height:1.4;margin:8px 0 0;opacity:.82}
.slide.share .sharebar textarea{min-height:52px;font-size:12px}
.slide.share .sharebar-actions .sharebtn{font-size:11px;min-height:38px;padding:0 12px}
.sharebar-label{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px}
.sharebar textarea{width:100%;min-height:72px;resize:vertical;border:1.5px solid var(--ink);border-radius:12px;padding:10px 12px;font:inherit;background:var(--bg);color:inherit}
.sharebar-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.sharebar-actions a.sharebtn{display:inline-flex;align-items:center;text-decoration:none;color:inherit}
.sharebar-hint{margin:10px 0 0;font-size:11px;line-height:1.45;opacity:.78}
.controls{position:absolute;left:20px;right:20px;bottom:14px;display:flex;align-items:center;gap:8px;z-index:6}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
.controls>button,.sharebtn{min-height:36px;border:1.5px solid var(--ink);background:transparent;border-radius:${layout.radiusPill};padding:0 13px;font-weight:800;font-size:12px}
.sharebtn{min-height:46px;padding:0 18px;font-size:15px}
.sharebtn.primary,.controls>button:hover,.sharebtn:hover{background:var(--ink);color:var(--bg)}
.theme-bar{display:flex;gap:2px;margin-right:auto}
.theme-bar button{width:30px;height:36px;padding:0;border:0;background:none;display:grid;place-items:center}
.theme-bar button:before{content:"";width:18px;height:18px;border-radius:50%;border:1.5px solid var(--ink)}
${Object.values(themes).map((theme) => `.theme-bar [data-theme=${theme.id}]:before{background:linear-gradient(90deg,${theme.tones.accent.background} 50%,${theme.tones.ink.background} 50%)}`).join('\n')}
.theme-bar [aria-pressed=true]:before{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}

body.export .controls,body.export .start{display:none}
body.export .stage{width:100vw;height:100vh;max-width:none;max-height:none;border-radius:0;transition:none}

@media(prefers-reduced-motion:no-preference){
body:not(.export) .slide.active>*{animation:rise .6s ${EASE} both}
${[2, 3, 4, 5, 6].map((n) => `body:not(.export) .slide.active>:nth-child(${n}){animation-delay:${(n - 1) * 90}ms}`).join('\n')}
body:not(.export) .active .meter u{animation:fill .9s calc(.35s + var(--i,0)*.09s) ${EASE} both}
body:not(.export) .active .clock i{animation:grow .7s calc(.25s + var(--i)*.025s) ${EASE} both}
body:not(.export) .active .calendar i{animation:pop .4s calc(.2s + var(--i)*.008s) ${EASE} both}
body:not(.export) .active .tiles i{animation:pop .45s calc(.35s + var(--i)*.07s) ${EASE} both}
body:not(.export) .slide.active>.badge{animation:stamp .6s .1s ${EASE} both}
}
@media(prefers-reduced-motion:reduce){.stage{transition:none}body.playing .progress i.now:before{animation:none}}
@keyframes rise{from{opacity:0;transform:translateY(22px)}}
@keyframes fill{from{transform:scaleX(0)}}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes stamp{from{opacity:0;transform:rotate(6deg) scale(1.35)}}
`.trim();
}
