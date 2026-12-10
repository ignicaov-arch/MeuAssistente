import { LandingHero } from './LandingHero';
import { LandingSections } from './LandingSections';

export function LandingPage() {
  return (
    <div className="editorial-lp">
      <main>
        <LandingHero />
        <LandingSections />
      </main>
    </div>
  );
}
