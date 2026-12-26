import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createSoundtrack } from '@agent-unwrapped/story/soundtrack';
import type { LeaderboardEntry } from '../../server/leaderboard/functions';
import { ShareBar } from '../share/ShareBar';
import { agentLabel, formatCost, formatCount, formatDays, formatTokens } from './format';

/** Six beats of the soundtrack. */
const SCENE_MS = 3750;

/** Stops the player that plays now, so two recaps never play at the same time. */
let stopOther: (() => void) | null = null;

function Stat({ value, unit, note }: { value: string; unit: string; note?: string }) {
  return (
    <>
      <p className="rp-value">{value}</p>
      <p className="rp-unit">{unit}</p>
      {note && <p className="rp-note">{note}</p>}
    </>
  );
}

function AgentShares({ entry }: { entry: LeaderboardEntry }) {
  const total = entry.agents.reduce((sum, agent) => sum + agent.tokens, 0) || 1;
  const top = [...entry.agents].sort((a, b) => b.tokens - a.tokens).slice(0, 4);
  return (
    <>
      <p className="rp-unit">The lineup</p>
      <ul className="rp-agents">
        {top.map((agent) => {
          const share = Math.round((agent.tokens / total) * 100);
          return (
            <li key={agent.id}>
              <span>{agentLabel(agent.id)}</span>
              <span>{share}%</span>
              <i style={{ width: `${Math.max(share, 2)}%` }} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

function scenesFor(entry: LeaderboardEntry): ReactNode[] {
  return [
    <Stat value={entry.name} unit="Agents, unwrapped." note={`From ${formatDays(entry.days)} of coding`} />,
    <Stat value={formatTokens(entry.tokens)} unit="tokens" note={`About ${formatCost(entry.cost)} at API prices`} />,
    <Stat value={formatCount(entry.sessions)} unit="coding sessions" note={`Active on ${formatDays(entry.activeDays)}`} />,
    <AgentShares entry={entry} />,
    <Stat value={entry.archetype} unit={entry.name} note="npx agent-unwrapped" />,
  ];
}

/** Plays a short recap from the saved numbers, so nobody has to upload a video file. */
export function RecapPlayer({ entry, pageUrl }: { entry: LeaderboardEntry; pageUrl?: string }) {
  const scenes = scenesFor(entry);
  const last = scenes.length - 1;
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [music, setMusic] = useState(true);
  const soundtrack = useRef<ReturnType<typeof createSoundtrack> | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (scene === last) setPlaying(false);
      else setScene(scene + 1);
    }, SCENE_MS);
    return () => clearTimeout(timer);
  }, [playing, scene, last]);

  useEffect(() => {
    if (playing && music) soundtrack.current?.play();
    else soundtrack.current?.pause(scene === last ? 2 : 0.3);
  }, [playing, music, scene, last]);

  useEffect(() => {
    if (playing) soundtrack.current?.chime();
  }, [playing, scene]);

  useEffect(() => {
    const stop = () => setPlaying(false);
    const stopWhenHidden = () => document.hidden && stop();
    if (playing) {
      stopOther?.();
      stopOther = stop;
      document.addEventListener('visibilitychange', stopWhenHidden);
    }
    return () => {
      if (stopOther === stop) stopOther = null;
      document.removeEventListener('visibilitychange', stopWhenHidden);
    };
  }, [playing]);

  useEffect(() => () => soundtrack.current?.close(), []);

  function toggle() {
    soundtrack.current ??= createSoundtrack();
    if (!playing && scene === last) setScene(0);
    setPlaying(!playing);
  }

  return (
    <section className="rp" data-scene={scene} data-playing={playing} aria-label={`${entry.name}'s recap`}>
      <div className="rp-progress" aria-hidden="true">
        {scenes.map((_, index) => (
          <span key={index} data-state={index < scene ? 'done' : index === scene ? 'current' : 'next'} />
        ))}
      </div>
      <div className="rp-top">
        <span><i aria-hidden="true">›_</i>Agent Wrapped</span>
        <button type="button" onClick={() => setMusic(!music)} aria-pressed={music}>Music: {music ? 'on' : 'off'}</button>
      </div>
      <div className="rp-scene" key={scene}>{scenes[scene]}</div>
      <div className="rp-controls">
        <button type="button" onClick={() => setScene(Math.max(0, scene - 1))} disabled={scene === 0} aria-label="Previous scene">←</button>
        <button type="button" className="rp-play" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" onClick={() => setScene(Math.min(last, scene + 1))} disabled={scene === last} aria-label="Next scene">→</button>
      </div>
      {pageUrl && (
        <ShareBar
          compact
          pageUrl={pageUrl}
          headline={entry}
          downloadCardHref={`/api/og/card/${encodeURIComponent(entry.id)}?download=1`}
          downloadVideoHref={`/api/media/w/${encodeURIComponent(entry.id)}/video`}
        />
      )}
    </section>
  );
}
