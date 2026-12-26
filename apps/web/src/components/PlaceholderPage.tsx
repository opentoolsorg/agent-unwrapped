type PlaceholderPageProps = {
  title: string
  phase?: string
}

export function PlaceholderPage({ title, phase = 'Phase 3' }: PlaceholderPageProps) {
  return (
    <main>
      <h1>{title}</h1>
      <p>
        Scaffold route for Agent Wrapped ({phase}). Content ships in a follow-up thread;
        fixture data only until publishing lands.
      </p>
    </main>
  )
}