import { ArrowUpRight } from 'lucide-react';
import StarBorder from '../components/StarBorder.jsx';
import AnimatedContent from '../components/AnimatedContent.jsx';

const DEFAULT_PROJECTS = [
  {
    title: 'SchemaSense — AI Database Governance Layer',
    description:
      'An intelligent PostgreSQL governance layer enabling natural-language database queries with controlled SQL execution, automated PII masking, schema awareness, and audit logging.',
    tags: ['PostgreSQL','FastAPI','Streamlit','LLMs','RBAC'],
    github: 'https://github.com/chetan-coep/SchemaSense.git',
    demo: '#',
    highlighted: false,
  },
  {
    title: 'AgniSutra — Wildfire Risk Prediction Platform',
    description:
      'A geospatial machine learning platform combining NASA FIRMS satellite data, ERA5 weather information, and elevation data to predict wildfire risk with interactive visualizations and model explainability.',
    tags: ['Python','FastAPI','React','XGBoost','SHAP','Docker'],
    github: 'https://github.com/chetan-coep/wildfire-risk-prediction.git',
    demo: '#',
    highlighted: true,
  },
  {
    title: 'ConvoHub — Real-Time AI Messaging Platform',
    description:
      'A full-stack messaging application featuring real-time communication, authentication, file sharing, and Gemini-powered smart replies, translation, and message summarization.',
    tags: ['React','Node.js','Socket.IO','MySQL','Gemini API'],
    github: 'https://github.com/chetan-coep/ConvoHub.git',
    demo: '#',
    highlighted: false,
  },
  {
    title: 'TSP Solver — Genetic Algorithm',
    description: 'An algorithmic solution to the Travelling Salesman Problem using genetic algorithms, featuring configurable evolutionary parameters, CSV-based city input, and SVG route visualization.',
    tags: ['C','Genetic Algorithms','Data Structures','GCC','SVG'],
    github: 'https://github.com/chetan-coep/Gen-algorithm-to-solve-tsp.git',
    demo: '#',
    highlighted: true,
  },
];

export default function ProjectsSection({ projects = DEFAULT_PROJECTS }) {
  return (
    <section
      id="projects"
      className="relative z-[1] w-full min-h-screen text-white pt-24 pb-16 px-6 sm:px-10 flex flex-col justify-between overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full">
        <AnimatedContent distance={35} duration={0.75} once={false}>
          {/* Eyebrow Badge */}
          <StarBorder
            as="div"
            className="inline-flex items-center gap-2 px-3 py-1 mb-4"
            radius={999}
            thickness={1}
            backgroundColor="rgba(255, 255, 255, 0.04)"
            borderColor="rgba(255, 255, 255, 0.15)"
            color="#ffffff"
            sparkle
          >
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
            <span className="text-[10px] font-medium tracking-[0.16em] text-zinc-300 uppercase">
              Selected Work
            </span>
          </StarBorder>

          {/* Heading & Subtitle */}
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-2">
            Projects
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mb-9">
            A curated collection of full-stack systems, machine learning pipelines, and interactive web tools.
          </p>
        </AnimatedContent>

        {/* 2x2 Project Grid */}
        <AnimatedContent
          distance={45}
          duration={0.75}
          stagger={0.1}
          once={false}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {projects.map((project) => (
            <article
              key={project.title}
              className="group relative rounded-xl bg-[#09090b] p-6 sm:p-7 transition-all duration-300 border border-white/12 hover:border-white/30 hover:shadow-[0_-4px_24px_-6px_rgba(255,255,255,0.22)]"
            >
              {/* Subtle top metallic highlight */}
              <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-300" />

              <h3 className="text-xl font-semibold text-white tracking-tight mb-2">
                {project.title}
              </h3>

              <p className="text-sm text-zinc-400 leading-relaxed mb-5 min-h-[42px]">
                {project.description}
              </p>

              {/* Tech Stack Pills */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md text-xs text-zinc-300 bg-white/[0.04] border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Links */}
              <div className="flex items-center gap-5 text-xs sm:text-sm text-zinc-300">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  GitHub
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </a>
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  Live Demo
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </a>
              </div>
            </article>
          ))}
        </AnimatedContent>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-6xl mx-auto w-full pt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-400">
        <span>Based in Pune, India · Open to Collaborations</span>
        <a href="#skills" className="hover:text-white transition-colors">
          Scroll to explore ↓
        </a>
      </div>
    </section>
  );
}