'use client';

interface SonarPingProps {
  size?: number;
}

const BLIPS = [
  { x: 35, y: 25, color: '#00e5ff', delay: 0 },
  { x: 60, y: 40, color: '#00e5ff', delay: 0.3 },
  { x: 25, y: 55, color: '#00e5ff', delay: 0.6 },
  { x: 70, y: 65, color: '#00e5ff', delay: 0.9 },
  { x: 45, y: 75, color: '#ff4444', delay: 1.2 },
  { x: 65, y: 30, color: '#ff4444', delay: 1.5 },
];

export function SonarPing({ size = 160 }: SonarPingProps) {
  const center = size / 2;
  const outerR = size / 2 - 4;
  const innerR1 = outerR * 0.66;
  const innerR2 = outerR * 0.33;

  return (
    <div
      className="relative mx-auto"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="absolute inset-0">
        {/* Crosshair lines */}
        <line x1={center} y1={4} x2={center} y2={size - 4} stroke="#00e5ff15" strokeWidth="1" />
        <line x1={4} y1={center} x2={size - 4} y2={center} stroke="#00e5ff15" strokeWidth="1" />

        {/* Range rings */}
        <circle cx={center} cy={center} r={outerR} fill="none" stroke="#00e5ff15" strokeWidth="1" />
        <circle cx={center} cy={center} r={innerR1} fill="none" stroke="#00e5ff10" strokeWidth="1" />
        <circle cx={center} cy={center} r={innerR2} fill="none" stroke="#00e5ff10" strokeWidth="1" />

        {/* Center dot */}
        <circle cx={center} cy={center} r="2" fill="#00e5ff" opacity="0.6" />
      </svg>

      {/* Rotating sweep line */}
      <div
        className="absolute inset-0"
        style={{
          animation: 'sonar-sweep 3s linear infinite',
        }}
      >
        <svg width={size} height={size}>
          <defs>
            <linearGradient id="sweep-grad" gradientTransform="rotate(90)">
              <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Sweep wedge */}
          <path
            d={`M ${center} ${center} L ${center} ${4} A ${outerR} ${outerR} 0 0 1 ${center + outerR * Math.sin(Math.PI / 6)} ${center - outerR * Math.cos(Math.PI / 6)} Z`}
            fill="url(#sweep-grad)"
          />
          {/* Sweep line */}
          <line
            x1={center}
            y1={center}
            x2={center}
            y2={4}
            stroke="#00e5ff"
            strokeWidth="1.5"
            opacity="0.8"
          />
        </svg>
      </div>

      {/* Pulse rings */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-[#00e5ff33]"
          style={{
            top: center - outerR,
            left: center - outerR,
            width: outerR * 2,
            height: outerR * 2,
            animation: `sonar-pulse 3s ease-out infinite`,
            animationDelay: `${i}s`,
          }}
        />
      ))}

      {/* Blips */}
      {BLIPS.map((blip, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 5,
            height: 5,
            left: `${blip.x}%`,
            top: `${blip.y}%`,
            background: blip.color,
            boxShadow: `0 0 6px ${blip.color}`,
            animation: `blink-dot 2s ease infinite`,
            animationDelay: `${blip.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
