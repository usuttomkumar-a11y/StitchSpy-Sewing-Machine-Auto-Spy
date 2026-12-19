import { ReactNode, useEffect, useRef, useState } from 'react';
import { resolveMediaUrl } from '../lib/api';
import { isValidLottieJson } from '../utils/lottieValidator';

interface MediaAnimationStageProps {
  animationUrl?: string | null;
  alt: string;
  children: ReactNode;
}

type StageMode = 'checking' | 'webm' | 'lottie' | 'fallback';

/**
 * Plays optional R2-hosted WebM loops AND Lottie JSON animations when present,
 * and falls back seamlessly to the built-in interactive SVG diagram on
 * missing/invalid/offline assets. Lottie is lazy-loaded (lottie-web) only when
 * a .json animation URL is actually requested, and every JSON payload is
 * schema-validated before being handed to the renderer.
 */
export function MediaAnimationStage({
  animationUrl,
  alt,
  children,
}: MediaAnimationStageProps) {
  const resolved = resolveMediaUrl(animationUrl);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<StageMode>('checking');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isWebm = Boolean(resolved && /\.webm(\?.*)?$/i.test(resolved));
  const isLottie = Boolean(resolved && /\.json(\?.*)?$/i.test(resolved));

  useEffect(() => {
    setFailed(false);
    if (!resolved || failed) {
      setMode('fallback');
      return;
    }
    if (isWebm) setMode('webm');
    else if (isLottie) setMode('checking');
    else setMode('fallback');
  }, [resolved, isWebm, isLottie, failed]);

  // Lazy-load lottie-web and render the validated JSON animation.
  useEffect(() => {
    if (mode !== 'checking' || !isLottie || !resolved || failed) return;
    let cancelled = false;
    let instance: { destroy(): void } | null = null;

    (async () => {
      try {
        const res = await fetch(resolved, { signal: AbortSignal.timeout?.(10000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: unknown = await res.json();
        if (cancelled) return;
        if (!isValidLottieJson(json).ok) {
          throw new Error('Invalid Lottie schema');
        }
        const lottie = await import('lottie-web');
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = '';
        instance = lottie.default.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: json as object,
        });
        setMode('lottie');
      } catch {
        if (!cancelled) {
          setFailed(true);
          setMode('fallback');
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        instance?.destroy();
      } catch {
        // no-op
      }
    };
  }, [mode, isLottie, resolved, failed]);

  if (resolved && isWebm && !failed && mode === 'webm') {
    return (
      <div className="relative h-full w-full" data-testid="media-stage-video">
        <video
          src={resolved}
          autoPlay
          loop
          muted
          playsInline
          aria-label={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain bg-[#070B12]"
        />
      </div>
    );
  }

  if (resolved && isLottie && !failed && mode === 'lottie') {
    return (
      <div className="relative h-full w-full" data-testid="media-stage-lottie">
        <div
          ref={containerRef}
          role="img"
          aria-label={alt}
          className="h-full w-full bg-[#070B12]"
        />
      </div>
    );
  }

  return <>{children}</>;
}
