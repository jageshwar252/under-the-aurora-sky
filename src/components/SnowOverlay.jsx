import { useMemo } from 'react'

/**
 * Lightweight CSS snowflakes for subtle Christmas atmosphere on sub-pages.
 */
export default function SnowOverlay({ count = 26 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 37.7) % 100}%`,
        size: 2 + ((i * 1.9) % 4),
        duration: 9 + ((i * 3.1) % 12),
        delay: -((i * 2.7) % 15),
        opacity: 0.2 + ((i * 0.13) % 0.45),
      })),
    [count]
  )

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="absolute -top-4 rounded-full bg-white animate-snowFall"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            boxShadow: '0 0 6px rgba(255,255,255,0.65)',
          }}
        />
      ))}
    </div>
  )
}
