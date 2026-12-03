import { useEffect, useRef } from 'react';
import { useStore } from '@react-three/fiber';

export const STARTUP_DPR = 0.75;
const MIN_DPR = 0.5;

export default function SceneFrameLoop({ active, onDprChange, maxDpr }) {
  const store = useStore();
  const quality = useRef({ dpr: STARTUP_DPR, canPromote: true, interval: 0 });
  const elapsed = useRef(0);

  useEffect(() => {
    if (!active) return;

    const { gl, advance } = store.getState();
    const context = gl.getContext();
    const canvas = gl.domElement;
    let raf;
    let fence;
    let submittedAt;
    let previousFrame;
    let lastFrameWasWarmup = !canvas.hasAttribute('data-scene-ready');
    let fastFrames = 0;
    let slowFrames = 0;

    function draw(now) {
      raf = requestAnimationFrame(draw);
      if (context.isContextLost()) return;

      if (submittedAt !== undefined) {
        if (fence) {
          const status = context.clientWaitSync(fence, 0, 0);
          if (status === context.TIMEOUT_EXPIRED) return;
          context.deleteSync(fence);
          fence = undefined;
        }

        const frameMs = performance.now() - submittedAt;
        submittedAt = undefined;
        if (lastFrameWasWarmup) {
          canvas.setAttribute('data-scene-ready', '');
          lastFrameWasWarmup = false;
        } else {
          const settings = quality.current;
          fastFrames = frameMs < 28 ? fastFrames + 1 : 0;
          slowFrames = frameMs > 48 ? slowFrames + 1 : 0;
          if (slowFrames >= 3) {
            settings.canPromote = false;
            settings.interval = 66;
            const dpr = settings.dpr > STARTUP_DPR ? STARTUP_DPR : MIN_DPR;
            if (settings.dpr !== dpr) {
              settings.dpr = dpr;
              onDprChange(dpr);
            }
            slowFrames = 0;
          } else if (fastFrames >= 8 && settings.canPromote && settings.dpr !== maxDpr) {
            settings.dpr = maxDpr;
            onDprChange(maxDpr);
          }
        }
      }

      if (previousFrame !== undefined && now - previousFrame < quality.current.interval) return;
      if (previousFrame !== undefined) elapsed.current += Math.min(100, now - previousFrame) / 1000;
      previousFrame = now;
      submittedAt = performance.now();
      advance(elapsed.current, false);
      // Keep at most one frame's work in flight, including before revealing the canvas.
      fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (fence) context.flush();
    }

    function stop() {
      cancelAnimationFrame(raf);
      if (fence) context.deleteSync(fence);
      fence = undefined;
      submittedAt = undefined;
      previousFrame = undefined;
      fastFrames = 0;
      slowFrames = 0;
    }

    function syncVisibility() {
      stop();
      if (!document.hidden) raf = requestAnimationFrame(draw);
    }

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      stop();
    };
  }, [active, maxDpr, onDprChange, store]);

  return null;
}
