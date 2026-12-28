import { useEffect, useState } from 'react';
import { APP_VERSION } from '../data/studioContent';

interface LoadingSplashProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

export function LoadingSplash({ onComplete, reducedMotion }: LoadingSplashProps) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 12);

  useEffect(() => {
    if (reducedMotion) {
      const id = window.setTimeout(onComplete, 120);
      return () => window.clearTimeout(id);
    }

    const start = performance.now();
    const duration = 900;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(12 + eased * 88));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(onComplete, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, reducedMotion]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#120E26] px-6"
      role="status"
      aria-live="polite"
      aria-label="Carregando ambiente 3D da PixelNexo"
    >
      <div className="flex w-full max-w-xs flex-col items-center gap-6">
        <div className="flex items-baseline gap-2.5">
          <span className="font-display text-3xl font-extrabold tracking-tight text-[#FFF6E5]">
            PIXEL <span className="text-[#FAD440]">NEXO</span>
          </span>
          <span className="font-mono text-xs text-[#B6B0D2]">{APP_VERSION}</span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#241B52]">
          <div
            className="h-full bg-[#FAD440] transition-transform duration-150 ease-out"
            style={{
              width: '100%',
              transformOrigin: 'left center',
              transform: `scaleX(${progress / 100})`,
            }}
          />
        </div>

        <p className="font-mono text-xs tracking-wide text-[#B6B0D2] tabular-nums">
          Preparando estúdio · {progress}%
        </p>
      </div>
    </div>
  );
}
