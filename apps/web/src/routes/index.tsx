import { createFileRoute } from '@tanstack/react-router';
import { LandingPage } from '../components/landing/LandingPage';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Agent Wrapped · Your coding agents, unwrapped' },
      {
        name: 'description',
        content:
          'Local-first Wrapped for Claude Code, Codex, OpenCode, and more. Interactive story, cinematic video, and community gallery.',
      },
    ],
  }),
  component: LandingPage,
});