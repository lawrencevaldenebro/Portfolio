const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Arrow = ({ flip = false }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...line}>
    <path d={flip ? 'M20 12H4m6-6-6 6 6 6' : 'M4 12h16m-6-6 6 6-6 6'} />
  </svg>
);
export const Cross = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...line}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);
