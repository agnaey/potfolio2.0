import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  CheckCircle2,
  AlertCircle,
  Box,
} from 'lucide-react';
import { projectsData } from '../../data/projects';
import { ProjectScene } from '../../scenes/ProjectScene/ProjectScene';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function Projects({
  webglSupported,
  isMobile,
  reducedMotion,
}: ProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProject = projectsData.find((p) => p.id === selectedId) ?? null;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.projects-reveal',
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
            start: 'top 92%',
            end: 'bottom top',
            toggleActions: 'play none none reset',
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="projects" ref={sectionRef} className="relative py-16 sm:py-28 px-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Section Header */}
        <div className="projects-reveal flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3">
            <span className="font-mono-tech text-xs tracking-[0.26em] text-[#38bdf8] uppercase">
              04 // 3D Project Exhibition
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Selected Projects
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-slate-400">
              {webglSupported
                ? 'Click any 3D architectural display in the exhibition stage or select a project below to inspect its architecture.'
                : 'Select a project below to inspect its architecture, screenshots, and repository.'}
            </p>
          </div>

          {selectedProject && (
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300/25 bg-slate-900/80 px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:border-[#38bdf8] hover:text-[#38bdf8] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Gallery</span>
            </button>
          )}
        </div>

        {/* Interactive 3D Exhibition Stage */}
        {webglSupported && (
          <div className="projects-reveal relative">
            <ProjectScene
              projects={projectsData}
              selectedId={selectedId}
              onSelect={(id) => setSelectedId(id)}
              webglSupported={webglSupported}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech tracking-[0.16em] text-slate-500 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Box className="h-3.5 w-3.5 text-[#38bdf8]" />
                {selectedProject
                  ? `FOCUSED: ${selectedProject.title}`
                  : 'EXHIBITION OVERVIEW — CLICK A STRUCTURE TO FOCUS'}
              </span>
              <span>{projectsData.length} ARCHITECTURAL SHOWCASES</span>
            </div>
          </div>
        )}

        {/* Quick Selector Bar */}
        <div className="projects-reveal grid grid-cols-1 gap-4 md:grid-cols-3">
          {projectsData.map((project) => {
            const isSelected = selectedId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() =>
                  setSelectedId(isSelected ? null : project.id)
                }
                className={`surface-architectural group rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-[#38bdf8]/70 shadow-[0_0_28px_rgba(56,189,248,0.16)] -translate-y-1'
                    : 'hover:border-[#38bdf8]/45 hover:shadow-[0_12px_32px_rgba(56,189,248,0.08)] hover:-translate-y-1'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono-tech text-xs tracking-[0.2em] text-[#38bdf8]">
                    {project.index}
                  </span>
                  <span className="text-[11px] font-mono-tech text-slate-400 uppercase">
                    {project.liveUrl
                      ? 'Live + Repo'
                      : project.githubUrl
                        ? 'Repo Only'
                        : 'System Build'}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-white group-hover:text-[#38bdf8] transition-colors">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{project.subtitle}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-300/10 bg-slate-900/70 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-300/10 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.14em] uppercase">
                  <span className={isSelected ? 'text-[#38bdf8]' : 'text-slate-400 group-hover:text-[#38bdf8] transition-colors'}>
                    {isSelected ? 'Viewing Details' : 'Inspect Project'}
                  </span>
                  <span className={`transition-transform duration-300 ${isSelected ? 'text-[#38bdf8]' : 'text-slate-500 group-hover:text-[#38bdf8] group-hover:translate-x-0.5'}`}>
                    {isSelected ? '●' : '→'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Focused Project Detail Panel */}
        <AnimatePresence mode="wait">
          {selectedProject && (
            <motion.div
              key={selectedProject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="surface-architectural rounded-2xl p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                {/* Actual Screenshot or Architecture Summary */}
                <div className="lg:col-span-6 space-y-3">
                  {selectedProject.image ? (
                    <div className="overflow-hidden rounded-xl border border-slate-300/15 bg-[#060709]">
                      <img
                        src={selectedProject.image}
                        alt={`${selectedProject.title} screenshot`}
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#38bdf8]/25 bg-gradient-to-br from-[#0b1220] via-[#070a10] to-[#060709] p-8 space-y-4">
                      <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#38bdf8] uppercase">
                        Architecture Overview // {selectedProject.index}
                      </span>
                      <h4 className="font-display text-xl font-semibold text-white">
                        {selectedProject.subtitle}
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {selectedProject.liveStatusNote}
                      </p>
                      <div className="chrome-rule" />
                      <div className="flex flex-wrap gap-2 pt-1">
                        {selectedProject.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-slate-300/15 bg-slate-900/80 px-2.5 py-1 font-mono-tech text-[11px] text-slate-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="font-mono-tech text-[11px] tracking-[0.16em] text-slate-400 uppercase">
                    Status: {selectedProject.liveStatusNote}
                  </p>
                </div>

                {/* Project Details */}
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono-tech text-xs tracking-[0.22em] text-[#38bdf8] uppercase">
                        Exhibition {selectedProject.index}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        className="text-xs font-mono-tech tracking-[0.16em] text-slate-400 hover:text-white uppercase cursor-pointer"
                      >
                        [ Close ]
                      </button>
                    </div>
                    <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                      {selectedProject.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {selectedProject.subtitle}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                    {selectedProject.description}
                  </p>

                  {/* Implemented Features */}
                  <div className="space-y-2.5">
                    <h4 className="font-mono-tech text-xs tracking-[0.18em] text-slate-200 uppercase">
                      Implemented Features
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedProject.implementedFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-slate-300"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#38bdf8] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Incomplete / Scope Notes if present */}
                  {selectedProject.incompleteOrPlanned &&
                    selectedProject.incompleteOrPlanned.length > 0 && (
                      <div className="rounded-xl border border-amber-400/20 bg-amber-950/20 p-4 space-y-2">
                        <h4 className="font-mono-tech text-[11px] tracking-[0.18em] text-amber-300 uppercase">
                          Scope & Deployment Notes
                        </h4>
                        <ul className="space-y-1.5">
                          {selectedProject.incompleteOrPlanned.map((note) => (
                            <li
                              key={note}
                              className="flex items-start gap-2 text-xs text-slate-300"
                            >
                              <AlertCircle className="h-3.5 w-3.5 text-amber-300 shrink-0 mt-0.5" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Technologies */}
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-slate-300/20 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Verified Action Links */}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#060709] uppercase transition-colors hover:bg-[#38bdf8]"
                      >
                        <Github className="h-4 w-4" />
                        <span>View on GitHub</span>
                      </a>
                    )}

                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/50 bg-[#38bdf8]/10 px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#38bdf8] uppercase transition-colors hover:bg-[#38bdf8] hover:text-[#060709]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Live Website</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300/20 px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-slate-300 uppercase transition-colors hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Return to Gallery</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
