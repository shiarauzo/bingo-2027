export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="mark"
    >
      <rect
        x="2.2"
        y="2.2"
        width="12.2"
        height="12.2"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="17.6"
        y="2.2"
        width="12.2"
        height="12.2"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="2.2"
        y="17.6"
        width="12.2"
        height="12.2"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect x="17.6" y="17.6" width="12.2" height="12.2" rx="3" fill="currentColor" />
      <path
        className="mark-check"
        d="M20.4 24.05l2.15 2.15 4.35-4.7"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      Bingo
      <span className="wordmark-year">27</span>
    </span>
  );
}
