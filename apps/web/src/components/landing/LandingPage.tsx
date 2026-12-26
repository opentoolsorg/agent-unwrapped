import { useCallback, useRef } from 'react';
import { CommunityPreview } from '../demo/CommunityPreview';
import { DemoPreviews } from '../demo/DemoPreviews';
import { SupportedAgents } from '../demo/SupportedAgents';
import { Hero } from './Hero';
import './landing.css';
import { SiteNav } from './SiteNav';

export function LandingPage() {
  const demoRef = useRef<HTMLElement>(null);

  const scrollToDemo = useCallback(() => {
    demoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="aw-landing">
      <SiteNav />
      <main className="aw-main">
        <Hero onWatchDemo={scrollToDemo} />
        <SupportedAgents />
        <DemoPreviews ref={demoRef} />
        <CommunityPreview />
        <p className="aw-footer-note">
          Local-first. Your prompts and code never leave your machine until you choose to publish.
        </p>
      </main>
    </div>
  );
}