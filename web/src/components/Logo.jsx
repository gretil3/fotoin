import { useEffect, useId, useState } from 'react';

// The "fotoin" wordmark: rounded strokes, the first "o" is a camera, the dot of
// the "i" is the shutter button. Two tones: `light` for light backgrounds (dark
// ink), `dark` for the green hero/footer bands (light ink).
// `animate` plays the intro (letters hop, the shutter presses, the lens
// flashes) and replays it every REPLAY_MS; prefers-reduced-motion turns it off.

const INK = '#10302a';
const PAPER = '#f8faf7';
const REPLAY_MS = 5000;

export default function Logo({ tone = 'light', animate = false, title = 'fotoin', className = '' }) {
  const id = useId().replace(/:/g, '');
  const [run, setRun] = useState(0);

  // Remounting the <svg> (new key) restarts its CSS animations.
  useEffect(() => {
    if (!animate) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setRun((n) => n + 1), REPLAY_MS);
    return () => clearInterval(timer);
  }, [animate]);
  const ink = tone === 'dark' ? PAPER : INK;
  const lensRing = tone === 'dark' ? INK : PAPER;
  const orange = `url(#${id}-og)`;

  return (
    <svg
      key={run}
      className={`logo${animate ? ' logo--animate' : ''}${className ? ` ${className}` : ''}`}
      viewBox="0 -6 366 114"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${id}-og`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc061" />
          <stop offset="0.55" stopColor="#f7892f" />
          <stop offset="1" stopColor="#e2561f" />
        </linearGradient>
        <linearGradient id={`${id}-ogr`} gradientUnits="userSpaceOnUse" x1="230" y1="0" x2="295" y2="25">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ee6a26" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" stroke={ink} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
        <g className="logo__l">
          <path d="M22 100 V34 A22 22 0 0 1 44 12 H44" />
          <path d="M8 46 H32" />
        </g>
        <g className="logo__l">
          <rect x="62" y="32" width="20" height="14" rx="4" fill={ink} stroke="none" />
          <rect x="54" y="40" width="66" height="62" rx="16" fill={ink} stroke="none" />
          <circle cx="87" cy="71" r="19" fill={lensRing} stroke="none" />
          <circle cx="87" cy="71" r="11" fill={orange} stroke="none" />
          <circle className="logo__flash" cx="87" cy="71" r="17" fill="#fff" stroke="none" />
          <circle className="logo__glow" cx="87" cy="71" r="70" fill={`url(#${id}-glow)`} stroke="none" />
        </g>
        <g className="logo__l">
          <path d="M150 24 V82 A18 18 0 0 0 168 100 H172" />
          <path d="M136 46 H170" />
        </g>
        <g className="logo__l">
          <circle cx="212" cy="70" r="30" />
        </g>
        <g className="logo__l">
          <path d="M270 52 V100" />
          <circle className="logo__press" cx="270" cy="22" r="10" fill={orange} stroke="none" />
          {tone === 'light' && (
            <path
              className="logo__rays"
              d="M256 6 L252 2 M270 2 V-2 M284 6 L288 2"
              stroke={`url(#${id}-ogr)`}
              strokeWidth="4"
            />
          )}
        </g>
        <g className="logo__l">
          <path d="M302 100 V46 M302 70 A28 28 0 0 1 358 70 V100" />
        </g>
      </g>
    </svg>
  );
}
