import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  webglSupported: boolean;
  isMobile: boolean;
  isTablet: boolean;
  prefersReducedMotion: boolean;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useCapabilities(): DeviceCapabilities {
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() => ({
    webglSupported: typeof window !== 'undefined' ? detectWebGL() : true,
    isMobile: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    isTablet:
      typeof window !== 'undefined'
        ? window.innerWidth >= 768 && window.innerWidth < 1024
        : false,
    prefersReducedMotion:
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false,
  }));

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const w = window.innerWidth;
      setCapabilities({
        webglSupported: detectWebGL(),
        isMobile: w < 768,
        isTablet: w >= 768 && w < 1024,
        prefersReducedMotion: motionQuery.matches,
      });
    };

    update();
    window.addEventListener('resize', update);
    motionQuery.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return capabilities;
}
