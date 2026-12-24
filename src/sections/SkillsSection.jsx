import StarBorder from '../components/StarBorder.jsx';
import AnimatedContent from '../components/AnimatedContent.jsx';

const DEFAULT_CATEGORIES = [
  {
    title: 'Programming Languages',
    description:
      'Core languages for problem-solving, application development, and software engineering.',
    skills: ['C', 'C++', 'Python', 'JavaScript', 'TypeScript', 'SQL', 'Java'],
    highlighted: true,
  },
  {
    title: 'Backend & API Development',
    description:
      'Building scalable backend services, REST APIs, authentication systems, and real-time applications.',
    skills: [
        'Node.js',
        'Espress.js',
        'FastAPI',  
        'REST APIs',
        'NestJS',
        'Socket.IO',
        'JWT',
        'Prisma ORM'
    ],
    highlighted: true,
  },
  {
    title: 'AI & Machine Learning',
    description:
      'Developing intelligent applications using machine learning, data processing, NLP, and large language models.',
    skills: [
      'Scikit-Learn',
      'TensorFlow',
      'SHAP',
      'Pandas',
      'NumPy',
      'RAG',
      'LLMs'
    ],
    highlighted: false,
  },
  {
    title: 'Frontend & UI Development',
    description:
      'Creating responsive web interfaces, interactive applications, and data-driven user experiences.',
    skills: ['React.js', 'Three.js', 'WebGL', 'Tailwind CSS', 'Vite', 'HTML5', 'CSS3', 'Leaflet', 'Streamlit'],
    highlighted: true,
  },
];

export default function SkillsSection({ categories = DEFAULT_CATEGORIES }) {
  return (
    <section
      id="skills"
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
              TECHNICAL EXPERTISE
            </span>
          </StarBorder>

          {/* Heading & Subtitle */}
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-2">
            Skills &amp; Technologies
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mb-9">
            A growing toolkit of programming languages, development frameworks, databases, and AI technologies used to build practical software solutions.
          </p>
        </AnimatedContent>

        {/* 2x2 Category Grid */}
        <AnimatedContent
          distance={45}
          duration={0.75}
          stagger={0.1}
          once={false}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {categories.map((category) => (
            <article
              key={category.title}
              className="group relative rounded-xl bg-[#09090b] p-6 sm:p-7 transition-all duration-300 border border-white/12 hover:border-white/30 hover:shadow-[0_-4px_24px_-6px_rgba(255,255,255,0.22)]"
            >
              {/* Subtle top metallic highlight */}
              <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-300" />

              <h3 className="text-xl font-semibold text-white tracking-tight mb-2">
                {category.title}
              </h3>

              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                {category.description}
              </p>

              {/* Skill Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-md text-xs text-zinc-200 bg-white/[0.04] border border-white/12 hover:border-white/25 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </AnimatedContent>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-6xl mx-auto w-full pt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-400">
        <span>Based in Pune, India · Open to Collaborations</span>
        <a href="#contact" className="hover:text-white transition-colors">
          Scroll to explore ↓
        </a>
      </div>
    </section>
  );
}