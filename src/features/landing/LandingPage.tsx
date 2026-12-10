import { LandingHeader, LandingHeroSection } from './LandingHero';
import { LandingProblemStory } from './LandingProblemStory';
import { LandingProofFeatures } from './LandingProofFeatures';
import { LandingCtaSection, LandingFooter } from './LandingCtaFooter';
import { useLandingLenis } from './useLandingLenis';

export function LandingPage() {
  useLandingLenis();

  return (
    <div className="editorial-lp">
      <LandingHeader />
      <main id="conteudo" data-site-mode="lp">
        <LandingHeroSection />
        <LandingProblemStory />
        <LandingProofFeatures />
        <LandingCtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
