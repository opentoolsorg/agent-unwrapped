export function DemoPreviews() {
  return (
    <section className="aw-demo" id="demo" aria-labelledby="demo-heading">
      <div className="aw-demo-inner aw-wrap">
        <div className="aw-demo-copy">
          <span className="aw-demo-label">Sample recap</span>
          <h2 id="demo-heading">45 seconds.<br />A year of sessions.</h2>
          <p>See the sessions, tokens, streaks, and coding habits that go into an Agent Wrapped recap.</p>
          <a className="aw-text-link" href="/explore">View the leaderboard <span aria-hidden="true">→</span></a>
        </div>
        <video
          className="aw-video"
          src="/agent-wrapped-demo.mp4"
          poster="/agent-wrapped-demo.jpg"
          width={1080}
          height={1350}
          controls
          playsInline
          preload="none"
          aria-label="Agent Wrapped sample recap"
        />
      </div>
    </section>
  );
}
