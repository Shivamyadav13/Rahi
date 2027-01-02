/** A drawn city map with crowd markers. It is decoration, not real data. */
export function CrowdMapArt() {
  const spots = [
    [80, 220, '#1f9d63', 'Quiet'],
    [330, 110, '#e5383b', 'Packed'],
    [250, 250, '#f59e0b', 'Busy'],
  ] as const;
  return (
    <svg
      viewBox="0 0 440 500"
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <clipPath id="crowd-map">
        <rect width="440" height="500" rx="36" />
      </clipPath>
      <rect width="440" height="500" rx="36" fill="#170f3d" />
      <g
        clipPath="url(#crowd-map)"
        stroke="#3a2f73"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      >
        <path d="M-10 90 450 70M-10 200 450 230M-10 340 450 310M-10 440 450 455" />
        <path d="M70 -10 90 510M200 -10 170 510M300 -10 330 510M400 -10 390 510" />
        <path d="M-10 480 450 10" strokeWidth="18" />
      </g>
      <path
        d="M80 220C130 300 200 190 250 250S340 200 330 110"
        fill="none"
        stroke="#ffb703"
        strokeWidth="6"
        strokeDasharray="12 10"
        strokeLinecap="round"
      />
      {spots.map(([x, y, colour, label]) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <circle r="42" fill={colour} opacity="0.25" />
          <path d="M0 14C0 14-18-5-18-18a18 18 0 0 1 36 0C18-5 0 14 0 14Z" fill={colour} />
          <circle cy="-18" r="7" fill="#fff" />
          <text y="36" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
