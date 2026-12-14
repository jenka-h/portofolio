import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';

const COLS = 12;
const ROWS = 7;
const TILE_COUNT = COLS * ROWS;
const TILES = Array.from({ length: TILE_COUNT }, (_, i) => i);

export function PixelBioReveal({ progress, isMobile, children }) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const tileRefs = useRef([]);
  const tlRef = useRef(null);

  useEffect(() => {
    if (isMobile) return;

    const contentEl = contentRef.current;
    const tiles = tileRefs.current.filter(Boolean);
    if (!contentEl || !tiles.length) return;

    const ctx = gsap.context(() => {
      gsap.set(contentEl, { opacity: 0, filter: 'blur(12px)' });
      gsap.set(tiles, { opacity: 0 });

      const tl = gsap.timeline({ paused: true });

      // Phase 1: Frosted pixel-glass blocks sweep across the full screen
      tl.to(
        tiles,
        {
          opacity: 1,
          duration: 0.01,
          ease: 'steps(1)',
          stagger: { amount: 0.36, from: 'random', grid: [ROWS, COLS] },
        },
        0,
      );

      // Bio fades up blurred behind the frosted glass
      tl.to(
        contentEl,
        {
          opacity: 0.85,
          filter: 'blur(10px)',
          duration: 0.36,
          ease: 'power2.out',
        },
        0.06,
      );

      // Phase 2: Glass pixels snap away from center while bio resolves to sharp focus
      tl.to(
        tiles,
        {
          opacity: 0,
          duration: 0.01,
          ease: 'steps(1)',
          stagger: { amount: 0.54, from: 'center', grid: [ROWS, COLS] },
        },
        0.42,
      );

      tl.to(
        contentEl,
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.45,
          ease: 'power2.out',
        },
        0.46,
      );

      tlRef.current = tl;
    }, rootRef);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [isMobile]);

  useEffect(() => {
    if (isMobile || !tlRef.current) return;
    const clamped = Math.min(1, Math.max(0, progress));
    tlRef.current.progress(clamped);
  }, [progress, isMobile]);

  if (isMobile) {
    return <div>{children}</div>;
  }

  return (
    <div ref={rootRef} className="pixel-bio-reveal">
      <div
        ref={contentRef}
        className="pixel-bio-reveal__content"
        style={{ pointerEvents: progress > 0.6 ? 'auto' : 'none' }}
      >
        {children}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pixel-glass-screen" aria-hidden="true">
            {TILES.map((idx) => (
              <span
                key={idx}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                className="pixel-glass-screen__tile"
              />
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
