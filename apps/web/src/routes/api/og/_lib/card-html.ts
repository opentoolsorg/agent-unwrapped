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
<div style="display:flex;flex-direction:column;width:100%;height:100%;font-family:Geist,system-ui,sans-serif;background:#e8e4dc;color:#101010;position:relative;overflow:hidden">
  <div style="display:flex;position:absolute;right:12%;top:18%;width:88px;height:88px;background:#1e4bff;clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)"></div>
  <div style="display:flex;position:absolute;right:8%;bottom:22%;width:64px;height:64px;border-radius:50%;background:#ff6b1a"></div>
  <div style="padding:48px 40px 32px;display:flex;flex-direction:column;flex:1;justify-content:space-between">
    <div style="display:flex;flex-direction:column">
      <div style="display:flex;font-size:14px;font-weight:800;letter-spacing:0.22em;color:#4a463f">AGENT WRAPPED</div>
      <div style="display:flex;margin-top:56px;font-size:18px;font-weight:700;color:#4a463f;letter-spacing:0.14em">${parts.year} · YEAR IN CODE</div>
      <div style="display:flex;margin-top:20px;font-size:104px;font-weight:950;line-height:0.9;letter-spacing:-0.06em">${parts.tokens}</div>
      <div style="display:flex;font-size:20px;font-weight:800;color:#4a463f;letter-spacing:0.18em;margin-top:6px">TOKENS</div>
      <div style="display:flex;margin-top:24px;font-size:48px;font-weight:950;color:#101010">${parts.cost}</div>
      <div style="display:flex;margin-top:10px;font-size:18px;color:#4a463f">${parts.subtitle}</div>
    </div>
    <div style="display:flex;flex-direction:column">
      <div style="display:flex;font-size:34px;font-weight:900;color:#101010;line-height:1.05">${parts.archName}</div>
      ${
        parts.archLine
          ? `<div style="display:flex;margin-top:14px;font-size:18px;color:#4a463f;line-height:1.35;max-width:92%">${parts.archLine}</div>`
          : ''
      }
      <div style="display:flex;margin-top:24px;font-size:17px;color:#4a463f">${parts.name}${parts.handle ? ` · ${parts.handle}` : ''}</div>
      <div style="display:flex;margin-top:32px;font-size:15px;font-weight:700;color:#807a72">npx agent-unwrapped</div>
    </div>
  </div>
</div>`.trim();
}

function socialCardHtml(parts: Record<string, string | number>): string {
  return `
<div style="display:flex;width:100%;height:100%;font-family:Geist,system-ui,sans-serif;background:#0d0d0f;color:#fafafa;overflow:hidden">
  <div style="flex:1.15;padding:56px 52px;display:flex;flex-direction:column;justify-content:center">
    <div style="display:flex;font-size:15px;font-weight:800;letter-spacing:0.18em;color:#3074fe">AGENT WRAPPED · ${parts.year}</div>
    <div style="display:flex;margin-top:22px;font-size:72px;font-weight:950;line-height:0.95;letter-spacing:-0.04em">${parts.tokens}</div>
    <div style="display:flex;font-size:17px;font-weight:800;letter-spacing:0.2em;color:#a1a1aa;margin-top:6px">TOKENS</div>
    <div style="display:flex;margin-top:26px;font-size:44px;font-weight:950;color:#ffd166">${parts.cost}</div>
    <div style="display:flex;margin-top:10px;font-size:17px;color:#a1a1aa">${parts.subtitle}</div>
    <div style="display:flex;margin-top:26px;font-size:15px;color:#d4d4d8">Led by ${parts.top} across ${parts.agents} coding agent${parts.agents === 1 ? '' : 's'}</div>
  </div>
  <div style="display:flex;width:4px;background:linear-gradient(180deg,#3074fe,#48d1ff,#9ae600)"></div>
  <div style="flex:1;padding:56px 48px;display:flex;flex-direction:column;justify-content:center;background:#151518">
    <div style="display:flex;font-size:13px;font-weight:700;letter-spacing:0.14em;color:#3074fe">ARCHETYPE</div>
    <div style="display:flex;margin-top:16px;font-size:38px;font-weight:900;line-height:1.08;color:#fafafa">${parts.archName}</div>
    ${
      parts.archLine
        ? `<div style="display:flex;margin-top:18px;font-size:18px;color:#d4d4d8;line-height:1.4">${parts.archLine}</div>`
        : ''
    }
    <div style="display:flex;gap:4px;margin-top:34px;font-size:16px;color:#fff"><span>${parts.name}</span>${parts.handle ? `<span style="color:#a1a1aa">· ${parts.handle}</span>` : ''}</div>
    <div style="display:flex;margin-top:auto;padding-top:36px;font-size:14px;font-weight:700;color:#71717a">npx agent-unwrapped</div>
  </div>
</div>`.trim();
}