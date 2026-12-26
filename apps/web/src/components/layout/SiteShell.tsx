import type { ReactNode } from 'react';
import { SiteNav } from '../landing/SiteNav';
import '../landing/landing.css';

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="aw-landing">
      <SiteNav />
      <main>{children}</main>
    </div>
  );
}
