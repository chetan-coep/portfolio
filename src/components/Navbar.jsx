import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

// Twinkles sitting on the bottom hairline (position in % of navbar width)
const LINE_SPARKLES = [
  { left: '31%', delay: '0s', size: 9 },
  { left: '34%', delay: '1.4s', size: 7 },
  { left: '64%', delay: '0.7s', size: 13 },
  { left: '75%', delay: '2.1s', size: 8 },
];

const FESTIVE_CSS = `
  .snowman-jump,
  .snowman-arm-left,
  .snowman-arm-right,
  .snowman-shadow {
    transform-box: view-box;
  }
  .snowman-jump {
    transform-origin: 24px 52px;
    animation: snowman-jump 1.8s infinite;
  }
  .snowman-arm-left {
    transform-origin: 15px 35px;
    animation: snowman-wave-left 0.9s ease-in-out infinite;
  }
  .snowman-arm-right {
    transform-origin: 33px 35px;
    animation: snowman-wave-right 0.9s ease-in-out infinite;
  }
  .snowman-shadow {
    transform-origin: 24px 53px;
    animation: snowman-shadow 1.8s infinite;
  }
  .line-sparkle {
    animation: line-twinkle 2.8s ease-in-out infinite;
  }

  /* crouch -> take off -> hang -> fall -> squash -> settle */
  @keyframes snowman-jump {
    0%, 100% { transform: translateY(0) scale(1, 1); animation-timing-function: ease-in-out; }
    15%      { transform: translateY(0) scale(1.12, 0.86); animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
    42%      { transform: translateY(-9px) scale(0.95, 1.06); animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3); }
    66%      { transform: translateY(0) scale(0.97, 1.04); animation-timing-function: ease-out; }
    74%      { transform: translateY(0) scale(1.14, 0.85); animation-timing-function: ease-in-out; }
    86%      { transform: translateY(0) scale(0.97, 1.03); }
  }
  @keyframes snowman-shadow {
    0%, 66%, 100% { transform: scale(1); opacity: 0.35; }
    42%           { transform: scale(0.55); opacity: 0.12; }
  }
  @keyframes snowman-wave-left {
    0%, 100% { transform: rotate(-18deg); }
    50%      { transform: rotate(24deg); }
  }
  @keyframes snowman-wave-right {
    0%, 100% { transform: rotate(18deg); }
    50%      { transform: rotate(-24deg); }
  }
  @keyframes line-twinkle {
    0%, 100% { opacity: 0.2; transform: translate(-50%, 50%) scale(0.6) rotate(0deg); }
    50%      { opacity: 1;   transform: translate(-50%, 50%) scale(1) rotate(45deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .snowman-jump,
    .snowman-arm-left,
    .snowman-arm-right,
    .snowman-shadow,
    .line-sparkle {
      animation: none;
    }
  }
`;

const random = (min, max) => min + Math.random() * (max - min);

function createFlake(width, height, startAbove = false) {
  const depth = Math.pow(Math.random(), 1.8);
  return {
    x: random(0, width),
    y: startAbove ? random(-6, -1) : random(0, height),
    radius: 0.5 + depth * 1.4,
    speed: 7 + depth * 14 + random(-2, 2),
    alpha: 0.3 + depth * 0.6,
    swayAmount: random(2, 6),
    swaySpeed: random(0.7, 1.8),
    phase: random(0, Math.PI * 2),
    isStar: Math.random() < 0.08,
    spin: random(-0.8, 0.8),
  };
}

