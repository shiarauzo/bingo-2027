export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-hidden="true"
      className="mark"
    >
      <rect width="28" height="28" rx="6" fill="var(--text)" />
      <g fill="var(--bg)">
        <rect x="5" y="5" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="12" y="5" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="19" y="5" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="5" y="12" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="19" y="12" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="5" y="19" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="12" y="19" width="4" height="4" rx="0.6" opacity="0.35" />
        <rect x="19" y="19" width="4" height="4" rx="0.6" opacity="0.35" />
      </g>
      <path
        d="M14 10.2 14.9 12.4l2.4.2-1.8 1.6.6 2.3L14 15.3l-2.1 1.2.6-2.3-1.8-1.6 2.4-.2z"
        fill="var(--bg)"
      />
    </svg>
  );
}
