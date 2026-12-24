import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Heart, Mail, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackButton from '../components/BackButton'
import SnowOverlay from '../components/SnowOverlay'
import RomanticCanvasBg from '../components/RomanticCanvasBg'

const STORAGE_KEY = 'nishant_one_word_answer'

/**
 * Nishant's Gift — Step 3: Animated Love Letter + "Describe Nishant in one word"
 * Opens with a glowing wax-sealed envelope, unfolds into a warm handwritten letter
 * revealed smoothly line by line, and concludes with an interactive one-word prompt.
 */
export default function LoveLetterPage() {
  const navigate = useNavigate()
  const { letter, revealImage, revealName } = SITE_CONFIG.nishantSurprise

  // Precompute the flat text sequence so the typewriter glides seamlessly across paragraphs
  const fullText = useMemo(() => letter.paragraphs.join('\n\n'), [letter.paragraphs])

  const [isOpened, setIsOpened] = useState(false)
  const [typedCount, setTypedCount] = useState(0)
  const [word, setWord] = useState('')

  const letterDone = typedCount >= fullText.length

  // Typewriter reveal animation once the envelope is opened
  useEffect(() => {
    if (!isOpened || letterDone) return
    const ch = fullText[typedCount]
    // Natural pause at punctuation and paragraph breaks
    const delay = ch === '\n' ? 240 : ch === '.' || ch === '—' ? 140 : ch === ',' ? 65 : 22
    const timer = window.setTimeout(() => {
      setTypedCount((n) => Math.min(fullText.length, n + 1))
    }, delay)
    return () => window.clearTimeout(timer)
  }, [isOpened, typedCount, fullText, letterDone])

  const revealedParagraphs = useMemo(() => {
    const slice = fullText.slice(0, typedCount)
    return slice.split('\n\n')
  }, [fullText, typedCount])

  const goToNextPage = (finalWord) => {
    try {
      localStorage.setItem(STORAGE_KEY, finalWord)
    } catch {
      // ignore storage errors
    }
    navigate('/nishant/describe')
  }

  const handleSubmitWord = (e) => {
    e.preventDefault()
    const cleaned = word.trim().split(/\s+/)[0]
    if (!cleaned) return
    goToNextPage(cleaned)
  }

  const handleSuggestion = (suggested) => {
    setWord(suggested)
    goToNextPage(suggested)
  }

  return (
    <main className="relative h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_18%,#331120_0%,#140716_52%,#06030a_100%)] text-white">
      <div className="relative flex min-h-full w-full flex-col items-center justify-center px-3 pb-14 pt-20 sm:px-4 sm:pb-16">
      <SnowOverlay count={16} />
      <RomanticCanvasBg petalCount={22} sparkleCount={46} tint="gold" />

      {/* Warm romantic candle glow backdrop */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/3 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/10 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-0 right-1/4 h-72 w-72 rounded-full bg-rose-500/15 blur-[130px]"
        aria-hidden="true"
      />

      <BackButton name="Nishant" tag="Love Letter" />

      {!isOpened ? (
        /* Stage 1: Wax-sealed animated envelope waiting to be opened */
        <section className="relative z-10 flex flex-col items-center text-center">
          <p className="mb-6 font-serif text-lg italic text-christmas-blush/90 sm:text-xl">
            A letter written under the Christmas moon, just for you…
          </p>

          <button
            type="button"
            onClick={() => setIsOpened(true)}
            className="group relative flex h-64 w-[min(90vw,24rem)] flex-col items-center justify-center overflow-hidden rounded-3xl border border-christmas-gold/55 bg-[linear-gradient(145deg,#4f162c_0%,#2b0c1e_55%,#1b0714_100%)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65),0_0_50px_rgba(255,105,140,0.28)] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:border-christmas-gold hover:shadow-[0_28px_90px_rgba(0,0,0,0.7),0_0_70px_rgba(255,190,120,0.4)] animate-floatSlow"
          >
            {/* Envelope flap diagonal lines */}
            <svg
              viewBox="0 0 400 260"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0 L200 140 L400 0"
                fill="none"
                stroke="#ffd36e"
                strokeWidth="1.5"
              />
              <path
                d="M0 260 L165 120 M400 260 L235 120"
                fill="none"
                stroke="#ffccd5"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
            </svg>

            {/* Glowing wax seal */}
            <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-christmas-gold/80 bg-gradient-to-br from-rose-600 to-red-900 shadow-[0_0_28px_rgba(255,77,109,0.75)] transition-transform duration-300 group-hover:scale-110">
              <Heart className="h-7 w-7 fill-christmas-cream text-christmas-cream" />
            </span>

            <span className="relative z-10 mt-4 font-display text-3xl text-christmas-cream">
              For {revealName}
            </span>
            <span className="relative z-10 mt-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-christmas-gold/90">
              <Mail className="h-3.5 w-3.5" />
              Tap to break the seal
            </span>
          </button>
        </section>
      ) : (
        /* Stage 2: Unfolded parchment love letter with typewriter animation */
        <article className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[2rem] border border-amber-200/45 bg-[linear-gradient(170deg,#fff9ef_0%,#f9ecda_55%,#f2dfca_100%)] p-6 text-[#3a1d24] shadow-[0_30px_100px_rgba(0,0,0,0.65),0_0_70px_rgba(255,195,140,0.22)] sm:p-10">
          {/* Subtle decorative inner border */}
          <div
            className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-rose-900/15"
            aria-hidden="true"
          />

          {/* Top mini portrait & date header */}
          <header className="relative flex flex-wrap items-center justify-between gap-4 border-b border-rose-900/15 pb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-rose-800/70">
                {letter.date}
              </p>
              <h1 className="mt-1 font-display text-4xl text-rose-900 sm:text-5xl">
                {letter.to}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {!letterDone && (
                <button
                  type="button"
                  onClick={() => setTypedCount(fullText.length)}
                  className="rounded-full border border-rose-900/20 bg-rose-900/5 px-3 py-1 text-[11px] font-semibold text-rose-900/75 transition hover:bg-rose-900/10"
                >
                  Read all
                </button>
              )}
              <img
                src={revealImage}
                alt={revealName}
                className="h-14 w-14 rounded-full border-2 border-amber-500/60 object-cover object-top shadow-md"
              />
            </div>
          </header>

          {/* Animated typewriter body */}
          <div className="relative mt-6 space-y-4 font-serif text-lg leading-relaxed text-[#3d1e25] sm:text-[1.2rem]">
            {revealedParagraphs.map((para, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {para}
                {!letterDone && idx === revealedParagraphs.length - 1 && (
                  <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-rose-700 align-middle" />
                )}
              </p>
            ))}
          </div>

          {/* Signature appears once letter finishes typing */}
          {letterDone && (
            <div className="relative mt-8 space-y-7">
              <div className="flex flex-col items-end pr-2 text-right">
                <p className="font-serif text-base italic text-rose-900/80">
                  {letter.closing}
                </p>
                <p className="font-display text-4xl text-rose-800 sm:text-5xl">
                  {letter.signature} ♥
                </p>
              </div>

              {/* Final interactive prompt: Describe Nishant in one word -> opens "How I describe you" */}
              <div className="rounded-2xl border border-rose-900/15 bg-white/65 p-4 shadow-inner backdrop-blur-sm sm:p-6">
                <div className="flex items-center gap-2 text-rose-900">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
                  <h2 className="font-serif text-lg font-semibold sm:text-2xl">
                    {letter.wordPrompt}
                  </h2>
                </div>

                <form
                  onSubmit={handleSubmitWord}
                  className="mt-4 flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="text"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    placeholder="Type one word…"
                    maxLength={24}
                    className="flex-1 rounded-full border border-rose-900/25 bg-white px-5 py-2.5 text-sm font-medium text-[#3a1d24] placeholder-rose-900/40 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-300/60"
                  />
                  <button
                    type="submit"
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-700 to-pink-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:scale-105 hover:shadow-lg"
                  >
                    <span>Submit</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>

                {/* Gentle inspiration chips (clicking submits directly to the next page!) */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {letter.wordSuggestions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleSuggestion(item)}
                      className="rounded-full border border-rose-900/20 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-900/80 transition hover:border-rose-500 hover:bg-rose-100"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </article>
      )}
      </div>
    </main>
  )
}
