import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackgroundVideo from '../components/BackgroundVideo'
import ChristmasTreeScene from '../components/ChristmasTreeScene'
import ErrorBoundary from '../components/ErrorBoundary'

/**
 * Front Page:
 * - Santa sleigh + moon looping video running in the background
 * - Decorated 3D Christmas Tree of Sentences floating transparently in front
 * - 4 clickable 3D gift boxes directly under the tree (Deeksha, Jaggu, Nishant, Sumit)
 * - No bottom named dock — just clean zoom & replay controls
 */
export default function HomePage() {
  const navigate = useNavigate()
  const sceneApiRef = useRef(null)
  const [replaySignal, setReplaySignal] = useState(0)
  const [hoveredId, setHoveredId] = useState(null)
  const [bgPaused, setBgPaused] = useState(false)

  const handleSelectGift = (route) => {
    navigate(route)
  }

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#040712] text-white">
      {/* Layer 1: Looping Santa sleigh + moon background video */}
      <BackgroundVideo src={SITE_CONFIG.backgroundVideo} paused={bgPaused} />

      {/* Layer 2: Decorated transparent 3D Christmas Tree of Sentences + 4 clickable gift boxes */}
      <ErrorBoundary>
        <ChristmasTreeScene
          ref={sceneApiRef}
          config={SITE_CONFIG.tree}
          gifts={SITE_CONFIG.gifts}
          replaySignal={replaySignal}
          hoveredId={hoveredId}
          onHover={setHoveredId}
          onSelectGift={handleSelectGift}
        />
      </ErrorBoundary>

      {/* Layer 3: Romantic Header & Minimal Controls */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-6">
        <div className="max-w-md">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/40 bg-[#050e20]/45 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-cyan-100 backdrop-blur-md sm:px-3 sm:py-1 sm:text-[10px]">
            <Heart className="h-2.5 w-2.5 fill-amber-300 text-amber-300 sm:h-3 sm:w-3" />
            <span>{SITE_CONFIG.dateBadge}</span>
          </div>
          <h1 className="text-shadow-romantic mt-1.5 font-display text-3xl leading-none text-christmas-cream sm:mt-2 sm:text-5xl md:text-6xl">
            {SITE_CONFIG.title}
          </h1>
          <p className="mt-1 text-[11px] font-medium tracking-wide text-cyan-100/85 sm:mt-1.5 sm:text-sm">
            {SITE_CONFIG.subtitle}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => sceneApiRef.current?.zoomIn()}
            className="festive-glass inline-flex h-9 w-9 items-center justify-center rounded-full text-christmas-cream transition hover:scale-105"
            aria-label="Zoom in to read the words"
            title="Zoom in to read the words"
          >
            <ZoomIn className="h-4 w-4 text-christmas-gold" />
          </button>

          <button
            type="button"
            onClick={() => sceneApiRef.current?.zoomOut()}
            className="festive-glass inline-flex h-9 w-9 items-center justify-center rounded-full text-christmas-cream transition hover:scale-105"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4 text-christmas-gold" />
          </button>

          <button
            type="button"
            onClick={() => sceneApiRef.current?.resetView()}
            className="festive-glass inline-flex h-9 w-9 items-center justify-center rounded-full text-christmas-cream transition hover:scale-105"
            aria-label="Reset camera view"
            title="Reset camera view"
          >
            <Maximize2 className="h-3.5 w-3.5 text-christmas-gold" />
          </button>

          <button
            type="button"
            onClick={() => setReplaySignal((n) => n + 1)}
            className="festive-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-christmas-cream transition hover:scale-105 sm:px-4"
            title="Rewrite the Christmas tree sentences"
          >
            <RotateCcw className="h-3.5 w-3.5 text-christmas-gold" />
            <span className="hidden sm:inline">Write it again</span>
          </button>

          <button
            type="button"
            onClick={() => setBgPaused((p) => !p)}
            className="festive-glass inline-flex h-9 w-9 items-center justify-center rounded-full text-christmas-cream transition hover:scale-105"
            aria-label={bgPaused ? 'Play background video' : 'Pause background video'}
            title={bgPaused ? 'Play background video' : 'Pause background video'}
          >
            {bgPaused ? (
              <Play className="h-3.5 w-3.5 text-christmas-gold" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-christmas-gold" />
            )}
          </button>
        </div>
      </header>

      {/* Layer 4: Minimal floating hint only (no bottom named boxes) */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4 pt-2 sm:p-4 sm:pb-5">
        <p className="max-w-md rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-center text-[10px] font-medium tracking-wide text-christmas-cream/85 backdrop-blur-md sm:px-4 sm:text-[11px]">
          {SITE_CONFIG.footerNote}
        </p>
      </footer>
    </main>
  )
}
