interface TaskFlowLogoProps {
  size?: number;
  className?: string;
}

export default function TaskFlowLogo({
  size = 40,
  className = "",
}: TaskFlowLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Circular background */}
      <circle cx="50" cy="50" r="48" fill="url(#gradient)" />

      {/* Gradient definition */}
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>

      {/* Checkmark circle (left) */}
      <g>
        <circle cx="35" cy="50" r="12" fill="rgba(255, 255, 255, 0.2)" />
        <path
          d="M 30 50 L 33 53 L 40 46"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Flow arrow (right) */}
      <g>
        <path
          d="M 55 45 L 65 50 L 55 55"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="65"
          y1="50"
          x2="72"
          y2="50"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      {/* Vertical flow line connecting both */}
      <line
        x1="50"
        y1="35"
        x2="50"
        y2="65"
        stroke="white"
        strokeWidth="1.5"
        opacity="0.6"
        strokeDasharray="3,3"
      />
    </svg>
  );
}
