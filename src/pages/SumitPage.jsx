import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Heart, Moon, Sparkles } from 'lucide-react'
import World from '../experiences/her-garden/World'
import Overlay from '../experiences/her-garden/ui/Overlay'
import { MOON, tod } from '../experiences/her-garden/night/tod'
import { FOG } from '../experiences/her-garden/world/Landscape'
import { useValley } from '../experiences/her-garden/store'
import BackButton from '../components/BackButton'
import ErrorBoundary from '../components/ErrorBoundary'

/**
 * Memories Gift Box (/memories)
 * Opens the enchanted flower garden permanently bathed in a moonlit night theme,
 * with a shining full moon, glowing night flowers, fireflies, and Kanisha & Nishant
 * swinging together on a fairy-lit wooden swing amidst the blossoms.
 */
export default function SumitPage() {
  const [quality, setQuality] = useState('medium')
  const isReel = new URLSearchParams(window.location.search).has('reel')

  useEffect(() => {
    // Position the shining full moon gracefully directly ahead above the swing & flowers
    MOON.set(-0.08, 0.24, -0.96).normalize()
    FOG.color.set('#0e1730')
    tod.uDusk.value = 0
    tod.uNight.value = 1
    tod.uBloomT.value = 10
    useValley.setState({ started: false, scrolled: 0, focus: null, sound: false })
    return () => {
      tod.uDusk.value = 0
      tod.uNight.value = 0
      tod.uBloomT.value = 0
      FOG.color.set('#e9c59a')
      useValley.setState({ started: false, scrolled: 0, focus: null, sound: false })
    }
  }, [])

  return (
    <main className="her-garden-scope relative h-[100dvh] w-full overflow-hidden bg-[#060b1c]">
      <BackButton
        name="Memories"
        tag={isReel ? 'Night Reel' : 'Moonlit Garden'}
        rightSlot={
          <div className="flex items-center gap-2">
            {!isReel ? (
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/memories?reel'
                }}
                className="festive-glass inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3.5 py-2 text-xs font-semibold text-white transition hover:scale-105"
              >
                <Sparkles className="h-3.5 w-3.5 text-christmas-gold" />
                <span>Night Reel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/memories'
                }}
                className="festive-glass inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3.5 py-2 text-xs font-semibold text-white transition hover:scale-105"
              >
                <Moon className="h-3.5 w-3.5 text-christmas-gold" />
                <span>Moonlit Swing</span>
              </button>
            )}

            <select
              aria-label="Graphics quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="festive-glass cursor-pointer rounded-full bg-black/45 px-2.5 py-1.5 text-[11px] font-semibold text-white outline-none sm:px-3 sm:py-2 sm:text-xs"
            >
              <option value="low" className="bg-slate-900">Low</option>
              <option value="medium" className="bg-slate-900">Medium</option>
              <option value="high" className="bg-slate-900">High</option>
            </select>
          </div>
        }
      />

      <ErrorBoundary>
        <div className="fixed inset-0">
          <Canvas
            frameloop={isReel ? 'never' : 'always'}
            shadows
            dpr={[1, quality === 'low' ? 1.25 : 1.75]}
            gl={{
              preserveDrawingBuffer: isReel,
              antialias: false,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
            }}
            camera={{ fov: 54, near: 0.05, far: 2000, position: [0, 3.2, 42] }}
          >
            <Suspense fallback={null}>
              <World quality={quality} nightOnly={!isReel} />
            </Suspense>
          </Canvas>
        </div>
      </ErrorBoundary>

      {/* Romantic moonlit caption at bottom */}
      {!isReel ? (
        <>
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 sm:bottom-4 sm:px-4">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-200/30 bg-[#070d20]/65 px-3.5 py-1.5 text-center text-[11px] font-medium text-cyan-100 backdrop-blur-md sm:px-4 sm:text-xs">
              <Heart className="h-3.5 w-3.5 shrink-0 fill-pink-400 text-pink-400" />
              <span className="truncate font-serif text-xs italic sm:text-sm">
                Kanisha &amp; Nishant · under the shining moon
              </span>
              <span className="hidden text-white/50 md:inline">
                · Scroll to wander · Drag to look
              </span>
            </div>
          </div>
          <div className="pointer-events-none fixed inset-0 z-10">
            <Overlay />
          </div>
        </>
      ) : (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center p-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-christmas-gold" />
            <span>Golden hour → sunset → moonlit night · fireflies write &ldquo;for you&rdquo;</span>
          </div>
        </div>
      )}
    </main>
  )
}
