import { useEffect, useRef } from 'react';

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

// Fixed full-screen 3D backdrop. The canvas is rendered on the server too (empty),
// so hydration matches. Three.js is only fetched once the page has finished
// loading and the browser is idle, so it never competes with the first paint.
export default function Scene3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    // Respect data-saver: skip the 3D download entirely.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    const w = window as IdleWindow;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    let idleId: number | undefined;
    let timer: number | undefined;

    const boot = () => {
      import('./createScene')
        .then(({ createScene }) => {
          if (cancelled) return;
          dispose = createScene(canvas);
        })
        .catch(() => {
          // No WebGL or the chunk failed to load: the page works fine without it.
          canvas.style.display = 'none';
        });
    };

    const whenIdle = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(boot, { timeout: 2000 });
      else timer = window.setTimeout(boot, 200);
    };

    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', whenIdle);
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timer !== undefined) clearTimeout(timer);
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} className="scene3d" aria-hidden="true" />;
}
