import HeroContent from '../components/HeroContent.jsx';
import AnimatedContent from '../components/AnimatedContent.jsx';
import Hero from '../components/hero/hero.jsx';
import portrait from '../components/hero/portrait.png';

export default function HomeSection({ onViewWork, onContact }) {
  return (
    <section
      id="home"
      className="relative z-[1] w-full min-h-screen flex items-center overflow-hidden"
    >
      <div className="hero-content-wrap">
        <AnimatedContent
          trigger="mount"
          distance={40}
          duration={0.85}
          delay={0.1}
          initialOpacity={0}
        >
          <HeroContent onViewWork={onViewWork} onContact={onContact} />
        </AnimatedContent>
      </div>

      <div className="hero-character">
        <Hero
          src={portrait}
          fit="contain"
          pattern="floyd"
          pixelSize={2.5}
          levels={2}
          palette="duotone"
          inkColor="#000000"
          paperColor="#f4f1ea"
          contrast={0.9}
          brightness={0.08}
          revealRadius={140}
          softness={0.6}
          linger={1}
          rimColor="#a78bfa"
          rim={0.18}
          wander={false}
          clickBurst
          particles
        />
      </div>
    </section>
  );
}
