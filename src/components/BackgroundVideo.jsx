import { useEffect, useRef } from 'react'

/**
 * Full-screen looping background video (Santa sleigh & moonlit sky).
 * Plays silently inline on all devices and adds a subtle romantic vignette
 * so the 3D Christmas tree of sentences pops crisply in front of it.
 */
export default function BackgroundVideo({ src, paused = false }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (paused) {
      el.pause()
    } else {
      el.play().catch(() => {
        // Autoplay fallback: stays on first frame until user interaction
      })
    }
  }, [paused, src])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#040712]">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="h-full w-full scale-[1.03] object-cover object-center"
      />
      {/* Subtle romantic night veil so glowing red/gold sentences stay vivid */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(5, 10, 26, 0.12) 0%, rgba(4, 7, 18, 0.48) 68%, rgba(3, 5, 14, 0.78) 100%)',
        }}
      />
      {/* Soft top & bottom gradient framing for header and gift dock */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-36"
        style={{
          background: 'linear-gradient(to bottom, rgba(4, 7, 18, 0.65), transparent)',
        }}
      />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44"
        style={{
          background: 'linear-gradient(to top, rgba(4, 7, 18, 0.78), transparent)',
        }}
      />
    </div>
  )
}
