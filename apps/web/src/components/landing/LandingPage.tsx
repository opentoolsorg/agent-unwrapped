import { DemoPreviews } from '../demo/DemoPreviews';
import { Hero } from './Hero';
import { SiteNav } from './SiteNav';
import './landing.css';

export function LandingPage() {
  return (
    <div className="aw-landing">
      <SiteNav />
      <main>
        <Hero />
        <DemoPreviews />
      </main>
    </div>
  );
}
