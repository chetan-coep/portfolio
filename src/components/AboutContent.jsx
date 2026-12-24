import StarBorder from './StarBorder.jsx';

const TIMELINE = [
  {
    label: 'Education',
    items: [
      {
        title: 'COEP Technological University',
        subtitle: 'B.Tech Computer Science & Engineering · 2023–2027',
      },
    ],
  },
  {
    label: 'Experience',
    items: [
      {
        title: 'IIT Jammu',
        subtitle: 'AI/LLM Research Intern',
        inline: true,
      },
    ],
  },
  {
    label: 'Upcoming',
    items: [
      {
        title: 'Tata Motors',
        subtitle: 'Joining June 2027',
        inline: true,
      },
    ],
  },
];

export default function AboutContent() {
  return (
    <div className="w-full max-w-xl text-left select-none">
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
          About Me
        </span>
      </StarBorder>

      {/* Main Heading */}
      <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] mb-5">
        Engineering ideas 
        <br />
        into intelligent systems.
      </h2>

      {/* Bio Paragraph */}
      <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed mb-10">
        I'm a Computer Engineering student at COEP Technological University, Pune, with a strong interest in full-stack development, artificial intelligence, and building scalable software solutions.
        <br/>
        I enjoy working across the stack — from designing interactive user experiences and developing robust backend systems to integrating machine learning models and LLM-powered applications. My focus is on turning complex problems into practical, efficient, and meaningful technology.
      </p>

      {/* Section Label */}
      <p className="text-[11px] font-medium tracking-[0.16em] text-zinc-400 uppercase mb-5">
        Experience & Education
      </p>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical Spine */}
        <div className="absolute left-[4px] top-2 bottom-2 w-px bg-white/15" />

        <div className="space-y-0">
          {TIMELINE.map((entry, idx) => (
            <div
              key={entry.label}
              className={`relative pl-7 py-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 ${
                idx < TIMELINE.length - 1 ? 'border-b border-white/10' : ''
              }`}
            >
              {/* Timeline Dot */}
              <span className="absolute left-0 top-[22px] w-2.5 h-2.5 rounded-full bg-zinc-400 ring-4 ring-black" />

              {/* Left Label + Connector */}
              <div className="flex items-center gap-3 sm:w-32 shrink-0">
                <span className="text-sm font-medium text-white">
                  {entry.label}
                </span>
                <span className="hidden sm:block flex-1 h-px bg-white/15" />
              </div>

              {/* Right Details */}
              <div className="space-y-1.5">
                {entry.items.map((item) => (
                  <div key={item.title} className="text-sm leading-snug">
                    {item.inline ? (
                      <>
                        <span className="text-white font-medium">
                          {item.title}
                        </span>
                        <span className="text-zinc-500 mx-1.5">·</span>
                        <span className="text-zinc-400">{item.subtitle}</span>
                      </>
                    ) : (
                      <>
                        <p className="text-white font-medium">{item.title}</p>
                        <p className="text-zinc-400 mt-0.5">{item.subtitle}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Note */}
      <p className="mt-6 text-xs text-zinc-400">
        Based in Pune, India · Open to Collaborations
      </p>
    </div>
  );
}