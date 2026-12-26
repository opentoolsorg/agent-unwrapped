import { archetypeForStory } from './archetype';
import { agentLabel, compactNumber, escapeHtml, formatMoney } from './format';
import type { OgLayout, WrappedStory } from './types';

function topAgentLabel(s: WrappedStory): string {
  const id = s.highlights?.topAgent?.id;
  return id ? agentLabel(id) : 'AI agents';
}

export function buildWrappedCardHtml(story: WrappedStory, layout: OgLayout): string {
  const year = new Date(story.generatedAt || Date.now()).getUTCFullYear();
  const arch = story.archetype ? { name: story.archetype, line: '' } : archetypeForStory(story);
  const name = story.displayName || story.handle || 'A developer';
  const handle = story.handle ? escapeHtml(story.handle) : '';
  const agents = story.agents?.length || 0;
  const tokens = compactNumber(story.totals.tokens);
  const cost = formatMoney(story.totals.cost);
  const subtitle = `${story.totals.activeDays} active days · ${agents} agent${agents === 1 ? '' : 's'}`;
  const top = escapeHtml(topAgentLabel(story));

  if (layout === 'card') {
    return portraitCardHtml({
      year,
      tokens,
      cost,
      subtitle,
      archName: escapeHtml(arch.name),
      archLine: escapeHtml(arch.line),
      name: escapeHtml(name),
      handle,
    });
  }

  return socialCardHtml({
    year,
    tokens,
    cost,
    subtitle,
    archName: escapeHtml(arch.name),
    archLine: escapeHtml(arch.line),
    name: escapeHtml(name),
    handle,
    top,
    agents,
  });
}

function portraitCardHtml(parts: Record<string, string | number>): string {
  return `
<div style="display:flex;flex-direction:column;width:100%;height:100%;font-family:system-ui,sans-serif;background:linear-gradient(135deg,#15132a 0%,#0b0b16 55%,#092535 100%);color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:34px;left:-30px;right:-30px;height:54px;background:#ff4d9d;transform:rotate(-2deg)"></div>
  <div style="padding:48px 40px 32px;display:flex;flex-direction:column;flex:1;justify-content:space-between">
    <div>
      <div style="font-size:22px;font-weight:900;letter-spacing:0.12em;color:#120815">AGENT-UNWRAPPED</div>
      <div style="margin-top:48px;font-size:18px;font-weight:800;color:#52e5ff;letter-spacing:0.08em">${parts.year} WRAPPED</div>
      <div style="margin-top:24px;font-size:96px;font-weight:950;line-height:1">${parts.tokens}</div>
      <div style="font-size:22px;font-weight:800;color:#ddd;letter-spacing:0.2em;margin-top:4px">TOKENS</div>
      <div style="margin-top:28px;font-size:56px;font-weight:950;color:#ffd166">${parts.cost}</div>
      <div style="margin-top:12px;font-size:20px;color:#aaa3bd">${parts.subtitle}</div>
    </div>
    <div>
      <div style="font-size:38px;font-weight:900;color:#b7ff4d">${parts.archName}</div>
      ${
        parts.archLine
          ? `<div style="margin-top:16px;font-size:20px;color:#eee;line-height:1.35;max-width:92%">${parts.archLine}</div>`
          : ''
      }
      <div style="margin-top:28px;font-size:18px;color:#ffffff99">${parts.name}${parts.handle ? ` · ${parts.handle}` : ''}</div>
      <div style="margin-top:40px;font-size:17px;font-weight:700;color:#ffffff55">npx agent-unwrapped</div>
    </div>
  </div>
</div>`.trim();
}

function socialCardHtml(parts: Record<string, string | number>): string {
  return `
<div style="display:flex;width:100%;height:100%;font-family:system-ui,sans-serif;background:linear-gradient(125deg,#15132a 0%,#0b0b16 50%,#092535 100%);color:#fff;overflow:hidden">
  <div style="flex:1.15;padding:56px 52px;display:flex;flex-direction:column;justify-content:center">
    <div style="font-size:16px;font-weight:800;letter-spacing:0.18em;color:#52e5ff">AGENT WRAPPED · ${parts.year}</div>
    <div style="margin-top:20px;font-size:72px;font-weight:950;line-height:0.95">${parts.tokens}</div>
    <div style="font-size:18px;font-weight:800;letter-spacing:0.22em;color:#c4c4cc;margin-top:6px">TOKENS</div>
    <div style="margin-top:28px;font-size:44px;font-weight:950;color:#ffd166">${parts.cost}</div>
    <div style="margin-top:10px;font-size:18px;color:#aaa3bd">${parts.subtitle}</div>
    <div style="margin-top:28px;font-size:16px;color:#ffffffaa">Led by ${parts.top} across ${parts.agents} coding agent${parts.agents === 1 ? '' : 's'}</div>
  </div>
  <div style="width:4px;background:linear-gradient(180deg,#ff4d9d,#52e5ff,#b7ff4d)"></div>
  <div style="flex:1;padding:56px 48px;display:flex;flex-direction:column;justify-content:center;background:rgba(0,0,0,0.22)">
    <div style="font-size:14px;font-weight:700;letter-spacing:0.14em;color:#ff4d9d">ARCHETYPE</div>
    <div style="margin-top:16px;font-size:40px;font-weight:900;line-height:1.1;color:#b7ff4d">${parts.archName}</div>
    ${
      parts.archLine
        ? `<div style="margin-top:20px;font-size:19px;color:#eee;line-height:1.4">${parts.archLine}</div>`
        : ''
    }
    <div style="margin-top:36px;font-size:17px;color:#fff">${parts.name}${parts.handle ? `<span style="color:#ffffff88"> · ${parts.handle}</span>` : ''}</div>
    <div style="margin-top:auto;padding-top:40px;font-size:15px;font-weight:700;color:#ffffff66">agent-wrapped.princepal.dev</div>
  </div>
</div>`.trim();
}