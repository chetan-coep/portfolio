import AboutPortrait from '../components/AboutPortrait.jsx';
import AboutContent from '../components/AboutContent.jsx';
import AnimatedContent from '../components/AnimatedContent.jsx';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative z-[1] min-h-screen w-full max-w-7xl mx-auto px-6 sm:px-8 pt-24 pb-16 flex items-center"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-5 flex justify-center lg:justify-start">
          <AnimatedContent
            direction="horizontal"
            reverse
            distance={50}
            duration={0.8}
            once={false}
            className="w-full max-w-[420px] aspect-square overflow-hidden"
          >
            <AboutPortrait enableTransparency animationSize={26} />
          </AnimatedContent>
        </div>
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <AnimatedContent
            distance={50}
            duration={0.8}
            delay={0.12}
            once={false}
            className="w-full flex justify-center lg:justify-end"
          >
            <AboutContent />
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}
