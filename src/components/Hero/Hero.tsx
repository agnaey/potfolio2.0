import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Download, Github, Linkedin } from 'lucide-react';
import { profileConfig } from '../../data/profile';
import { HeroScene } from '../../scenes/HeroScene/HeroScene';

interface HeroProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  ready: boolean;
}

export function Hero({
  webglSupported,
  isMobile,
  reducedMotion,
  ready,
}: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  const github = profileConfig.socials.find((s) => s.id === 'github');
  const linkedin = profileConfig.socials.find((s) => s.id === 'linkedin');

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-screen flex items-center pt-20 pb-12 sm:pt-24 sm:pb-16 px-5 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12">
        {/* Left Typographic Identity */}
        <div className="lg:col-span-7 space-y-7 z-10">
          <div className="hero-reveal inline-flex items-center gap-3 rounded-full border border-slate-300/15 bg-slate-900/50 px-4 py-1.5 text-[11px] tracking-[0.24em] text-slate-300 uppercase font-mono-tech">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
            <span>{profileConfig.roleLine}</span>
          </div>

          <h1 className="hero-reveal font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[1.02] text-white">
            <span className="block">{profileConfig.firstName}</span>
            <span className="block bg-gradient-to-r from-slate-100 via-slate-300 to-slate-500 bg-clip-text text-transparent">
              {profileConfig.lastName}
            </span>
          </h1>

          <p className="hero-reveal max-w-xl text-base sm:text-lg leading-relaxed text-slate-300/90">
            {profileConfig.introduction}
          </p>

          {/* Primary Actions */}
          <div className="hero-reveal flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={scrollToProjects}
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#060709] uppercase transition-all hover:bg-[#38bdf8] hover:text-[#060709] cursor-pointer"
            >
              <span>Explore Portfolio</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <a
              href={profileConfig.resumeUrl}
              download={profileConfig.resumeFilename}
              className="inline-flex items-center gap-2.5 rounded-full border border-slate-300/25 bg-slate-900/60 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-slate-100 uppercase backdrop-blur-md transition-all hover:border-[#38bdf8]/60 hover:text-[#38bdf8]"
            >
              <Download className="h-4 w-4" />
              <span>Download CV</span>
            </a>
          </div>

          {/* Direct Links */}
          <div className="hero-reveal flex items-center gap-5 pt-3">
            {github && (
              <a
                href={github.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-slate-400 uppercase transition-colors hover:text-white"
              >
                <Github className="h-4 w-4 text-slate-300" />
                <span>GitHub</span>
              </a>
            )}
            <span className="h-3 w-[1px] bg-slate-700" aria-hidden="true" />
            {linkedin && (
              <a
                href={linkedin.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-slate-400 uppercase transition-colors hover:text-white"
              >
                <Linkedin className="h-4 w-4 text-slate-300" />
                <span>LinkedIn</span>
              </a>
            )}
          </div>
        </div>

        {/* Right Architectural Portrait Stage & Below-Card 3D Orbital Pedestal */}
        <div
          ref={stageRef}
          className="lg:col-span-5 relative flex flex-col items-center justify-center"
        >
          {/* Museum-grade Portrait Presentation (Unobstructed, Floating Above Pedestal) */}
          <div
            className="hero-reveal relative z-10 flex items-center justify-center"
            onPointerMove={(e) => {
              if (isMobile || reducedMotion || !cardRef.current) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              cardRef.current.style.transform = `perspective(900px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg)`;
            }}
            onPointerLeave={() => {
              if (cardRef.current) {
                cardRef.current.style.transform =
                  'perspective(900px) rotateX(0deg) rotateY(0deg)';
              }
            }}
          >
            {/* Subtle cyan projection glow beneath the card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 left-1/2 h-20 w-52 -translate-x-1/2 rounded-full bg-[#38bdf8]/20 blur-2xl"
            />

            <div
              ref={cardRef}
              className="relative w-52 sm:w-60 overflow-hidden rounded-2xl border border-slate-200/25 bg-[#0b0d12]/85 p-1.5 shadow-[0_32px_80px_rgba(0,0,0,0.88)] backdrop-blur-md transition-transform duration-300 ease-out will-change-transform"
            >
              {/* Architectural Corner Accents */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 z-10 h-2.5 w-2.5 border-t border-l border-[#38bdf8]/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-2.5 z-10 h-2.5 w-2.5 border-t border-r border-[#38bdf8]/70"
              />

              <div className="overflow-hidden rounded-xl aspect-[4/5]">
                <img
                  src={profileConfig.portraitImage}
                  alt={`${profileConfig.name} portrait`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="mt-2 flex items-center justify-between px-2 pb-1 text-[10px] font-mono-tech tracking-[0.18em] text-slate-400 uppercase">
                <span>KERALA, IN</span>
                <span className="text-[#38bdf8]">BCA · PYTHON</span>
              </div>
            </div>
          </div>

          {/* 3D Interactive Orbital Astrolabe Pedestal Positioned Below the Portrait */}
          <div className="relative z-0 -mt-3 sm:-mt-4 h-[195px] sm:h-[225px] w-full max-w-[480px]">
            <HeroScene
              webglSupported={webglSupported}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              eventSource={stageRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
