'use client';

import { useEffect, useState } from 'react';

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  animated?: boolean;
}

export function Sparkline({
  data,
  color = '#00e5ff',
  width = 200,
  height = 40,
  animated = true,
}: SparklineProps) {
  const [progress, setProgress] = useState(animated ? 0 : 1);

  useEffect(() => {
    if (!animated) return;
    const start = performance.now();
    const duration = 1000;

    const animate = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [animated]);

  if (data.length < 2) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const padding = 4;

  const points = data.map((v, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = padding + (1 - (v - min) / range) * (height - padding * 2);
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  // Visible portion based on progress
  const visibleCount = Math.floor(progress * points.length);
  const lastVisible = points[Math.min(visibleCount, points.length - 1)];

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Area fill */}
      <defs>
        <linearGradient id={`spark-grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`spark-clip-${color.replace('#', '')}`}>
          <rect x="0" y="0" width={lastVisible?.x ?? 0} height={height} />
        </clipPath>
      </defs>

      <path
        d={areaPath}
        fill={`url(#spark-grad-${color.replace('#', '')})`}
        opacity={progress}
      />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={progress < 1 ? `${progress * 1000} 1000` : 'none'}
      />

      {/* Pulsing endpoint */}
      {lastVisible && (
        <circle
          cx={lastVisible.x}
          cy={lastVisible.y}
          r="2.5"
          fill={color}
          opacity={progress}
        >
          <animate
            attributeName="r"
            values="2.5;4;2.5"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1;0.5;1"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </circle>
      )}
    </svg>
  );
}