function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let flakes = [];
    let frameId;
    let lastTime = performance.now();

    const drawStar = (x, y, r, angle) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
      ctx.restore();
    };

    const draw = (time) => {
      const delta = Math.min(Math.max((time - lastTime) / 1000, 0), 0.05);
      lastTime = time;
      const seconds = time / 1000;
      const wind = Math.sin(seconds * 0.23) * 4 + Math.sin(seconds * 0.61) * 1.5;

      ctx.clearRect(0, 0, width, height);

      flakes.forEach((flake, i) => {
        flake.y += flake.speed * delta;
        flake.x += wind * (flake.radius / 2.2) * delta;

        if (flake.y > height + 3) {
          flakes[i] = createFlake(width, height, true);
          return;
        }
        if (flake.x < -8) flake.x = width + 8;
        if (flake.x > width + 8) flake.x = -8;

        const x = flake.x + Math.sin(seconds * flake.swaySpeed + flake.phase) * flake.swayAmount;
        const fade = Math.min(1, Math.max(0, (height - flake.y) / 10));

        ctx.globalAlpha = flake.alpha * fade;
        ctx.fillStyle = '#ffffff';

        if (flake.isStar) {
          drawStar(x, flake.y, flake.radius * 2.4, seconds * flake.spin + flake.phase);
        } else {
          ctx.beginPath();
          ctx.arc(x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (!reduceMotion) frameId = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(22, Math.max(10, Math.round((width * height) / 420)));
      flakes = Array.from({ length: count }, () => createFlake(width, height));

      cancelAnimationFrame(frameId);
      lastTime = performance.now();
      draw(lastTime);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-3 -inset-y-2 w-[calc(100%+24px)] h-[calc(100%+16px)] z-0"
    />
  );
}

function Snowman() {
  return (
    <span className="relative inline-flex items-center justify-center w-10 h-11 shrink-0">
      <Snowfall />
      <svg
        viewBox="0 0 48 56"
        className="relative z-10 w-9 h-[42px] overflow-visible shrink-0"
        aria-hidden="true"
      >
        <ellipse className="snowman-shadow" cx="24" cy="53" rx="12" ry="2" fill="#ffffff" />

        <g className="snowman-jump">
          {/* Arms with mittens */}
          <g className="snowman-arm-left">
            <path d="M15 35 L6 28 M9 30.4 L8 25.5" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <circle cx="5.5" cy="27.5" r="2.4" fill="#ef4444" />
          </g>
          <g className="snowman-arm-right">
            <path d="M33 35 L42 28 M39 30.4 L40 25.5" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <circle cx="42.5" cy="27.5" r="2.4" fill="#ef4444" />
          </g>

          {/* Body and head */}
          <circle cx="24" cy="41" r="11" fill="#f4f4f5" />
          <circle cx="24" cy="23" r="8.5" fill="#ffffff" />

          {/* Scarf */}
          <path d="M17 29 Q24 33 31 29 L31 32 Q24 36 17 32 Z" fill="#ef4444" />
          <path d="M28 32 L32 39 L28.5 40 L26 33 Z" fill="#dc2626" />

          {/* Face */}
          <circle cx="21" cy="21.5" r="1.2" fill="#18181b" />
          <circle cx="27" cy="21.5" r="1.2" fill="#18181b" />
          <path d="M24 23.5 L31 25 L24 26 Z" fill="#fb923c" />
          <path d="M20.5 26.5 Q23 29 26 27.5" stroke="#18181b" strokeWidth="0.9" strokeLinecap="round" fill="none" />

          {/* Buttons */}
          <circle cx="24" cy="39" r="1.2" fill="#18181b" />
          <circle cx="24" cy="44" r="1.2" fill="#18181b" />

          {/* Santa hat */}
          <path d="M17 17 Q20 5 28 6 Q34 7 35 13 Q31 10 30 17 Z" fill="#ef4444" />
          <rect x="15.5" y="15" width="17" height="3.6" rx="1.8" fill="#ffffff" stroke="#d4d4d8" strokeWidth="0.5" />
          <circle cx="35" cy="13.5" r="2.4" fill="#ffffff" />
        </g>
      </svg>
    </span>
  );
}

export default function Navbar({
  active = 'Projects',
  resumeUrl = '/resume.pdf',
  season = 'christmas', // 'none' | 'christmas' | 'newyear' | 'diwali'
}) {
  const isChristmas = season === 'christmas';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/10 bg-black/60 backdrop-blur-md">
      {isChristmas && <style>{FESTIVE_CSS}</style>}

      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        <a
          href="#home"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.18em] text-white uppercase"
        >
          Chetan Kamble
          {isChristmas ? (
            <Snowman />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
          )}
        </a>

        <nav className="flex items-center gap-5 sm:gap-7">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = active === label;
            return (
              <a
                key={label}
                href={href}
                className={`relative hidden sm:inline-flex items-center text-sm transition-colors ${
                  isActive
                    ? 'text-white font-medium'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {isChristmas && isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 -right-2 text-[10px] leading-none text-zinc-200 select-none"
                  >
                    ✦
                  </span>
                )}
                {label}
              </a>
            );
          })}

          <a
            href={resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-white/20 text-xs sm:text-sm text-white hover:bg-white/10 hover:border-white/40 transition-colors"
          >
            Resume
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </nav>
      </div>

      {/* Glowing hairline with twinkles along the bottom border */}
      {isChristmas && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
        >
          {LINE_SPARKLES.map(({ left, delay, size }) => (
            <span
              key={left}
              className="line-sparkle absolute bottom-0 leading-none text-white select-none"
              style={{ left, animationDelay: delay, fontSize: size }}
            >
              ✦
            </span>
          ))}
        </div>
      )}
    </header>
  );
}