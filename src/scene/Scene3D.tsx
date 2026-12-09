import { useEffect, useRef } from 'react';

// Fixed full-screen 3D backdrop. The canvas is rendered on the server too (empty),
// so hydration matches; Three.js itself is loaded lazily in the browser only.
export default function Scene3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    import('./createScene')
      .then(({ createScene }) => {
        if (cancelled) return;
        dispose = createScene(canvas);
      })
      .catch(() => {
        // No WebGL or the chunk failed to load: the page works fine without it.
        canvas.style.display = 'none';
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} className="scene3d" aria-hidden="true" />;
}
