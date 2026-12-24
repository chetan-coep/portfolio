import ContactInfo from '../components/ContactInfo.jsx';
import ContactForm from '../components/ContactForm.jsx';
import AnimatedContent from '../components/AnimatedContent.jsx';

const CURRENT_YEAR = new Date().getFullYear();

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative z-[1] w-full min-h-screen text-white pt-24 pb-12 px-6 sm:px-10 flex flex-col justify-between overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-16">
        <AnimatedContent direction="horizontal" reverse distance={45} duration={0.8} once={false}>
          <ContactInfo />
        </AnimatedContent>
        <AnimatedContent distance={45} duration={0.8} delay={0.12} once={false} className="w-full max-w-md">
          <ContactForm />
        </AnimatedContent>
      </div>

      <footer className="max-w-6xl mx-auto w-full pt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-400 border-t border-white/10">
        <span>Based in Pune, India · Open to Collaborations</span>
        <span>© {CURRENT_YEAR} Chetan Kamble</span>
      </footer>
    </section>
  );
}
