import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackButton from '../components/BackButton'
import RomanticCanvasBg from '../components/RomanticCanvasBg'

/**
 * Playful Question Page (replaces the old Jaggu Sorry Teddy box)
 * Displays "Do you like me, Kanisha?" with animated Yes & escaping No buttons.
 * Whenever she tries to hover/touch/click "No", it playfully bounces elsewhere
 * until she clicks "Yes", which celebrates with hearts and redirects to /nishant!
 */
export default function QuestionPage() {
  const navigate = useNavigate()
  const cfg = SITE_CONFIG.questionPage
  const cardRef = useRef(null)

  const [noPos, setNoPos] = useState(null) // null = default side-by-side layout
  const [dodgeCount, setDodgeCount] = useState(0)
  const [accepted, setAccepted] = useState(false)
  const [burstHearts, setBurstHearts] = useState([])

  const dodgeNoButton = useCallback(() => {
    if (accepted) return
    const pad = 24
    const btnW = 128
    const btnH = 54
    const vw = window.innerWidth
    const vh = window.innerHeight

    // Choose a random spot guaranteed to stay comfortably visible on screen
    const maxX = Math.max(pad + 10, vw - btnW - pad)
    const maxY = Math.max(pad + 80, vh - btnH - pad)
    const minY = 92

    let nextX = pad + Math.random() * (maxX - pad)
    let nextY = minY + Math.random() * (maxY - minY)

    // Keep jumping far from previous spot so it feels extra bouncy & playful
    if (noPos) {
      for (let i = 0; i < 6; i++) {
        const cx = pad + Math.random() * (maxX - pad)
        const cy = minY + Math.random() * (maxY - minY)
        if (Math.hypot(cx - noPos.x, cy - noPos.y) > 180) {
          nextX = cx
          nextY = cy
          break
        }
      }
    }

    setNoPos({ x: nextX, y: nextY })
    setDodgeCount((n) => n + 1)
  }, [accepted, noPos])

  const handleYes = () => {
    if (accepted) return
    setAccepted(true)
    setBurstHearts(
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: 20 + Math.random() * 60,
        top: 30 + Math.random() * 40,
        delay: Math.random() * 0.45,
        size: 16 + Math.random() * 22,
      }))
    )
  }

  // Smooth redirect into Nishant's gift box (/nishant) after the celebration moment
  useEffect(() => {
    if (!accepted) return
    const timer = window.setTimeout(() => {
      navigate('/nishant')
    }, 1850)
    return () => window.clearTimeout(timer)
  }, [accepted, navigate])

  const taunt =
    dodgeCount > 0 ? cfg.noTaunts[(dodgeCount - 1) % cfg.noTaunts.length] : cfg.subtitle
  const yesScale = Math.min(1.45, 1 + dodgeCount * 0.08)

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_20%,#1b2b4a_0%,#12132e_45%,#050714_100%)] text-white">
      {/* Aurora cyan + rose-gold drifting glow orbs matching the front page */}
      <div
        className="pointer-events-none fixed left-1/4 top-1/4 h-80 w-80 rounded-full bg-cyan-400/15 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-rose-500/18 blur-[130px]"
        aria-hidden="true"
      />

      <RomanticCanvasBg petalCount={24} sparkleCount={52} tint="moon" />
      <BackButton name="Question" tag="For Kanisha" />

      {/* Main animated question card */}
      <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
        <div
          ref={cardRef}
          className="relative flex w-full max-w-lg flex-col items-center rounded-[1.75rem] border border-cyan-200/30 bg-[#080d22]/65 p-6 text-center shadow-[0_24px_90px_rgba(0,0,0,0.6),0_0_55px_rgba(114,239,221,0.16)] backdrop-blur-2xl sm:rounded-[2rem] sm:p-10"
        >
          {/* Floating animated pulsing heart crest */}
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-amber-200/50 bg-gradient-to-br from-rose-500/80 via-pink-500/75 to-amber-300/60 shadow-[0_0_40px_rgba(255,100,150,0.55)] animate-floatSlow">
            <Heart className="h-10 w-10 fill-white text-white drop-shadow" />
            <Sparkles className="absolute -right-1 -top-1 h-5 w-5 text-amber-200" />
          </div>

          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-cyan-200/35 bg-cyan-400/10 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100">
            <Sparkles className="h-3 w-3 text-amber-200" />
            <span>{cfg.badge}</span>
          </div>

          {!accepted ? (
            <>
              <h1 className="mt-4 font-display text-4xl leading-tight text-christmas-cream drop-shadow-[0_2px_20px_rgba(114,239,221,0.28)] sm:text-6xl">
                {cfg.question}
              </h1>
              <p
                key={dodgeCount}
                className="mt-3 min-h-[1.75rem] font-serif text-lg italic text-cyan-100/90 transition-all duration-300"
              >
                {taunt}
              </p>

              {/* Buttons row */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleYes}
                  style={{ transform: `scale(${yesScale})` }}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-gradient-to-r from-rose-600 via-pink-500 to-amber-400 px-8 py-3 text-base font-bold text-white shadow-[0_0_32px_rgba(255,105,150,0.65)] transition-all duration-300 hover:brightness-110"
                >
                  <Heart className="h-4 w-4 fill-white" />
                  <span>{cfg.yesLabel} ♥</span>
                </button>

                {/* Inline "No" before first bounce */}
                {noPos === null && (
                  <button
                    type="button"
                    onMouseEnter={dodgeNoButton}
                    onTouchStart={(e) => {
                      e.preventDefault()
                      dodgeNoButton()
                    }}
                    onClick={dodgeNoButton}
                    className="rounded-full border border-white/25 bg-white/10 px-7 py-3 text-base font-semibold text-white/85 backdrop-blur-md transition duration-200 hover:bg-white/20"
                  >
                    {cfg.noLabel}
                  </button>
                )}
              </div>

              {dodgeCount > 0 && (
                <p className="mt-5 text-[11px] font-medium tracking-wide text-amber-200/75">
                  No escaped {dodgeCount} {dodgeCount === 1 ? 'time' : 'times'}…
                </p>
              )}
            </>
          ) : (
            <div className="mt-4 flex flex-col items-center">
              <h1 className="font-display text-5xl text-amber-200 sm:text-6xl">
                Yay! ♥
              </h1>
              <p className="mt-3 font-serif text-xl italic text-christmas-cream">
                {cfg.yesMessage}
              </p>
              <div className="mt-6 h-1.5 w-44 overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-cyan-300 via-pink-400 to-amber-300" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bouncing escaping "No" button floating freely across viewport */}
      {!accepted && noPos !== null && (
        <button
          type="button"
          onMouseEnter={dodgeNoButton}
          onTouchStart={(e) => {
            e.preventDefault()
            dodgeNoButton()
          }}
          onClick={dodgeNoButton}
          style={{
            left: `${noPos.x}px`,
            top: `${noPos.y}px`,
            transition:
              'left 0.34s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.34s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          className="fixed z-30 rounded-full border border-white/30 bg-[#121933]/85 px-7 py-3 text-base font-semibold text-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md"
        >
          {cfg.noLabel}
        </button>
      )}

      {/* Heart burst celebration on Yes */}
      {accepted && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {burstHearts.map((h) => (
            <Heart
              key={h.id}
              className="absolute fill-pink-400 text-rose-200 animate-ping"
              style={{
                left: `${h.left}%`,
                top: `${h.top}%`,
                width: h.size,
                height: h.size,
                animationDelay: `${h.delay}s`,
                animationDuration: '1.2s',
              }}
            />
          ))}
        </div>
      )}
    </main>
  )
}
