import tokens from './tokens.json' with { type: 'json' };
import { storyRootBlock } from './css.mjs';

const { color, typography, layout, effects, themes } = tokens;

function themeVars(theme) {
  return `
body.theme-${theme.id} {
  --theme-bg: ${theme.background};
  --theme-ink: ${theme.ink};
  --theme-muted: ${theme.muted};
  --theme-accent: ${theme.accent};
  --theme-accent2: ${theme.accent2};
  --grain-opacity: ${theme.grain};
}`;
}

/** Full stylesheet for packages/story/template/story.html */
export function storyStylesheet() {
  return `
${storyRootBlock()}
${themeVars(themes.print)}
${themeVars(themes.pop)}
${themeVars(themes.terminal)}
body.theme-print { color-scheme: light; }
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:${color.background};color:var(--ink);display:grid;place-items:center;overflow:hidden;font-family:${typography.fontSans}}
body.theme-print,body.theme-pop,body.theme-terminal{background:${color.background}}
.stage{position:relative;width:min(100vw,56.25vh);height:min(100vh,177.78vw);max-width:${layout.stageMaxWidth};max-height:${layout.stageMaxHeight};background:var(--panel);border-radius:${layout.radiusStage};box-shadow:${effects.shadow.stage};overflow:hidden;border:1px solid ${color.border}}
.stage-inner{position:absolute;inset:0;background:var(--theme-bg, var(--panel));color:var(--theme-ink, var(--ink));transition:background .3s ${tokens.motion.easing.standard}, color .3s ${tokens.motion.easing.standard}}
.noise,.grain{position:absolute;inset:0;pointer-events:none}
.noise{opacity:.12;background-image:linear-gradient(${effects.noise.line} 1px,transparent 1px),linear-gradient(90deg,${effects.noise.line} 1px,transparent 1px);background-size:${effects.noise.cell} ${effects.noise.cell};mask-image:radial-gradient(circle at center,black,transparent 80%)}
.grain{opacity:var(--grain-opacity, ${effects.filmGrain.opacity});background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");mix-blend-mode:overlay}
.slide{position:absolute;inset:0;padding:56px 34px 72px;display:none;flex-direction:column;justify-content:center;gap:22px;z-index:2}
.slide.active{display:flex;animation:in ${tokens.motion.duration.slide} ${tokens.motion.easing.emphasized} both}
@keyframes in{from{opacity:0;transform:translateY(16px) scale(.985)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.slide.active{animation:none}.orb,.tape{animation:none!important}.progress i.now:before{animation:none!important;transform:scaleX(1)}}
.kicker{font-size:13px;letter-spacing:${typography.letterSpacing.kicker};text-transform:uppercase;color:var(--theme-muted, var(--muted));font-weight:${typography.weight.bold}}
body.theme-terminal .kicker{color:var(--theme-accent);font-family:var(--font-mono)}
.huge{font-size:clamp(52px,13vw,96px);line-height:${typography.lineHeight.snug};font-weight:${typography.weight.black};letter-spacing:${typography.letterSpacing.tight}}
.cover .huge{font-size:clamp(46px,11.5vw,84px)}
body.theme-print .huge{font-family:${typography.fontDisplay};letter-spacing:-.06em;color:var(--theme-ink)}
body.theme-pop .huge .gradient{background:none;color:var(--theme-accent)}
.big{font-size:clamp(38px,10vw,70px);line-height:.92;font-weight:${typography.weight.black};letter-spacing:${typography.letterSpacing.snug}}
.mid{font-size:clamp(24px,6vw,42px);line-height:1;font-weight:${typography.weight.bold};letter-spacing:${typography.letterSpacing.snug}}
.muted{color:var(--theme-muted, var(--muted));font-size:16px;line-height:${typography.lineHeight.relaxed}}
.accent{color:var(--lime)}.pink{color:var(--hot)}.cyan{color:var(--cyan)}.amber{color:var(--amber)}.primary{color:var(--primary)}
.row{display:flex;align-items:center;gap:12px}.wrap{flex-wrap:wrap}
.pill{border:1px solid ${color.borderStrong};background:${color.overlay};border-radius:${layout.radiusPill};padding:8px 12px;color:var(--theme-ink, #eee);font-size:13px;font-weight:650}
.bar{height:16px;border-radius:99px;background:${color.overlay};overflow:hidden;display:flex}.bar span{display:block;height:100%}
.card{background:linear-gradient(145deg,${color.overlay},#ffffff06);border:1px solid ${color.borderStrong};border-radius:22px;padding:18px;box-shadow:${effects.shadow.card}}
.list{display:grid;gap:10px}.item{display:flex;justify-content:space-between;gap:14px;align-items:center;padding:10px 0;border-bottom:1px solid ${color.border}}.item:last-child{border-bottom:0}
.num{font-variant-numeric:tabular-nums;font-weight:${typography.weight.black}}
.calendar{display:grid;grid-template-columns:repeat(14,1fr);gap:4px}.day{aspect-ratio:1;border-radius:3px;background:#ffffff12}.day.l1{background:#1036a0}.day.l2{background:#3074fe}.day.l3{background:#48d1ff}.day.l4{background:#9ae600}
.orb{position:absolute;border-radius:50%;filter:blur(${effects.blur.orb});opacity:.45;animation:float ${tokens.motion.duration.ambient} ease-in-out infinite alternate;z-index:0}
.o1{width:220px;height:220px;background:${color.orb.violet};top:-70px;right:-70px}
.o2{width:170px;height:170px;background:${color.orb.cyan};bottom:-50px;left:-60px;animation-delay:1s}
@keyframes float{to{transform:translateY(18px) rotate(8deg)}}
.tape{position:absolute;top:64px;left:-44px;transform:rotate(-9deg);background:linear-gradient(90deg,var(--hot),var(--amber));color:#140711;padding:9px 58px;font-weight:${typography.weight.black};font-size:14px;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 8px 30px #0007;z-index:2}
.progress{position:absolute;top:12px;left:14px;right:14px;display:flex;gap:5px;z-index:5}
.progress i{height:4px;flex:1;background:#ffffff2a;border-radius:99px;overflow:hidden}
.progress i:before{content:"";display:block;height:100%;width:0;background:var(--theme-accent, var(--primary))}
.progress i.done:before{width:100%}
.progress i.now:before{width:100%;transform-origin:left;animation:fill ${tokens.motion.duration.progress} linear forwards}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
body.manual .progress i.now:before{animation:none;transform:scaleX(1)}
.theme-bar{position:absolute;top:38px;left:14px;right:14px;display:flex;gap:6px;z-index:6;justify-content:center}
.theme-bar button{border:1px solid ${color.borderStrong};background:#00000040;color:var(--theme-ink, #fff);border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer}
.theme-bar button[aria-pressed=true]{border-color:var(--primary);box-shadow:0 0 0 1px color-mix(in srgb, var(--primary) 40%, transparent)}
.hint{position:absolute;bottom:52px;left:0;right:0;text-align:center;color:#ffffff75;font-size:11px;letter-spacing:.04em;z-index:3;padding:0 1rem;line-height:1.35}
.controls{position:absolute;right:14px;bottom:14px;display:flex;gap:8px;z-index:6}
body.theme-print .hint,body.theme-pop .hint{color:#00000055}
body.theme-print .controls button,body.theme-pop .controls button{color:var(--theme-ink,#101010);border-color:#00000022;background:#0000000d}
body.theme-terminal .controls button{color:var(--theme-ink)}
.controls button,.sharebtn{border:1px solid ${color.borderStrong};background:${color.overlay};color:white;border-radius:${layout.radiusPill};padding:9px 12px;font-weight:800;font-size:12px;cursor:pointer}
.controls button:hover,.sharebtn:hover{background:#ffffff22}
body.export .controls,body.export .hint,body.export .watermark,body.export .theme-bar{display:none}
body.export .slide.active{animation:none}
body.export .stage{width:100vw;height:100vh;max-width:none;max-height:none;border-radius:0}
.shareactions{display:flex;gap:10px;flex-wrap:wrap}
.sharebtn.primary{background:var(--primary);color:#fff;border-color:transparent}
.sharebtn.primary:hover{filter:brightness(1.08)}
.phone{border:10px solid #050508;border-radius:${layout.radiusPhone};box-shadow:${effects.shadow.phone};background:#111;padding:12px}
.avatar{display:grid;place-items:center;width:76px;height:76px;border-radius:26px;background:linear-gradient(135deg,var(--hot),var(--violet),var(--cyan));font-size:40px;font-weight:${typography.weight.black};color:#090911}
.watermark{position:absolute;bottom:42px;left:0;right:0;text-align:center;color:#ffffff38;font-size:11px;letter-spacing:${typography.letterSpacing.caps};text-transform:uppercase;z-index:2}
.word{font-size:clamp(32px,9vw,58px);font-weight:${typography.weight.black};letter-spacing:-.05em;line-height:1;color:var(--lime);word-break:break-word}
.mini{font-size:13px;color:var(--muted)}.stack{display:grid;gap:12px}.quote{font-size:24px;line-height:1.22;font-weight:850}
.gradient{background:linear-gradient(90deg,var(--primary),var(--cyan),var(--lime),var(--amber));-webkit-background-clip:text;background-clip:text;color:transparent}
body.theme-print .gradient{background:none;color:var(--theme-accent);-webkit-text-fill-color:var(--theme-accent)}
.print-burst{position:absolute;right:8%;top:42%;width:88px;height:88px;background:var(--theme-accent);clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.print-smile{position:absolute;right:6%;bottom:26%;width:64px;height:64px;border-radius:50%;background:var(--theme-accent2)}
`.trim();
}