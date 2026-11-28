import { useCallback, useState } from 'react';
import { Loader } from './components/Loader/Loader';
import { Navigation } from './components/Navigation/Navigation';
import { Hero } from './components/Hero/Hero';
import { About } from './components/About/About';
import { Skills } from './components/Skills/Skills';
import { Education } from './components/Education/Education';
import { Projects } from './components/Projects/Projects';
import { Contact } from './components/Contact/Contact';
import { MainScene } from './scenes/MainScene/MainScene';
import { useCapabilities } from './hooks/useCapabilities';
import { profileConfig } from './data/profile';

export function App() {
  const { webglSupported, isMobile, prefersReducedMotion } = useCapabilities();
  const [ready, setReady] = useState(false);
  const handleLoaderComplete = useCallback(() => setReady(true), []);

  return (
    <div className="relative min-h-screen bg-[#060709] text-[#f8fafc]">
      <Loader onComplete={handleLoaderComplete} reducedMotion={prefersReducedMotion} />

      {/* Persistent Scroll-Responsive 3D Digital Universe */}
      <MainScene
        webglSupported={webglSupported}
        isMobile={isMobile}
        reducedMotion={prefersReducedMotion}
      />

      <Navigation />

      <main className="relative z-10">
        <Hero
          webglSupported={webglSupported}
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
          ready={ready}
        />

        <About reducedMotion={prefersReducedMotion} />

        <Skills
          webglSupported={webglSupported}
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
        />

        <Education
          webglSupported={webglSupported}
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
        />

        <Projects
          webglSupported={webglSupported}
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
        />

        <Contact />
      </main>

      <footer className="relative z-10 border-t border-slate-300/10 bg-[#060709]/80 backdrop-blur-md py-8 px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span className="font-mono-tech tracking-[0.18em] uppercase">
            © {new Date().getFullYear()} {profileConfig.name}
          </span>
          <a
            href="#home"
            className="font-mono-tech tracking-[0.18em] text-slate-400 uppercase hover:text-[#38bdf8] transition-colors"
          >
            Back to Top ↑
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
