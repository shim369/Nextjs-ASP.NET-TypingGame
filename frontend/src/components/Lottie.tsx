"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  /** Public URL of the animation. Without one, only the children are shown. */
  src?: string;
  loop?: boolean;
  className?: string;
  /** Shown until the animation has loaded, and instead of it under reduced motion. */
  children?: React.ReactNode;
};

export function Lottie({ src, loop = true, className = "", children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;
    // The light build has no expression support, so it never calls eval (blocked by our CSP).
    import("lottie-web/build/player/lottie_light")
      .then(({ default: lottie }) => {
        if (cancelled || !ref.current) return;
        const animation = lottie.loadAnimation({ container: ref.current, renderer: "svg", loop, path: src });
        animation.addEventListener("DOMLoaded", () => setIsLoaded(true));
        destroy = () => animation.destroy();
      })
      .catch(() => {
        // Decoration only: keep the fallback.
      });

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [src, loop]);

  return (
    <div className={`lottie ${className}`} aria-hidden="true">
      <div ref={ref} />
      {!isLoaded && children}
    </div>
  );
}
