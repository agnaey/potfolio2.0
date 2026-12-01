import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, Calendar, MapPin, Compass } from 'lucide-react';
import { educationData } from '../../data/education';
import { EducationScene } from '../../scenes/EducationScene/EducationScene';

interface EducationProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function Education({
  webglSupported,
  isMobile,
  reducedMotion,
}: EducationProps) {
  const [activeId, setActiveId] = useState<string>(educationData[0].id);

  return (
    <section id="education" className="relative py-16 sm:py-28 px-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col gap-3">
          <span className="font-mono-tech text-xs tracking-[0.26em] text-[#38bdf8] uppercase">
            03 // Interactive 3D Career &amp; Academic Timeline
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Experience &amp; Education
          </h2>
          <p className="max-w-2xl text-sm sm:text-base text-slate-400">
            Select any milestone node in the 3D timeline or cards below to transition the camera across my professional experience and academic progression.
          </p>
          <div className="chrome-rule mt-2 max-w-xs" />
        </div>

        {/* Interactive 3D Timeline Stage */}
        {webglSupported && (
          <div className="space-y-2.5">
            <EducationScene
              items={educationData}
              activeId={activeId}
              onSelect={setActiveId}
              webglSupported={webglSupported}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech tracking-[0.16em] text-slate-500 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#38bdf8]" />
                CLICK A 3D PYLON OR CARD BELOW TO FOCUS CAMERA
              </span>
              <span>2019 — PRESENT</span>
            </div>
          </div>
        )}

        {/* Futuristic Connected Structural Timeline */}
        <div className="relative">
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute left-5 sm:left-8 top-2 bottom-2 w-[1px] bg-gradient-to-b from-[#38bdf8]/70 via-slate-400/30 to-transparent"
          />

          <div className="space-y-8">
            {educationData.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 36, scale: 0.985 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.85, delay: idx * 0.1, ease: 'easeOut' }}
                  className="relative pl-14 sm:pl-20"
                >
                  {/* Structural Node */}
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    aria-label={`Select ${item.program}`}
                    className={`absolute left-2.5 sm:left-5.5 top-7 flex h-5 w-5 items-center justify-center rounded-full border transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#38bdf8] bg-[#38bdf8]/25 shadow-[0_0_18px_rgba(56,189,248,0.65)] scale-110'
                        : 'border-slate-500 bg-[#060709] hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive ? 'bg-[#38bdf8]' : 'bg-slate-400'
                      }`}
                    />
                  </button>

                  {/* Floating Metallic Panel */}
                  <div
                    onClick={() => setActiveId(item.id)}
                    className={`surface-architectural group rounded-2xl p-6 sm:p-8 transition-all duration-500 ease-out cursor-pointer ${
                      isActive
                        ? 'border-[#38bdf8]/55 shadow-[0_24px_60px_rgba(56,189,248,0.1)]'
                        : 'hover:border-[#38bdf8]/40 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-slate-300/15 bg-slate-900/70 px-3.5 py-1 font-mono-tech text-xs tracking-[0.16em] text-[#38bdf8]">
                          <Calendar className="h-3.5 w-3.5" />
                          {item.period}
                        </span>
                        <span className="rounded-full border border-slate-300/15 bg-slate-900/50 px-3 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-slate-300 uppercase">
                          {item.kind === 'experience' ? 'Experience' : 'Education'}
                        </span>
                      </div>
                      <span
                        className={`font-mono-tech text-[11px] tracking-[0.16em] uppercase transition-colors ${
                          isActive
                            ? 'text-[#38bdf8]'
                            : 'text-slate-400 group-hover:text-[#38bdf8]'
                        }`}
                      >
                        {isActive ? '● Focused in 3D' : 'Focus 3D View →'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
                        {item.kind === 'experience' ? (
                          <Briefcase className="h-5 w-5 text-[#38bdf8] shrink-0" />
                        ) : (
                          <GraduationCap className="h-5 w-5 text-slate-300 shrink-0" />
                        )}
                        <span>{item.program}</span>
                      </h3>
                      <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-300">
                        <MapPin className="h-4 w-4 text-[#38bdf8]" />
                        <span>{item.institution}</span>
                      </p>
                      <p className="pt-2 text-sm leading-relaxed text-slate-400 max-w-3xl">
                        {item.focus}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
