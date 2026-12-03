import { useEffect, useRef } from 'react';
import { useStore } from '@react-three/fiber';

const SLOW_FRAME_MS = 48;
const SLOW_FRAME_INTERVAL_MS = 66;

export default function SceneFrameLoop({ active }) {
  const store = useStore();
  const frameInterval = useRef(0);
  const elapsed = useRef(0);

  useEffect(() => {
    if (!active) return;

    const { gl, advance } = store.getState();
    const context = gl.getContext();
    const canvas = gl.domElement;
    let raf;
    let fence;
    let frameSubmitted = false;
    let submittedAt;
    let cpuMs;
    let fenceOverBudget;
    let previousFrame;
    let lastFrameWasWarmup = !canvas.hasAttribute('data-scene-ready');
    let slowFrames = 0;

    function draw(now) {
      raf = requestAnimationFrame(draw);
      if (context.isContextLost()) return;

      if (frameSubmitted) {
        if (fence) {
          const status = context.clientWaitSync(fence, 0, 0);
          const frameMs = cpuMs + (performance.now() - submittedAt);
          if (status === context.TIMEOUT_EXPIRED) {
            fenceOverBudget ||= frameMs >= SLOW_FRAME_MS;
            return;
          }
          if (status === context.ALREADY_SIGNALED || status === context.CONDITION_SATISFIED) {
            fenceOverBudget ||= frameMs >= SLOW_FRAME_MS;
          }
          context.deleteSync(fence);
          fence = undefined;
        }

        frameSubmitted = false;
        if (lastFrameWasWarmup) {
          canvas.setAttribute('data-scene-ready', '');
          lastFrameWasWarmup = false;
        } else if (!frameInterval.current) {
          slowFrames = cpuMs > SLOW_FRAME_MS || fenceOverBudget ? slowFrames + 1 : 0;
          if (slowFrames >= 3) {
            frameInterval.current = SLOW_FRAME_INTERVAL_MS;
          }
        }
      }

      if (previousFrame !== undefined && now - previousFrame < frameInterval.current) return;
      if (previousFrame !== undefined) elapsed.current += Math.min(100, now - previousFrame) / 1000;
      previousFrame = now;
      const cpuStart = performance.now();
      advance(elapsed.current, false);
      submittedAt = performance.now();
      cpuMs = submittedAt - cpuStart;
      frameSubmitted = true;
      fenceOverBudget = false;
      // Keep at most one frame's work in flight, including before revealing the canvas.
      fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (fence) context.flush();
    }

    function stop() {
      cancelAnimationFrame(raf);
      if (fence) context.deleteSync(fence);
      fence = undefined;
      frameSubmitted = false;
      previousFrame = undefined;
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
  }, [active, store]);

  return null;
}
