import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Mail, Code2, Database, Layers } from 'lucide-react';
import { profileConfig } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

export function About({ reducedMotion }: { reducedMotion: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-animate',
        { y: 44, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.15,
          stagger: 0.16,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'bottom top',
            toggleActions: 'play none none reset',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const pillarIcons = [Code2, Database, Layers];

  return (
    <section id="about" ref={sectionRef} className="relative py-16 sm:py-28 px-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="about-animate mb-12 flex flex-col gap-3">
          <span className="font-mono-tech text-xs tracking-[0.26em] text-[#38bdf8] uppercase">
            01 // Identity & Direction
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
            About Me
          </h2>
          <div className="chrome-rule mt-2 max-w-xs" />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Narrative & Personal Metadata */}
          <div className="about-animate lg:col-span-7 surface-architectural rounded-2xl p-8 sm:p-10 space-y-6">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-100 leading-snug">
              {profileConfig.about.headline}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300">
              {profileConfig.about.summary}
            </p>

            <div className="chrome-rule" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <MapPin className="h-4 w-4 text-[#38bdf8] shrink-0" />
                <span>{profileConfig.location}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Mail className="h-4 w-4 text-[#38bdf8] shrink-0" />
                <a
                  href={`mailto:${profileConfig.email}`}
                  className="truncate hover:text-white transition-colors"
                >
                  {profileConfig.email}
                </a>
              </div>
            </div>
          </div>

          {/* Architectural Pillars */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {profileConfig.about.pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={pillar.title}
                  className="about-animate surface-architectural rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl border border-slate-300/15 bg-slate-900/80 p-3 text-[#38bdf8]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="font-display text-base font-semibold text-white">
                        {pillar.title}
                      </h4>
                      <p className="text-sm leading-relaxed text-slate-400">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
