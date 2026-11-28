import { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether a 3D canvas container is near the viewport so off-screen
 * WebGL scenes can pause their animation loop and keep scrolling buttery smooth.
 */
export function useSceneInView(rootMargin = '350px 0px') {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}
