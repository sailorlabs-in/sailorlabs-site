import { useEffect, useRef, useState } from 'react';

export interface MousePositionState {
  // Normalized Device Coordinates (NDC) [-1, 1], with Y inverted (+1 = top, -1 = bottom)
  normalizedX: number;
  normalizedY: number;
  // Raw window coordinates
  clientX: number;
  clientY: number;
  // Relative coordinates within target element [0, 1]
  elementX: number;
  elementY: number;
  // Derived velocity (pixels / sec)
  velocityX: number;
  velocityY: number;
  speed: number;
  // Hover state
  isInside: boolean;
}

export interface MousePositionRef {
  current: MousePositionState;
}

const DEFAULT_MOUSE_STATE: MousePositionState = {
  normalizedX: 0,
  normalizedY: 0,
  clientX: 0,
  clientY: 0,
  elementX: 0.5,
  elementY: 0.5,
  velocityX: 0,
  velocityY: 0,
  speed: 0,
  isInside: false,
};

/**
 * Shared singleton mouse store for zero-re-render consumption in R3F useFrame loops.
 */
export const globalMouseRef: MousePositionRef = {
  current: { ...DEFAULT_MOUSE_STATE },
};

let isGlobalListenerAttached = false;
let lastClientX = 0;
let lastClientY = 0;
let lastTime = 0;

function handlePointerMove(e: PointerEvent | MouseEvent) {
  const now = performance.now();
  const dt = Math.max((now - lastTime) / 1000, 0.001);

  const clientX = e.clientX;
  const clientY = e.clientY;
  const width = window.innerWidth || 1;
  const height = window.innerHeight || 1;

  // Normalized coordinates [-1, 1]
  const normalizedX = (clientX / width) * 2 - 1;
  const normalizedY = -(clientY / height) * 2 + 1;

  const dx = clientX - lastClientX;
  const dy = clientY - lastClientY;
  const velocityX = dx / dt;
  const velocityY = dy / dt;
  const speed = Math.hypot(velocityX, velocityY);

  globalMouseRef.current = {
    normalizedX,
    normalizedY,
    clientX,
    clientY,
    elementX: clientX / width,
    elementY: clientY / height,
    velocityX,
    velocityY,
    speed,
    isInside: true,
  };

  lastClientX = clientX;
  lastClientY = clientY;
  lastTime = now;
}

function handlePointerLeave() {
  globalMouseRef.current.isInside = false;
  globalMouseRef.current.speed = 0;
  globalMouseRef.current.velocityX = 0;
  globalMouseRef.current.velocityY = 0;
}

/**
 * Initialize global mouse listeners once.
 */
export function initGlobalMouseTracker(): () => void {
  if (typeof window === 'undefined') return () => {};

  if (!isGlobalListenerAttached) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    isGlobalListenerAttached = true;
  }

  return () => {
    // Keep attached for longevity unless unmounted explicitly
  };
}

/**
 * React hook providing reactive mouse position throttled via requestAnimationFrame.
 * Best used for DOM typography, parallax tilts, or HUD gauges.
 */
export function useMousePosition(): MousePositionState {
  const [position, setPosition] = useState<MousePositionState>(() => globalMouseRef.current);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    initGlobalMouseTracker();

    let isMounted = true;
    const updateLoop = () => {
      if (!isMounted) return;
      setPosition((prev) => {
        const cur = globalMouseRef.current;
        // Avoid state update if delta is negligible
        if (
          Math.abs(prev.clientX - cur.clientX) < 0.5 &&
          Math.abs(prev.clientY - cur.clientY) < 0.5 &&
          prev.isInside === cur.isInside
        ) {
          return prev;
        }
        return { ...cur };
      });
      rafId.current = requestAnimationFrame(updateLoop);
    };

    rafId.current = requestAnimationFrame(updateLoop);

    return () => {
      isMounted = false;
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  return position;
}

/**
 * Ref-based direct accessor for use inside R3F useFrame loops.
 * Produces 0 re-renders and 0 per-frame allocations.
 */
export function useMouseRef(): MousePositionRef {
  useEffect(() => {
    initGlobalMouseTracker();
  }, []);

  return globalMouseRef;
}
