import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { profileConfig } from '../../data/profile';

interface LoaderProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

export function Loader({ onComplete, reducedMotion }: LoaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const completedRef = useRef(false);

  useEffect(() => {
    if (completedRef.current) return;

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setVisible(false);
      onComplete();
    };

    if (reducedMotion) {
      setProgress(100);
      const timer = setTimeout(finish, 250);
      return () => clearTimeout(timer);
    }

    const start = performance.now();
    const duration = 1250;
    let frameId = 0;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        timerId = setTimeout(finish, 220);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      if (timerId) clearTimeout(timerId);
    };
  }, [onComplete, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060709] px-6"
          aria-label="Loading portfolio"
        >
          <div className="w-full max-w-md space-y-6">
            <div className="flex items-center justify-between text-xs tracking-[0.28em] text-slate-400 uppercase font-mono-tech">
              <span>INITIALIZING DIGITAL UNIVERSE</span>
              <span className="text-[#38bdf8]">{String(progress).padStart(3, '0')}%</span>
            </div>

            <div className="h-[1px] w-full bg-slate-800/80 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-slate-400 via-white to-[#38bdf8] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="tracking-[0.2em] uppercase">{profileConfig.name}</span>
              <span className="font-mono-tech">SYS.V2.0</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
