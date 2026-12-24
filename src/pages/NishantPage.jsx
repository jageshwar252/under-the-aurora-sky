import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react'
import languages from '../experiences/love-words-flower/utils/languageData.json'
import { loadFonts } from '../experiences/love-words-flower/utils/fonts'
import { buildAtlas } from '../experiences/love-words-flower/utils/textAtlas'
import { buildFlower } from '../experiences/love-words-flower/utils/petalCoordinates'
import Experience from '../experiences/love-words-flower/components/Experience'
import BackButton from '../components/BackButton'
import ErrorBoundary from '../components/ErrorBoundary'

/**
 * Nishant's Gift — Step 1: Love Words Flower
 * When the 3D rose fully blooms, a glowing "Next" button appears leading
 * to the "Who is the most beautiful actress in the world?" page.
 */
export default function NishantPage() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [bloomDone, setBloomDone] = useState(false)

  useEffect(() => {
    let active = true
    // Allow previewing the finished state immediately via ?ready=1
    const params = new URLSearchParams(window.location.search)
    if (params.has('ready')) setBloomDone(true)

    loadFonts().then((stacks) => {
      if (!active) return
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      if (active) setData({ atlas, flower })
    })
    const onKey = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        setBloomDone(false)
        setPlayId((n) => n + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      active = false
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const handleBloomComplete = useCallback(() => {
    setBloomDone(true)
  }, [])

  const handleReplay = () => {
    setBloomDone(false)
    setPlayId((n) => n + 1)
  }

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#050205] text-white">
      <BackButton
        name="Nishant"
        tag="Love Words Flower"
        rightSlot={
          <button
            type="button"
            onClick={handleReplay}
            className="festive-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white transition hover:scale-105"
          >
            <RotateCcw className="h-3.5 w-3.5 text-christmas-gold" />
            <span>Bloom again</span>
          </button>
        }
      />

      {!data && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#050205]">
          <Sparkles className="h-8 w-8 animate-pulse text-christmas-rose" />
          <p className="font-serif text-xl italic text-christmas-blush">
            Gathering &ldquo;I love you&rdquo; in 117 languages…
          </p>
        </div>
      )}

      <ErrorBoundary>
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
        >
          {data && (
            <Experience
              key={playId}
              atlas={data.atlas}
              flower={data.flower}
              playId={playId}
              onBloomComplete={handleBloomComplete}
            />
          )}
        </Canvas>
      </ErrorBoundary>

      {/* Bottom area: hint while blooming -> glowing Next button once fully bloomed */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 p-4 pb-6">
        {bloomDone ? (
          <button
            type="button"
            onClick={() => navigate('/nishant/beauty')}
            className="pointer-events-auto group inline-flex animate-pulseGlow items-center gap-2.5 rounded-full border border-christmas-gold/80 bg-gradient-to-r from-rose-600/90 via-pink-500/90 to-amber-400/90 px-7 py-3 text-sm font-bold tracking-wide text-white shadow-[0_0_35px_rgba(255,100,140,0.65)] backdrop-blur-md transition duration-300 hover:scale-105 sm:text-base"
          >
            <Heart className="h-4 w-4 fill-white text-white" />
            <span>Next</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        ) : null}

        <p className="rounded-full border border-white/10 bg-black/35 px-3.5 py-1 text-[11px] text-white/65 backdrop-blur-md">
          {bloomDone
            ? 'The rose has bloomed — tap Next for your next surprise ♥'
            : '117 languages blooming into a rose · Press R to replay'}
        </p>
      </div>
    </main>
  )
}
