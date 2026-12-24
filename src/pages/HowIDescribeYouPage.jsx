import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, Heart, Music, Pause, Play, Sparkles, TreePine, Volume2, X } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackButton from '../components/BackButton'
import SnowOverlay from '../components/SnowOverlay'
import RomanticCanvasBg from '../components/RomanticCanvasBg'

const STORAGE_KEY = 'nishant_one_word_answer'
const SONG_SRC = '/media/kanisha-song.mp3'

/**
 * Nishant's Gift — Step 4: "How I describe you"
 * Shown right after Kanisha submits one word describing Nishant.
 * Displays an interactive glowing gift box; clicking it opens a romantic popup
 * revealing the poetic Hindi song lyrics line by line!
 */
export default function HowIDescribeYouPage() {
  const { howIDescribeYou, revealImage, revealName } = SITE_CONFIG.nishantSurprise
  const audioRef = useRef(null)
  const [savedWord] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })

  const [isOpen, setIsOpen] = useState(false)
  const [visibleLines, setVisibleLines] = useState(0)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)

  const playSong = (fromStart = false) => {
    const audio = audioRef.current
    if (!audio) return
    if (fromStart) audio.currentTime = 0
    audio.play().then(() => setIsAudioPlaying(true)).catch(() => setIsAudioPlaying(false))
  }

  const closeLyrics = () => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setIsAudioPlaying(false)
    setIsOpen(false)
  }

  const toggleSong = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) playSong()
    else audio.pause()
  }

  useEffect(() => () => audioRef.current?.pause(), [])

  // Reveal song lyrics softly line-by-line once the gift box opens
  useEffect(() => {
    if (!isOpen) {
      setVisibleLines(0)
      return
    }
    if (visibleLines >= howIDescribeYou.lyrics.length) return
    const delay = howIDescribeYou.lyrics[visibleLines] === '' ? 350 : 620
    const timer = window.setTimeout(() => {
      setVisibleLines((n) => n + 1)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [isOpen, visibleLines, howIDescribeYou.lyrics])

  return (
    <main className="relative h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_20%,#1e2d4d_0%,#15102b_48%,#06030d_100%)] text-white">
      <audio
        ref={audioRef}
        src={SONG_SRC}
        preload="metadata"
        onPlay={() => setIsAudioPlaying(true)}
        onPause={() => setIsAudioPlaying(false)}
        onEnded={() => setIsAudioPlaying(false)}
      />
      <div className="relative flex min-h-full w-full flex-col items-center justify-center px-4 pb-14 pt-20">
        {/* Ambient aurora & rose glow */}
        <div
          className="pointer-events-none fixed left-1/4 top-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-rose-500/18 blur-[120px]"
          aria-hidden="true"
        />

        <SnowOverlay count={16} />
        <RomanticCanvasBg petalCount={22} sparkleCount={46} tint="gold" />
        <BackButton name="Nishant" tag="For You" />

        <section className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
          {savedWord && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-300/35 bg-white/10 px-4 py-1 text-xs font-medium text-pink-100 backdrop-blur-md">
              <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
              <span>
                You described Nishant as{' '}
                <strong className="text-amber-200">&ldquo;{savedWord}&rdquo;</strong>
              </span>
            </div>
          )}

          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/35 bg-cyan-400/10 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100">
            <Sparkles className="h-3 w-3 text-amber-200" />
            <span>{howIDescribeYou.badge}</span>
          </div>

          <h1 className="text-shadow-romantic mt-3 font-display text-5xl leading-tight text-christmas-cream sm:text-6xl">
            {howIDescribeYou.title}
          </h1>

          <p className="mt-2.5 max-w-md font-serif text-base italic text-cyan-100/90 sm:text-lg">
            {howIDescribeYou.subtitle}
          </p>

          {/* Interactive animated Gift Box */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(true)
              playSong(true)
            }}
            className="group relative mt-10 flex flex-col items-center focus:outline-none"
            aria-label="Open gift box to reveal song lyrics"
          >
            {/* Radiant halo underneath box */}
            <div
              className="absolute bottom-4 h-16 w-48 rounded-full bg-amber-300/30 blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-rose-400/45"
              aria-hidden="true"
            />

            <div className="relative animate-floatSlow transition-transform duration-500 group-hover:scale-105">
              {/* Gift Bow */}
              <div className="relative z-20 mx-auto -mb-3 flex items-end justify-center gap-0">
                <span className="h-7 w-9 -rotate-[24deg] rounded-full border-[5px] border-amber-200 bg-amber-300/20 shadow-[0_0_18px_rgba(255,214,110,0.55)]" />
                <span className="z-10 -mx-2 h-5 w-5 rounded-full bg-gradient-to-br from-amber-100 to-amber-400 shadow-lg" />
                <span className="h-7 w-9 rotate-[24deg] rounded-full border-[5px] border-amber-200 bg-amber-300/20 shadow-[0_0_18px_rgba(255,214,110,0.55)]" />
              </div>

              {/* Gift Lid (lifts & tilts playfully on hover!) */}
              <div className="relative z-10 h-9 w-44 rounded-xl border border-amber-200/70 bg-gradient-to-r from-rose-700 via-rose-600 to-pink-700 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:-translate-y-4 group-hover:-rotate-6 sm:h-10 sm:w-52">
                <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 shadow-inner" />
              </div>

              {/* Gift Body */}
              <div className="relative mx-auto -mt-1 flex h-32 w-40 items-center justify-center rounded-b-2xl border border-t-0 border-amber-200/50 bg-gradient-to-br from-rose-800 via-rose-700 to-red-950 shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_40px_rgba(255,100,145,0.3)] sm:h-36 sm:w-48">
                <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200" />
                <div className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-200" />
                <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-amber-100 bg-rose-700 shadow-lg">
                  <Gift className="h-5 w-5 text-amber-200" />
                </span>
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-200/55 bg-white/10 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200 backdrop-blur-md transition group-hover:bg-amber-200/20">
              <Music className="h-3.5 w-3.5" />
              <span>{howIDescribeYou.giftLabel}</span>
            </span>
          </button>
        </section>

        {/* Song Lyrics Popup */}
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
            onClick={closeLyrics}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-amber-200/60 bg-[linear-gradient(155deg,#2d1024_0%,#150a20_55%,#090512_100%)] p-6 text-center shadow-[0_0_95px_rgba(255,105,145,0.48)] sm:p-8"
            >
              <button
                type="button"
                onClick={closeLyrics}
                aria-label="Close popup"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-rose-500/20 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                <Music className="h-3 w-3 animate-pulse" />
                <span>{howIDescribeYou.popupBadge}</span>
              </div>

              <div className="relative mx-auto mt-4 h-20 w-20 overflow-hidden rounded-full border-2 border-amber-200/80 shadow-[0_0_32px_rgba(255,143,171,0.55)]">
                <img
                  src={revealImage}
                  alt={revealName}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <h2 className="mt-3 font-display text-4xl text-christmas-cream sm:text-5xl">
                For {revealName} <span className="text-christmas-rose">♥</span>
              </h2>

              {/* Song lyrics fading in gently line by line */}
              <div className="mt-5 rounded-2xl border border-amber-200/25 bg-white/5 px-4 py-6 backdrop-blur-sm sm:px-6">
                <div className="space-y-2.5 font-serif text-lg italic leading-relaxed text-amber-50 sm:text-xl">
                  {howIDescribeYou.lyrics.map((line, idx) =>
                    line === '' ? (
                      <div key={idx} className="h-3" />
                    ) : (
                      <p
                        key={idx}
                        className="transition-all duration-700"
                        style={{
                          opacity: idx < visibleLines ? 1 : 0,
                          transform: idx < visibleLines ? 'translateY(0)' : 'translateY(10px)',
                        }}
                      >
                        &ldquo;{line}&rdquo;
                      </p>
                    )
                  )}
                </div>
              </div>

              <p className="mt-5 font-serif text-sm italic text-pink-200/90 sm:text-base">
                {howIDescribeYou.popupFooter}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleSong}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/55 bg-amber-200/15 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-200/25"
                >
                  {isAudioPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isAudioPlaying ? 'Pause Song' : 'Play Song'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleLines(0)
                    playSong(true)
                  }}
                  className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5" />
                    Replay Song &amp; Lyrics
                  </span>
                </button>
                <Link
                  to="/memories"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/60 bg-gradient-to-r from-sky-700 to-cyan-600 px-5 py-2 text-xs font-bold text-white shadow-lg transition hover:scale-105"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                  <span>Visit Memories</span>
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/50 bg-rose-700/80 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600"
                >
                  <TreePine className="h-3.5 w-3.5" />
                  <span>Tree</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
