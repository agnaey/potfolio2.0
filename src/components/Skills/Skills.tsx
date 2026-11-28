import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X, Layers, Server, Database, GitBranch, Cpu } from 'lucide-react';
import {
  skillCategories,
  skillsData,
  SkillCategory,
  SkillItem,
} from '../../data/skills';
import { SkillsScene } from '../../scenes/SkillsScene/SkillsScene';

gsap.registerPlugin(ScrollTrigger);

interface SkillsProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const categoryMeta: Record<
  SkillCategory,
  { icon: typeof Layers; subtitle: string }
> = {
  Frontend: {
    icon: Layers,
    subtitle: 'Interface structure, responsive layout & interactive client logic',
  },
  Backend: {
    icon: Server,
    subtitle: 'Server-side architecture, routing & Python web frameworks',
  },
  Database: {
    icon: Database,
    subtitle: 'Relational schema design & persistent application storage',
  },
  'Development Tools': {
    icon: GitBranch,
    subtitle: 'Version control, collaboration & static deployment workflows',
  },
};

export function Skills({
  webglSupported,
  isMobile,
  reducedMotion,
}: SkillsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'All'>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(
    skillsData.find((s) => s.id === 'python') ?? skillsData[0]
  );

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skills-reveal',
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

  const visibleCategories =
    activeCategory === 'All'
      ? skillCategories
      : skillCategories.filter((c) => c === activeCategory);

  return (
    <section id="skills" ref={sectionRef} className="relative py-16 sm:py-28 px-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="skills-reveal flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-mono-tech text-xs tracking-[0.26em] text-[#38bdf8] uppercase">
              02 // Interactive 3D Technical Ecosystem
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Skills & Stack
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-slate-400">
              Explore the 3D technical ecosystem or filter by domain to inspect each technology’s role and engineering purpose.
            </p>
            <div className="chrome-rule mt-2 max-w-xs" />
          </div>

          {/* Domain Camera Filter Pills */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Skill category filter">
            {(['All', ...skillCategories] as const).map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-4 py-2 text-[11px] font-mono-tech tracking-[0.16em] uppercase transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#38bdf8] text-[#060709] font-semibold'
                      : 'border border-slate-300/15 bg-slate-900/60 text-slate-300 hover:border-slate-300/40 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive 3D Technical Ecosystem */}
        {webglSupported && (
          <div className="skills-reveal space-y-2.5">
            <SkillsScene
              skills={skillsData}
              selectedSkill={selectedSkill}
              activeCategory={activeCategory}
              onSelectSkill={(skill) => setSelectedSkill(skill)}
              webglSupported={webglSupported}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech tracking-[0.16em] text-slate-500 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#38bdf8]" />
                {selectedSkill
                  ? `ACTIVE NODE: ${selectedSkill.name} (${selectedSkill.category})`
                  : 'CLICK ANY 3D TECHNOLOGY NODE TO INSPECT'}
              </span>
              <span>4 ARCHITECTURAL CLUSTERS · 12 TECHNOLOGIES</span>
            </div>
          </div>
        )}

        <div className="skills-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Grouped Ecosystem Grid */}
          <div className="lg:col-span-8 space-y-6">
            {visibleCategories.map((category) => {
              const items = skillsData.filter((s) => s.category === category);
              const MetaIcon = categoryMeta[category].icon;
              return (
                <div
                  key={category}
                  className="surface-architectural rounded-2xl p-6 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300/10 pb-4">
                    <div className="flex items-center gap-3">
                      <MetaIcon className="h-4 w-4 text-[#38bdf8]" />
                      <h3 className="font-display text-lg font-semibold text-white">
                        {category}
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400">
                      {categoryMeta[category].subtitle}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                    {items.map((skill) => {
                      const isActive = selectedSkill?.id === skill.id;
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => setSelectedSkill(skill)}
                          className={`group relative flex flex-col items-center justify-center gap-3 rounded-xl border p-4 text-center transition-all duration-300 cursor-pointer ${
                            isActive
                              ? 'border-[#38bdf8]/70 bg-slate-800/70 shadow-[0_0_24px_rgba(56,189,248,0.16)] -translate-y-1'
                              : 'border-slate-300/10 bg-[#0b0e14]/80 hover:border-slate-300/35 hover:-translate-y-1 hover:bg-slate-900/90'
                          }`}
                          aria-pressed={isActive}
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/95 p-2 shadow-inner transition-transform duration-300 group-hover:scale-110">
                            <img
                              src={skill.icon}
                              alt={skill.name}
                              className="h-full w-full object-contain"
                              loading="lazy"
                            />
                          </div>
                          <span
                            className={`text-xs font-medium tracking-wide ${
                              isActive ? 'text-[#38bdf8]' : 'text-slate-200'
                            }`}
                          >
                            {skill.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Inspector Panel */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <AnimatePresence mode="wait">
              {selectedSkill ? (
                <motion.div
                  key={selectedSkill.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="surface-architectural rounded-2xl p-7 space-y-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white p-2.5 shadow-md">
                        <img
                          src={selectedSkill.icon}
                          alt={selectedSkill.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div>
                        <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#38bdf8] uppercase">
                          {selectedSkill.category}
                        </span>
                        <h3 className="font-display text-2xl font-bold text-white">
                          {selectedSkill.name}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSkill(null)}
                      className="rounded-lg border border-slate-300/15 p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      aria-label="Close skill details"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="chrome-rule" />

                  <div className="space-y-4">
                    <div>
                      <p className="font-mono-tech text-[11px] tracking-[0.18em] text-slate-400 uppercase mb-1.5">
                        Overview
                      </p>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {selectedSkill.shortDescription}
                      </p>
                    </div>

                    <div>
                      <p className="font-mono-tech text-[11px] tracking-[0.18em] text-slate-400 uppercase mb-1.5">
                        Engineering Purpose
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {selectedSkill.purpose}
                      </p>
                    </div>
                  </div>

                  <a
                    href={selectedSkill.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/20 bg-slate-900/70 px-4 py-3 text-xs font-medium tracking-[0.16em] text-slate-200 uppercase transition-colors hover:border-[#38bdf8]/60 hover:text-[#38bdf8]"
                  >
                    <span>Official Documentation</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </motion.div>
              ) : (
                <div className="surface-architectural rounded-2xl p-8 text-center text-sm text-slate-400">
                  Click any technology node to inspect its role and purpose.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
