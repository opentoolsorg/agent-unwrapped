import { forwardRef, useEffect, useState } from 'react';
import './demo-previews.css';

const STORY_SLIDES = [
  { kicker: 'tokens', stat: '2.43B', sub: 'across 2 agents this year' },
  { kicker: 'projects', stat: '76', sub: 'repos touched — names you approve' },
  { kicker: 'archetype', stat: 'The Orchestrator', sub: 'max 12 agents at once' },
] as const;

export const DemoPreviews = forwardRef<HTMLElement>(function DemoPreviews(_, ref) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % STORY_SLIDES.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, []);

  const current = STORY_SLIDES[slide];

  return (
    <section ref={ref} className="aw-section" id="demo" aria-labelledby="demo-heading">
      <div className="aw-section-head">
        <h2 id="demo-heading">See your Wrapped before you run it</h2>
        <p>Interactive story slides and cinematic MP4 — generated locally from your agent usage.</p>
      </div>
      <div className="aw-demo-grid">
        <article className="aw-demo-card">
          <span className="aw-demo-card-label">Interactive story</span>
          <div className="aw-story-stage" aria-live="polite">
            <span className="aw-story-kicker">{current.kicker}</span>
            <p className="aw-story-stat">{current.stat}</p>
            <p className="aw-story-sub">{current.sub}</p>
            <div className="aw-story-dots" aria-hidden>
              {STORY_SLIDES.map((_, i) => (
                <span key={i} data-active={i === slide ? 'true' : 'false'} />
              ))}
            </div>
          </div>
          <p className="aw-demo-caption">Self-contained HTML you can open offline</p>
        </article>
        <article className="aw-demo-card">
          <span className="aw-demo-card-label">Cinematic video</span>
          <div className="aw-video-frame">
            <div
              className="aw-video-gradient"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 30% 20%, rgba(48,116,254,0.35), transparent 50%), radial-gradient(circle at 70% 80%, rgba(72,209,255,0.18), transparent 45%), linear-gradient(180deg, #151518, #0d0d0f)',
              }}
            />
            <span className="aw-play" aria-hidden>
              ▶
            </span>
            <div className="aw-video-content">
              <p className="aw-video-title">Your agents, unwrapped</p>
              <p className="aw-video-meta">Portrait 9:16 · 60s · original soundtrack</p>
            </div>
          </div>
          <p className="aw-demo-caption">Remotion render — no server uploads</p>
        </article>
      </div>
    </section>
  );
});