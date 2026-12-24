import { useEffect, useRef } from 'react'

/**
 * Smooth 60fps ambient backdrop combining golden gypsophila dust,
 * drifting sakura/rose petals (inspired by ../code-sakura & ../gypsophila-golden),
 * and soft twinkling moonlight stars — keeps every page cohesive & alive.
 */
export default function RomanticCanvasBg({
  petalCount = 26,
  sparkleCount = 48,
  tint = 'rose', // 'rose' | 'gold' | 'moon'
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = 0

    let w = window.innerWidth
    let h = window.innerHeight

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const petalPalette =
      tint === 'gold'
        ? ['#ffe29a', '#ffccd5', '#ffd6a5']
        : tint === 'moon'
        ? ['#d8e8ff', '#ffccd5', '#b8d8ff']
        : ['#ff8fab', '#ffb3c6', '#ffd6e0', '#ffe5b8']

    const petals = Array.from({ length: petalCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 4 + Math.random() * 6,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.35 + Math.random() * 0.75,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.36,
      color: petalPalette[Math.floor(Math.random() * petalPalette.length)],
    }))

    const sparkles = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 2.1,
      vy: -(0.08 + Math.random() * 0.25),
      phase: Math.random() * Math.PI * 2,
      speed: 0.0012 + Math.random() * 0.0024,
      color: Math.random() > 0.35 ? '#fff3cf' : '#ffc2d9',
    }))

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)

      // Twinkling golden gypsophila dust rising softly
      for (const s of sparkles) {
        s.y += s.vy
        if (s.y < -10) {
          s.y = h + 10
          s.x = Math.random() * w
        }
        const tw = 0.35 + 0.65 * Math.sin(t * s.speed + s.phase)
        ctx.save()
        ctx.globalAlpha = tw * 0.65
        ctx.fillStyle = s.color
        ctx.shadowColor = s.color
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Drifting sakura / rose petals
      for (const p of petals) {
        p.x += p.vx + Math.sin(t * 0.0009 + p.swayPhase) * 0.35
        p.y += p.vy
        p.rot += p.vrot
        if (p.y > h + 20) {
          p.y = -20
          p.x = Math.random() * w
        }
        if (p.x < -30) p.x = w + 30
        if (p.x > w + 30) p.x = -30

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [petalCount, sparkleCount, tint])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  )
}
