import { ArrowRight, Mail } from 'lucide-react';
import StarBorder from './StarBorder.jsx';

export default function HeroContent({ onViewWork, onContact }) {
  return (
    <div className="max-w-xl text-left pointer-events-auto select-none">
      {/* Eyebrow Badge */}
      <StarBorder
        as="div"
        className="inline-flex items-center gap-2 px-3 py-1 mb-6"
        radius={999}
        thickness={1}
        backgroundColor="rgba(255, 255, 255, 0.05)"
        borderColor="rgba(255, 255, 255, 0.1)"
        color="#ffffff"
        sparkle
      >
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
        <span className="text-[11px] font-medium tracking-[0.14em] text-zinc-300 uppercase">
          COMPUTER ENGINEERING · FULL-STACK · AI/ML
        </span>
      </StarBorder>

      {/* Main Heading */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white uppercase leading-none mb-5">
        Chetan Kamble
      </h1>

      {/* Primary Subtitle */}
<p className="text-sm sm:text-base md:text-xl font-semibold text-zinc-200 whitespace-nowrap tracking-tight mb-4">
  Building intelligent systems and meaningful digital experiences.
</p>
      {/* Secondary Bio */}
      <p className="text-sm text-zinc-400 leading-relaxed mb-8">
        I'm a Computer Engineering student at COEP Technological University, passionate about building full-stack applications, AI-powered solutions, and scalable software systems.      
        </p>
        <p className="text-sm text-zinc-400 leading-relaxed mb-8">
            From real-time applications and LLM-powered tools to machine learning pipelines and interactive web platforms, I turn ideas into practical technology.        
        </p>

      {/* CTA Buttons */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <button
          onClick={onViewWork}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-colors cursor-pointer"
        >
          View Projects
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onContact}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent text-white text-sm font-medium border border-white/20 hover:bg-white/5 hover:border-white/40 transition-colors cursor-pointer"
        >
          <Mail className="w-4 h-4" />
          Get in Touch
        </button>
      </div>

      {/* Social Links */}
      <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400 mb-3">
        <a
          href="https://github.com/chetan-coep"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          GitHub
        </a>
        <span className="text-zinc-600">·</span>
        <a
          href="https://www.linkedin.com/in/chetan-kamble-0aa185304"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          LinkedIn
        </a>
        <span className="text-zinc-600">·</span>
        <a
          href="mailto:kamblechetan837@gmail.com"
          className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <Mail className="w-4 h-4" />
          Email
        </a>
        <span className="text-zinc-600">·</span>
        <a
          href="https://x.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center hover:text-white transition-colors font-semibold text-xs"
        >
          𝕏
        </a>
      </div>

      {/* Availability Status */}
      <div className="inline-flex items-center gap-2 text-xs text-zinc-400">
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
        <span>Open to 2027 Internship Opportunities</span>
      </div>
    </div>
  );
}