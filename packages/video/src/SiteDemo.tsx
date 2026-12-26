import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';

export const SITE_DEMO_FPS = 30;
const SHOTS = [150, 150, 180, 180, 180, 180, 180, 150];

export const SITE_DEMO_FRAMES = SHOTS.reduce((total, length) => total + length, 0);

const INK = '#10110e';
const PAPER = '#f4f2eb';
const LIME = '#d2ff40';
const GREEN = '#36c563';
const DIM = '#abb6a1';
const MONO = 'ui-monospace, Menlo, monospace';

function enter(frame: number, delay = 0, length = 24) {
  return interpolate(frame, [delay, delay + length], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
}

function Shot({ index, dark = false, children }: { index: number; dark?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame();
  const entrance = enter(frame, 3);
  const foreground = dark ? PAPER : INK;
  const muted = dark ? DIM : '#53564d';

  return (
    <AbsoluteFill style={{ background: dark ? INK : PAPER, color: foreground, padding: 72, fontFamily: 'Arial, sans-serif' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: MONO, fontSize: 22, fontWeight: 700 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ background: LIME, color: INK, border: '2px solid currentColor', padding: '5px 9px', borderRadius: 8 }}>›_</span>
          AGENT WRAPPED
        </span>
        <span style={{ color: muted }}>SAMPLE RECAP</span>
      </header>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 32, opacity: entrance, transform: `translateY(${(1 - entrance) * 32}px)` }}>
        {children}
      </div>
      <footer style={{ display: 'flex', flexDirection: 'column', gap: 16, color: muted, fontFamily: MONO, fontSize: 19 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {SHOTS.map((length, step) => (
            <div key={step} style={{ flex: 1, height: 5, background: dark ? '#363b31' : '#d7d8cc', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${step === index ? (frame + 1) / length * 100 : step < index ? 100 : 0}%`, height: '100%', background: dark ? LIME : INK }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>AGENT-WRAPPED.PRINCEPAL.DEV</span>
          <span>{String(index + 1).padStart(2, '0')} / 08</span>
        </div>
      </footer>
    </AbsoluteFill>
  );
}

function Title({ children, size = 98 }: { children: ReactNode; size?: number }) {
  return <h1 style={{ margin: 0, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.066em', fontWeight: 900 }}>{children}</h1>;
}

function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p style={{ margin: 0, fontFamily: MONO, color: dark ? LIME : '#305c34', fontSize: 23, fontWeight: 700, letterSpacing: 3 }}>{children}</p>;
}

function Detail({ children }: { children: ReactNode }) {
  return <p style={{ margin: 0, maxWidth: 830, fontSize: 36, lineHeight: 1.25 }}>{children}</p>;
}

const ACTIVITY = [
  0, 2, 1, 4, 0, 3, 1, 2, 3, 0, 4, 1, 2, 0, 1, 3, 4, 2,
  0, 2, 1, 3, 0, 4, 3, 1, 2, 3, 1, 1, 0, 3, 4, 3, 3, 4,
  2, 0, 1, 4, 3, 0, 2, 2, 3, 1, 4, 0, 2, 3, 4, 1, 2, 4,
];

function Activity({ columns = 9 }: { columns?: number }) {
  const frame = useCurrentFrame();
  const colors = ['#e3e4da', '#c1e9c6', '#87d995', '#55ce72', '#26b453'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 11 }}>
      {ACTIVITY.map((value, index) => (
        <div key={index} style={{ height: 59, borderRadius: 10, background: colors[value], opacity: enter(frame, 7 + index * 0.9, 15) }} />
      ))}
    </div>
  );
}

function Meter({ items, dark = false }: { items: ReadonlyArray<readonly [string, number, string]>; dark?: boolean }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 28 }}>
      {items.map(([label, fraction, number], index) => (
        <div key={label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 31, marginBottom: 12 }}>
            <span>{label}</span><span style={{ fontFamily: MONO }}>{number}</span>
          </div>
          <div style={{ background: dark ? '#32372d' : '#ddded2', height: 21, borderRadius: 6, overflow: 'hidden' }}>
            <div style={{ width: `${fraction * enter(frame, 18 + index * 10, 46) * 100}%`, height: '100%', background: dark ? LIME : GREEN }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Count({ total, suffix = '' }: { total: number; suffix?: string }) {
  const frame = useCurrentFrame();
  return <>{Math.round(total * enter(frame, 10, 60)).toLocaleString('en-US')}{suffix}</>;
}

function Intro() {
  return (
    <Shot index={0}>
      <Title size={141}>Your year<br />in code.</Title>
      <Detail>Three coding agents. One recap.</Detail>
      <div style={{ marginTop: 26 }}><Activity /></div>
    </Shot>
  );
}

function Sessions() {
  return (
    <Shot index={1} dark>
      <Label dark>THE SESSIONS</Label>
      <Title size={180}><Count total={312} /></Title>
      <Detail>coding sessions across Claude Code, Codex, and OpenCode.</Detail>
      <Meter dark items={[[ 'Claude Code', 1, '152' ], [ 'Codex', 110 / 152, '110' ], [ 'OpenCode', 50 / 152, '50' ]]} />
    </Shot>
  );
}

function ActiveDays() {
  return (
    <Shot index={2}>
      <Label>THE CALENDAR</Label>
      <Title size={133}><Count total={84} /> active days.</Title>
      <Activity columns={9} />
      <Detail>Ten days in a row was the longest streak.</Detail>
    </Shot>
  );
}

function Tokens() {
  return (
    <Shot index={3} dark>
      <Label dark>THE TOKENS</Label>
      <Title size={168}>2.43B</Title>
      <Detail>tokens processed, with cache reads making up most of that work.</Detail>
      <Meter dark items={[[ 'Cache reads', 0.92, '92%' ], [ 'Other tokens', 0.08, '8%' ]]} />
    </Shot>
  );
}

function Projects() {
  return (
    <Shot index={4}>
      <Label>THE PROJECTS</Label>
      <Title size={135}><Count total={76} /> repos.</Title>
      <Detail>The busiest projects covered a site, command-line tools, and shared packages.</Detail>
      <Meter items={[[ 'Site', 1, '64' ], [ 'CLI', 52 / 64, '52' ], [ 'Shared packages', 37 / 64, '37' ]]} />
    </Shot>
  );
}

function Parallel() {
  const frame = useCurrentFrame();
  return (
    <Shot index={5} dark>
      <Label dark>THE PEAK</Label>
      <Title size={142}>12 at once.</Title>
      <Detail>That’s how many sessions were running at the same time.</Detail>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 24 }}>
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index} style={{ background: index % 3 === 0 ? LIME : '#262d21', border: '2px solid #495641', borderRadius: 16, padding: 26, color: index % 3 === 0 ? INK : LIME, fontFamily: MONO, fontSize: 38, opacity: enter(frame, 18 + index * 5) }}>›_</div>
        ))}
      </div>
    </Shot>
  );
}

function Archetype() {
  return (
    <Shot index={6}>
      <Label>THE ARCHETYPE</Label>
      <div style={{ background: LIME, padding: 54, border: '3px solid #10110e', boxShadow: '12px 12px #10110e', borderRadius: 26, transform: 'rotate(-2deg)' }}>
        <div style={{ fontFamily: MONO, marginBottom: 30, fontSize: 44 }}>›_</div>
        <Title size={108}>The<br />Orchestrator</Title>
      </div>
      <Detail>Managing work across multiple coding agents.</Detail>
    </Shot>
  );
}

function End() {
  return (
    <Shot index={7} dark>
      <Label dark>AGENT WRAPPED</Label>
      <Title size={126}>Make yours.</Title>
      <Detail>Generate a recap from the coding agents on your machine.</Detail>
      <div style={{ alignSelf: 'flex-start', background: LIME, color: INK, padding: '22px 28px', borderRadius: 14, fontSize: 31, fontWeight: 800 }}>
        agent-wrapped.princepal.dev
      </div>
    </Shot>
  );
}

export function SiteDemo() {
  const scenes = [Intro, Sessions, ActiveDays, Tokens, Projects, Parallel, Archetype, End];
  return scenes.map((Scene, index) => (
    <Sequence key={Scene.name} from={SHOTS.slice(0, index).reduce((start, length) => start + length, 0)} durationInFrames={SHOTS[index]}>
      <Scene />
    </Sequence>
  ));
}
