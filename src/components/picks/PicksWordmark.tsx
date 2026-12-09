'use client';

import React, { useEffect, useRef } from 'react';

/**
 * "Dhrudhi Picks" wordmark. The capital D and the inner d meet, bump, swap places,
 * bob up and down, then settle back home; the loop repeats every 8s.
 * CSS-only motion: disabled by prefers-reduced-motion (picks-tokens.css) and paused
 * while the tab is hidden. Screen readers get the plain text once.
 */
export default function PicksWordmark() {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const bigRef = useRef<HTMLSpanElement | null>(null);
  const smallRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const big = bigRef.current;
    const small = smallRef.current;
    if (!root || !big || !small) return;

    // Distance between the two letters' centres, so the swap lands exactly on each other's spot.
    const measure = () => {
      const a = big.getBoundingClientRect();
      const b = small.getBoundingClientRect();
      const dist = b.left + b.width / 2 - (a.left + a.width / 2);
      root.style.setProperty('--picks-dd', `${dist.toFixed(1)}px`);
    };
    measure();
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(measure).catch(() => undefined);
    window.addEventListener('resize', measure);

    const onVisibility = () => root.classList.toggle('picks-motion-paused', document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <span
      ref={rootRef}
      data-landmark="wordmark"
      className="picks-wordmark picks-serif font-bold text-[22px] sm:text-[26px] tracking-tight leading-none whitespace-nowrap"
    >
      <span className="sr-only">Dhrudhi Picks</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        <span ref={bigRef} className="picks-dd picks-dd-big">D</span>
        <span className="picks-dd-mid">hru</span>
        <span ref={smallRef} className="picks-dd picks-dd-small">d</span>
        <span className="picks-dd-mid">hi</span>
        <span className="picks-wordmark-accent ml-[0.28em]">Picks</span>
      </span>
    </span>
  );
}
