import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Crown, Heart, Sparkles, X } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackButton from '../components/BackButton'
import SnowOverlay from '../components/SnowOverlay'
import RomanticCanvasBg from '../components/RomanticCanvasBg'

/**
 * Nishant's Gift — Step 2: "Who is the most beautiful actress in the world?"
 * Displays the 4 actress photos from ../actress/. Clicking ANY of them blooms
 * a romantic popup revealing Kanisha's picture: "No, it's you beautiful ♥"
 */
export default function ActressQuestionPage() {
  const navigate = useNavigate()
  const config = SITE_CONFIG.nishantSurprise
  const [showPopup, setShowPopup] = useState(false)
  const [pickedId, setPickedId] = useState(null)

  const handlePick = (id) => {
    setPickedId(id)
    setShowPopup(true)
  }

  return (
    <main className="relative h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_20%,#2d0f24_0%,#110617_52%,#05030a_100%)] text-white">
      <div className="relative flex min-h-full w-full flex-col items-center justify-center px-4 pb-12 pt-20">
      <SnowOverlay count={18} />
      <RomanticCanvasBg petalCount={20} sparkleCount={40} tint="rose" />

      {/* Soft ambient background glows */}
      <div
        className="pointer-events-none fixed left-1/4 top-1/4 h-72 w-72 rounded-full bg-rose-500/15 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-amber-300/10 blur-[120px]"
        aria-hidden="true"
      />

      <BackButton name="Nishant" tag="A Little Question" />

      {/* Heading */}
      <header className="relative z-10 mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-christmas-gold/40 bg-white/5 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-christmas-gold backdrop-blur-md">
          <Crown className="h-3.5 w-3.5 text-christmas-gold" />
          <span>Choose Carefully</span>
        </div>

        <h1 className="text-shadow-romantic mt-3 font-display text-4xl leading-tight text-christmas-cream sm:text-6xl">
          {config.question}
        </h1>
        <p className="mt-2 font-serif text-base italic text-christmas-blush/85 sm:text-lg">
          {config.subtitle}
        </p>
      </header>

      {/* 4 Actress Portrait Cards */}
      <section className="relative z-10 mt-8 grid w-full max-w-5xl grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {config.actresses.map((actress, idx) => {
          const isPicked = pickedId === actress.id && showPopup
          return (
            <button
              key={actress.id}
              type="button"
              onClick={() => handlePick(actress.id)}
              className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white/5 p-2 text-left backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:border-christmas-gold/80 hover:shadow-[0_18px_50px_rgba(255,95,140,0.35)] ${
                isPicked
                  ? 'scale-[0.98] border-christmas-rose/80'
                  : 'border-white/20'
              }`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-black/40">
                <img
                  src={actress.src}
                  alt={`Actress option ${idx + 1}`}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

                <span className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/45 text-[11px] font-bold text-christmas-gold backdrop-blur-md">
                  {idx + 1}
                </span>

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
                  <span className="text-xs font-semibold tracking-wide text-christmas-cream">
                    Tap to choose
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/80 text-white opacity-90 shadow-lg transition-transform duration-300 group-hover:scale-110">
                    <Heart className="h-4 w-4 fill-white" />
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </section>

      {/* Romantic Reveal Popup with Kanisha's picture */}
      {showPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setShowPopup(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-christmas-gold/60 bg-[linear-gradient(155deg,#2a0f22_0%,#14071c_55%,#09040f_100%)] p-5 text-center shadow-[0_0_90px_rgba(255,95,140,0.48)] sm:p-6"
          >
            {/* Close button so she can playfully try another option too */}
            <button
              type="button"
              onClick={() => setShowPopup(false)}
              aria-label="Close popup"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Sparkle badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-300/40 bg-rose-500/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-pink-200">
              <Sparkles className="h-3 w-3 text-christmas-gold" />
              <span>Wrong Answer!</span>
            </div>

            {/* Kanisha's glowing portrait */}
            <div className="relative mx-auto mt-4 w-56 overflow-hidden rounded-3xl border-2 border-christmas-gold/75 shadow-[0_0_45px_rgba(255,143,171,0.55)] sm:w-64">
              <div className="aspect-[3/4] w-full bg-black/40">
                <img
                  src={config.revealImage}
                  alt={config.revealName}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-christmas-gold/50 bg-black/55 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-christmas-gold backdrop-blur-md">
                {config.revealName} ♥
              </div>
            </div>

            {/* "No, it's you beautiful" */}
            <h2 className="mt-5 font-display text-4xl leading-tight text-christmas-cream sm:text-5xl">
              {config.popupTitle} <span className="text-christmas-rose">♥</span>
            </h2>
            <p className="mt-1.5 font-serif text-base italic text-christmas-blush/90">
              {config.popupSubtitle}
            </p>

            {/* Next button leading to Love Letter animation page */}
            <button
              type="button"
              onClick={() => navigate('/nishant/letter')}
              className="group mt-5 inline-flex items-center gap-2 rounded-full border border-christmas-gold/80 bg-gradient-to-r from-rose-600 via-pink-500 to-amber-400 px-7 py-2.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(255,100,140,0.55)] transition duration-300 hover:scale-105"
            >
              <span>Open Your Letter</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      )}
      </div>
    </main>
  )
}
