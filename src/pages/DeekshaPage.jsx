import { useEffect, useRef, useState } from 'react'
import { Download, Eye, RotateCcw, SlidersHorizontal, Upload } from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import BackButton from '../components/BackButton'
import SnowOverlay from '../components/SnowOverlay'

const ASCII_CHARS = ' .:-=+*#%@'

// Multilingual "I love you" phrases
const LOVE_WORDS = [
  'I love you',
  'Te amo',
  "Je t'aime",
  'मैं तुमसे प्यार करता हूँ',
  'Ti amo',
  '사랑해',
  '愛してる',
  'Seni seviyorum',
  'Eu te amo',
  'Я тебя люблю',
  'আমি তোমাকে ভালোবাসি',
  'Ich liebe dich',
  'love',
  'you',
  '♥',
]

// Hero words introduced step-by-step before morphing into her eyes
const HERO_STEPS = [
  { text: 'I love you', lang: 'English', start: 0.0, xOff: 0, yOff: -0.06, size: 1.0, color: '#fff2f6' },
  { text: 'Te amo', lang: 'Spanish', start: 1.65, xOff: 0, yOff: 0.14, size: 0.88, color: '#ffd6a5' },
  { text: "Je t'aime", lang: 'French', start: 3.05, xOff: -0.34, yOff: -0.22, size: 0.56, color: '#ffb3c6' },
  { text: 'मैं तुमसे प्यार करता हूँ', lang: 'Hindi', start: 3.45, xOff: 0.30, yOff: -0.20, size: 0.44, color: '#ffe5a3' },
  { text: 'Ti amo', lang: 'Italian', start: 3.8, xOff: -0.35, yOff: 0.25, size: 0.54, color: '#b8f2ff' },
  { text: '사랑해', lang: 'Korean', start: 4.15, xOff: 0.36, yOff: 0.22, size: 0.58, color: '#ffc2d9' },
  { text: '愛してる', lang: 'Japanese', start: 4.45, xOff: -0.18, yOff: 0.34, size: 0.5, color: '#ffe8d6' },
  { text: 'Seni seviyorum', lang: 'Turkish', start: 4.75, xOff: 0.18, yOff: -0.33, size: 0.48, color: '#ffd166' },
  { text: 'Eu te amo', lang: 'Portuguese', start: 5.05, xOff: -0.38, yOff: 0.02, size: 0.46, color: '#a9e9ff' },
  { text: 'Ich liebe dich', lang: 'German', start: 5.3, xOff: 0.38, yOff: 0.02, size: 0.44, color: '#ffd6e0' },
]

const ASSEMBLY_TOTAL = 9.4 // seconds total from "I love you" -> full portrait of her eyes

function easeOutCubic(x) {
  const c = Math.max(0, Math.min(1, x))
  return 1 - Math.pow(1 - c, 3)
}

function easeInOutQuad(x) {
  const c = Math.max(0, Math.min(1, x))
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2
}

/**
 * High-detail word grid generator for Love Letter Portrait.
 * Each word also stores a normalized radial delay (0 at eyes center -> 1 at edges)
 * and a random start scatter offset so words visibly fly in & weave her eyes!
 */
function buildDetailedWordGrid(w, h, detailLevel) {
  const isMobile = w < 520
  const baseFont = detailLevel === 3 ? 5.6 : detailLevel === 2 ? 6.8 : 8.2
  const fontPx = isMobile ? Math.max(4.6, baseFont * 0.82) : baseFont
  const lineH = fontPx * 1.15
  const gap = detailLevel === 3 ? 1.8 : 2.5

  const off = document.createElement('canvas')
  const octx = off.getContext('2d')
  octx.font = `700 ${fontPx}px "Cormorant Garamond", Georgia, serif`

  const longWords = LOVE_WORDS.slice(0, 12)
  const items = []
  const maxDist = Math.hypot(w * 0.55, h * 0.55)

  for (let y = lineH / 2; y < h; y += lineH) {
    let x = -Math.random() * 28
    while (x < w) {
      const pick =
        Math.random() < 0.74
          ? longWords[Math.floor(Math.random() * longWords.length)]
          : LOVE_WORDS[12 + Math.floor(Math.random() * 3)]
      const tw = octx.measureText(pick).width
      const c0 = Math.min(w - 1, Math.max(0, Math.round(x + tw * 0.2)))
      const c1 = Math.min(w - 1, Math.max(0, Math.round(x + tw * 0.5)))
      const c2 = Math.min(w - 1, Math.max(0, Math.round(x + tw * 0.8)))
      const dist = Math.hypot(x + tw * 0.5 - w / 2, y - h * 0.48)
      const normDist = Math.min(1, dist / Math.max(1, maxDist))

      items.push({
        text: pick,
        x,
        y,
        w: tw,
        cy: Math.min(h - 1, Math.max(0, Math.round(y))),
        c0,
        c1,
        c2,
        seed: Math.random() * Math.PI * 2,
        // Stagger reveal from center of her eyes outward
        revealAt: 5.2 + normDist * 2.2 + Math.random() * 0.55,
        sx: (Math.random() - 0.5) * w * 0.42,
        sy: (Math.random() - 0.5) * h * 0.42,
      })
      x += tw + gap
    }
  }
  return { items, fontPx, lineH }
}

/**
 * Deeksha's Gift — ASCII Eyes & Animated Love Letter Portrait
 * In Love Letter Portrait mode, an enchanting intro plays:
 *   "I love you" -> "Te amo" -> more love words in 12 languages -> morphing into her eyes!
 */
export default function DeekshaPage() {
  const eyesImageRef = useRef(null)
  const asciiCanvasRef = useRef(null)
  const letterCanvasRef = useRef(null)
  const sampleCanvasRef = useRef(null)
  const letterSampleCanvasRef = useRef(null)
  const isLoadedRef = useRef(false)
  const mouseRef = useRef({ x: -999, y: -999, active: false })
  const letterWordsRef = useRef([])
  const letterMetaRef = useRef({ w: 0, h: 0, fontPx: 6.8, lineH: 7.8, detail: 2 })
  const customImgRef = useRef(null)
  const introStartRef = useRef(performance.now())
  const skipIntroRef = useRef(false)

  const eyesImageSrc = SITE_CONFIG.eyesImage?.src ?? '/media/kanisha-eyes.jpeg'
  const [mode, setMode] = useState('color') // 'color' | 'mono' | 'love'
  const [cols, setCols] = useState(145)
  const [letterDetail, setLetterDetail] = useState(2) // 1..3
  const [photoGlow, setPhotoGlow] = useState(18)
  const [fullColor, setFullColor] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [usingCustomPhoto, setUsingCustomPhoto] = useState(false)
  const [introDone, setIntroDone] = useState(false)

  // Reset love-words intro whenever entering Love Letter Portrait mode
  const startLoveIntro = () => {
    skipIntroRef.current = false
    introStartRef.current = performance.now()
    setIntroDone(false)
  }

  const handleSelectMode = (nextMode) => {
    setMode(nextMode)
    if (nextMode === 'love') {
      startLoveIntro()
    }
  }

  const handleSkipIntro = () => {
    skipIntroRef.current = true
    setIntroDone(true)
  }

  // Render ASCII Eyes (Color or Mono)
  useEffect(() => {
    if (mode === 'love') return
    const eyesImage = eyesImageRef.current
    const canvas = asciiCanvasRef.current
    if (!eyesImage || !canvas) return

    if (!sampleCanvasRef.current) {
      sampleCanvasRef.current = document.createElement('canvas')
    }
    const sample = sampleCanvasRef.current
    const sCtx = sample.getContext('2d', { willReadFrequently: true })
    const ctx = canvas.getContext('2d')

    let rafId = 0

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const cw = parent.clientWidth
      const ch = parent.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(cw * dpr))
      canvas.height = Math.max(1, Math.floor(ch * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const renderFrame = () => {
      const parent = canvas.parentElement
      const w = parent ? parent.clientWidth : window.innerWidth
      const h = parent ? parent.clientHeight : window.innerHeight
      ctx.fillStyle = '#04050c'
      ctx.fillRect(0, 0, w, h)

      if (eyesImage.complete && eyesImage.naturalWidth > 0 && eyesImage.naturalHeight > 0) {
        if (!isLoadedRef.current) {
          isLoadedRef.current = true
          setIsLoaded(true)
        }

        const vw = eyesImage.naturalWidth
        const vh = eyesImage.naturalHeight
        const charAspect = 0.56
        // Preserve enough samples for eyes, lashes, and facial contours even on phones.
        const targetCols = w < 520 ? Math.min(cols, 115) : cols
        const cellWFit = (w * 0.96) / targetCols
        const cellHFit = cellWFit / charAspect
        let rows = Math.max(12, Math.round((vh / vw) * targetCols * charAspect))
        let renderCols = targetCols

        if (rows * cellHFit > h * 0.9) {
          rows = Math.max(12, Math.floor((h * 0.9) / cellHFit))
          renderCols = Math.max(20, Math.round((rows / charAspect) * (vw / vh)))
        }

        const cellW = Math.min((w * 0.96) / renderCols, ((h * 0.9) / rows) * charAspect)
        const cellH = cellW / charAspect
        const totalW = renderCols * cellW
        const totalH = rows * cellH
        const startX = (w - totalW) / 2
        const startY = (h - totalH) / 2

        sample.width = renderCols
        sample.height = rows
        // Give the character map a little more separation before reading its pixels.
        sCtx.filter = 'contrast(1.24) saturate(1.14) brightness(1.05)'
        sCtx.drawImage(eyesImage, 0, 0, renderCols, rows)
        sCtx.filter = 'none'
        const data = sCtx.getImageData(0, 0, renderCols, rows).data

        const isMono = mode === 'mono'
        const tones = new Float32Array(renderCols * rows)
        const histogram = new Uint32Array(256)
        for (let pixel = 0; pixel < tones.length; pixel++) {
          const i = pixel * 4
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
          tones[pixel] = lum
          histogram[Math.round(lum)]++
        }

        // Ignore extreme pixels when stretching contrast: a single bright highlight or
        // deep shadow should not make the rest of Kanisha's face look flat.
        const percentile = (fraction) => {
          const target = tones.length * fraction
          let count = 0
          for (let tone = 0; tone < histogram.length; tone++) {
            count += histogram[tone]
            if (count >= target) return tone
          }
          return 255
        }
        const lowTone = percentile(0.025)
        const highTone = Math.max(lowTone + 1, percentile(0.975))
        const toneSpan = highTone - lowTone

        const fontSize = Math.max(5.5, Math.ceil(cellH * 1.05))
        ctx.font = `700 ${fontSize}px "JetBrains Mono", "Courier New", monospace`
        ctx.textBaseline = 'top'
        const maxIdx = ASCII_CHARS.length - 1

        // A faint, soft portrait foundation keeps delicate eye details readable while
        // leaving the artwork unmistakably made of ASCII characters.
        ctx.save()
        ctx.globalAlpha = isMono ? 0.075 : 0.11
        ctx.filter = isMono ? 'grayscale(1) contrast(1.2)' : 'contrast(1.12) saturate(1.08)'
        ctx.drawImage(eyesImage, startX, startY, totalW, totalH)
        ctx.restore()

        for (let y = 0; y < rows; y++) {
          const py = startY + y * cellH
          for (let x = 0; x < renderCols; x++) {
            const i = (y * renderCols + x) * 4
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            const pixel = y * renderCols + x
            const lum = tones[pixel]
            const left = tones[y * renderCols + Math.max(0, x - 1)]
            const right = tones[y * renderCols + Math.min(renderCols - 1, x + 1)]
            const above = tones[Math.max(0, y - 1) * renderCols + x]
            const below = tones[Math.min(rows - 1, y + 1) * renderCols + x]
            const localAverage = (left + right + above + below) * 0.25
            const detailedTone = Math.max(0, Math.min(255, lum + (lum - localAverage) * 0.7))
            const normalizedTone = Math.max(0, Math.min(255, ((detailedTone - lowTone) / toneSpan) * 255))
            const idx = Math.min(maxIdx, Math.max(0, Math.floor((normalizedTone / 255) * maxIdx)))
            const ch = ASCII_CHARS[idx]
            if (ch === ' ') continue

            if (!isMono) {
              const lift = 0.78 + (normalizedTone / 255) * 0.36
              const rr = Math.min(255, Math.round(r * lift + 10))
              const gg = Math.min(255, Math.round(g * lift + 8))
              const bb = Math.min(255, Math.round(b * lift + 12))
              ctx.fillStyle = `rgb(${rr},${gg},${bb})`
            } else {
              const shade = Math.min(255, Math.round(105 + (normalizedTone / 255) * 150))
              ctx.fillStyle = `rgb(${shade},${shade},${shade})`
            }
            ctx.fillText(ch, startX + x * cellW, py)
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      ro.disconnect()
    }
  }, [mode, cols])

  // Render Love Letter Portrait + Opening Word Assembly Animation
  useEffect(() => {
    if (mode !== 'love') return
    const eyesImage = eyesImageRef.current
    const canvas = letterCanvasRef.current
    if (!eyesImage || !canvas) return

    if (!letterSampleCanvasRef.current) {
      letterSampleCanvasRef.current = document.createElement('canvas')
    }
    const sample = letterSampleCanvasRef.current
    const sCtx = sample.getContext('2d', { willReadFrequently: true })
    const ctx = canvas.getContext('2d')

    let rafId = 0

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const cw = parent.clientWidth
      const ch = parent.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(cw * dpr))
      canvas.height = Math.max(1, Math.floor(ch * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      letterMetaRef.current = { ...letterMetaRef.current, w: 0, h: 0 }
    }

    resize()
    window.addEventListener('resize', resize)
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const renderFrame = (nowMs) => {
      const parent = canvas.parentElement
      const pw = parent ? parent.clientWidth : window.innerWidth
      const ph = parent ? parent.clientHeight : window.innerHeight
      ctx.fillStyle = '#05030a'
      ctx.fillRect(0, 0, pw, ph)

      const elapsed = skipIntroRef.current
        ? ASSEMBLY_TOTAL + 1
        : (performance.now() - introStartRef.current) / 1000

      if (elapsed >= ASSEMBLY_TOTAL && !introDone) {
        setIntroDone(true)
      }

      const sourceImg = usingCustomPhoto && customImgRef.current ? customImgRef.current : eyesImage
      const sourceW = sourceImg.naturalWidth
      const sourceH = sourceImg.naturalHeight
      const ready = sourceImg.complete && sourceW > 0 && sourceH > 0

      // 1) Draw the portrait made of love words (flies into place during 5.2s -> 9.0s)
      if (ready && elapsed > 4.6) {
        if (!isLoadedRef.current) {
          isLoadedRef.current = true
          setIsLoaded(true)
        }

        const scale = Math.min((pw * 0.94) / sourceW, (ph * 0.9) / sourceH)
        const dw = Math.max(120, Math.round(sourceW * scale))
        const dh = Math.max(100, Math.round(sourceH * scale))
        const ox = Math.round((pw - dw) / 2)
        const oy = Math.round((ph - dh) / 2)

        if (
          letterMetaRef.current.w !== dw ||
          letterMetaRef.current.h !== dh ||
          letterMetaRef.current.detail !== letterDetail
        ) {
          const built = buildDetailedWordGrid(dw, dh, letterDetail)
          letterWordsRef.current = built.items
          letterMetaRef.current = {
            w: dw,
            h: dh,
            fontPx: built.fontPx,
            lineH: built.lineH,
            detail: letterDetail,
          }
        }

        sample.width = dw
        sample.height = dh
        sCtx.filter = 'contrast(1.18) brightness(1.06) saturate(1.12)'
        sCtx.drawImage(sourceImg, 0, 0, dw, dh)
        sCtx.filter = 'none'
        const pixels = sCtx.getImageData(0, 0, dw, dh).data

        // Fade subtle clarity underlayer in ONLY after words form her eyes (7.2s -> 9.2s)
        const underlayerFade = Math.max(0, Math.min(1, (elapsed - 7.1) / 2.0))
        if (photoGlow > 0 && underlayerFade > 0) {
          ctx.save()
          ctx.globalAlpha = (photoGlow / 100) * underlayerFade
          ctx.drawImage(sample, ox, oy, dw, dh)
          ctx.restore()
        }

        const mouse = mouseRef.current
        const autoX = dw * (0.5 + 0.25 * Math.sin(nowMs * 0.0005))
        const autoY = dh * (0.48 + 0.12 * Math.cos(nowMs * 0.00075))
        const brushX = mouse.active ? mouse.x - ox : autoX
        const brushY = mouse.active ? mouse.y - oy : autoY
        const hoverR = pw < 520 ? 92 : 135
        const invR2 = 1 / (hoverR * hoverR)

        const { fontPx } = letterMetaRef.current
        const words = letterWordsRef.current
        ctx.font = `700 ${fontPx}px "Cormorant Garamond", Georgia, serif`
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'left'

        for (let k = 0; k < words.length; k++) {
          const wd = words[k]
          // Compute assembly progress per word (0 before arrival, 1 locked into her eyes)
          const rawP = (elapsed - wd.revealAt) / 1.15
          if (rawP <= 0) continue
          const prog = rawP >= 1 ? 1 : easeOutCubic(rawP)

          const i0 = (wd.cy * dw + wd.c0) * 4
          const i1 = (wd.cy * dw + wd.c1) * 4
          const i2 = (wd.cy * dw + wd.c2) * 4
          const r = pixels[i0] * 0.22 + pixels[i1] * 0.56 + pixels[i2] * 0.22
          const g = pixels[i0 + 1] * 0.22 + pixels[i1 + 1] * 0.56 + pixels[i2 + 1] * 0.22
          const b = pixels[i0 + 2] * 0.22 + pixels[i1 + 2] * 0.56 + pixels[i2 + 2] * 0.22
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255

          const dx = wd.x + wd.w / 2 - brushX
          const dy = wd.y - brushY
          const near = Math.exp(-(dx * dx + dy * dy) * invR2)
          const colorMix = fullColor ? 1 : near

          const curved = Math.min(1, Math.max(0, Math.pow(lum, 1.08) * 1.12))
          const grey = Math.round(255 * curved)
          const rr = Math.min(255, Math.round(grey + (r * 1.16 - grey) * colorMix))
          const gg = Math.min(255, Math.round(grey + (g * 1.08 - grey) * colorMix))
          const bb = Math.min(255, Math.round(grey + (b * 1.1 - grey) * colorMix))
          const lift = prog >= 1 ? near * 4.5 * Math.sin(nowMs / 360 + wd.seed) : 0

          // While assembling, glide from scattered coordinates with a warm rose-gold glint
          const invP = 1 - prog
          const drawX = ox + wd.x + wd.sx * invP
          const drawY = oy + wd.y + wd.sy * invP - lift
          if (prog < 1) {
            ctx.fillStyle = `rgba(${Math.min(255, rr + 60)},${Math.min(255, gg + 30)},${Math.min(255, bb + 40)},${Math.min(1, prog * 1.2)})`
          } else {
            ctx.fillStyle = `rgb(${rr},${gg},${bb})`
          }
          ctx.fillText(wd.text, drawX, drawY)
        }

        // Soft vignette border around the portrait
        const vig = ctx.createRadialGradient(
          pw / 2,
          ph / 2,
          Math.min(dw, dh) * 0.34,
          pw / 2,
          ph / 2,
          Math.max(dw, dh) * 0.68
        )
        vig.addColorStop(0, 'rgba(5,3,10,0)')
        vig.addColorStop(1, 'rgba(5,3,10,0.68)')
        ctx.fillStyle = vig
        ctx.fillRect(0, 0, pw, ph)
      }

      // 2) Draw the storytelling Hero Words overlay (0.0s -> 6.8s)
      if (elapsed < 7.0) {
        const baseScale = Math.min(pw, ph)
        const globalFade = elapsed > 5.4 ? 1 - easeInOutQuad((elapsed - 5.4) / 1.4) : 1

        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        // Subtle warm rose nebula glow behind hero words
        const rad = ctx.createRadialGradient(
          pw / 2,
          ph / 2,
          0,
          pw / 2,
          ph / 2,
          baseScale * 0.45
        )
        rad.addColorStop(0, `rgba(255, 110, 150, ${0.18 * globalFade})`)
        rad.addColorStop(1, 'rgba(5, 3, 10, 0)')
        ctx.fillStyle = rad
        ctx.fillRect(0, 0, pw, ph)

        for (const item of HERO_STEPS) {
          const localT = elapsed - item.start
          if (localT <= 0) continue
          const appear = easeOutCubic(localT / 0.75)
          const alpha = appear * globalFade
          if (alpha <= 0.01) continue

          // Gently drift toward the center as words converge into her eyes
          const pull = elapsed > 4.6 ? easeInOutQuad((elapsed - 4.6) / 2.0) * 0.35 : 0
          const x = pw / 2 + item.xOff * pw * (1 - pull)
          const y = ph / 2 + item.yOff * ph * (1 - pull) - (1 - appear) * 14
          const fs = Math.max(16, Math.round(Math.min(pw * 0.11, 74) * item.size * (0.9 + appear * 0.1)))

          ctx.globalAlpha = alpha
          ctx.font = `600 italic ${fs}px "Cormorant Garamond", Georgia, serif`
          ctx.shadowColor = item.color
          ctx.shadowBlur = 24
          ctx.fillStyle = item.color
          ctx.fillText(item.text, x, y)
        }

        // Subtitle storytelling caption
        const captionText =
          elapsed < 1.65
            ? 'It begins with one truth…'
            : elapsed < 3.05
            ? 'Said in another tongue…'
            : elapsed < 5.0
            ? 'Multiplied into every language of love…'
            : 'Weaving together into your eyes ♥'

        ctx.shadowBlur = 12
        ctx.shadowColor = 'rgba(0,0,0,0.9)'
        ctx.globalAlpha = 0.85 * globalFade
        ctx.font = `500 ${pw < 520 ? 12 : 14}px "Manrope", system-ui, sans-serif`
        ctx.fillStyle = '#ffe5ec'
        ctx.fillText(captionText, pw / 2, ph * 0.84)
        ctx.restore()
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      ro.disconnect()
    }
  }, [mode, usingCustomPhoto, letterDetail, photoGlow, fullColor, introDone])

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      customImgRef.current = img
      setUsingCustomPhoto(true)
      setIsLoaded(true)
      letterMetaRef.current = { ...letterMetaRef.current, w: 0, h: 0 }
      setMode('love')
      startLoveIntro()
    }
    img.src = URL.createObjectURL(file)
  }

  const handleSaveLetter = () => {
    const canvas = mode === 'love' ? letterCanvasRef.current : asciiCanvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.download = mode === 'love' ? 'deeksha-love-letter-portrait.png' : 'deeksha-ascii-eyes.png'
    a.href = canvas.toDataURL('image/png')
    a.click()
  }

  const updatePointer = (clientX, clientY) => {
    const canvas = letterCanvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    mouseRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
    }
  }

  const handlePointerLeave = () => {
    mouseRef.current = { x: -999, y: -999, active: false }
  }

  return (
    <main className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#04050c] text-white">
      <SnowOverlay count={14} />

      <img
        ref={eyesImageRef}
        src={eyesImageSrc}
        alt="Kanisha's eyes"
        onLoad={() => {
          isLoadedRef.current = true
          setIsLoaded(true)
        }}
        onError={() => setIsLoaded(true)}
        className="pointer-events-none fixed h-px w-px opacity-0"
      />

      {/* Main full-screen canvas stage */}
      <div className="relative z-0 flex h-full w-full flex-1 px-2 pb-32 pt-16 sm:px-5 sm:pb-32 sm:pt-20">
        {mode !== 'love' ? (
          <section className="relative h-full w-full overflow-hidden rounded-2xl border border-rose-300/20 bg-[#04050c] shadow-[0_0_55px_rgba(255,110,145,0.14)] sm:rounded-3xl">
            <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-christmas-gold backdrop-blur-md">
              ASCII Eyes · {mode === 'mono' ? 'Mono' : 'Color'}
            </span>
            <canvas ref={asciiCanvasRef} className="block h-full w-full" />
          </section>
        ) : (
          <section
            onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
            onTouchMove={(e) => {
              const touch = e.touches[0]
              if (touch) updatePointer(touch.clientX, touch.clientY)
            }}
            onPointerLeave={handlePointerLeave}
            onTouchEnd={handlePointerLeave}
            className="relative h-full w-full cursor-crosshair touch-none overflow-hidden rounded-2xl border border-pink-300/30 bg-[#05030a] shadow-[0_0_60px_rgba(255,150,180,0.2)] sm:rounded-3xl"
          >
            <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-pink-300/30 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-pink-200 backdrop-blur-md">
                Love Letter Portrait · 12 Languages
              </span>

              <div className="pointer-events-auto flex items-center gap-1.5">
                {!introDone && (
                  <button
                    type="button"
                    onClick={handleSkipIntro}
                    className="rounded-full border border-white/25 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white/85 backdrop-blur-md hover:bg-white/15"
                  >
                    Skip intro
                  </button>
                )}
                {usingCustomPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsingCustomPhoto(false)
                      letterMetaRef.current = { ...letterMetaRef.current, w: 0, h: 0 }
                      startLoveIntro()
                    }}
                    className="rounded-full border border-white/25 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-christmas-gold backdrop-blur-md hover:bg-white/15"
                  >
                    Use Kanisha Eyes
                  </button>
                )}
              </div>
            </div>

            {introDone && (
              <span className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3 py-0.5 text-[10px] text-white/70 backdrop-blur-sm">
                {fullColor
                  ? 'Full-color portrait · touch/move to float words'
                  : 'Touch or move over her eyes to bloom color'}
              </span>
            )}
            <canvas ref={letterCanvasRef} className="block h-full w-full" />
          </section>
        )}
      </div>

      {!isLoaded && mode !== 'love' && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#04050c]/85 backdrop-blur-sm">
          <Eye className="h-8 w-8 animate-pulse text-christmas-rose" />
          <p className="font-serif text-lg italic text-christmas-cream/85">
            Opening Deeksha&apos;s eyes…
          </p>
        </div>
      )}

      <BackButton
        name="Deeksha"
        tag={mode === 'love' ? 'Love Letter Portrait' : 'ASCII Eyes'}
        rightSlot={
          <div className="flex items-center gap-1.5 sm:gap-2">
            {mode === 'love' && (
              <button
                type="button"
                onClick={startLoveIntro}
                className="festive-glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-white transition hover:scale-105"
                title="Replay love words forming her eyes"
              >
                <RotateCcw className="h-3.5 w-3.5 text-christmas-gold" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}

            <label className="festive-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold text-white transition hover:scale-105 sm:px-3">
              <Upload className="h-3.5 w-3.5 text-christmas-gold" />
              <span className="hidden sm:inline">Photo</span>
              <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            </label>

            <button
              type="button"
              onClick={handleSaveLetter}
              className="festive-glass inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:scale-105 sm:h-9 sm:w-9"
              title="Save PNG"
              aria-label="Save PNG"
            >
              <Download className="h-3.5 w-3.5 text-christmas-gold" />
            </button>

          </div>
        }
      />

      {/* Responsive bottom control bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-1.5 p-2.5 pb-4 sm:gap-2 sm:p-3 sm:pb-5">
        <p className="font-display text-xl text-christmas-blush drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] sm:text-3xl">
          Every star hides inside your eyes
        </p>

        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/65 px-3 py-2 backdrop-blur-xl sm:gap-3 sm:px-4">
          <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
            {[
              { id: 'color', label: 'Color ASCII' },
              { id: 'mono', label: 'Mono ASCII' },
              { id: 'love', label: 'Love Letter' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectMode(opt.id)}
                className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs ${
                  mode === opt.id
                    ? 'bg-christmas-rose text-white shadow'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {mode !== 'love' ? (
            <label className="flex items-center gap-2 text-[11px] text-white/75">
              <SlidersHorizontal className="h-3.5 w-3.5 text-christmas-gold" />
              <span>Detail</span>
              <input
                type="range"
                min={90}
                max={210}
                step={5}
                value={cols}
                onChange={(e) => setCols(Number(e.target.value))}
                className="h-1 w-16 accent-christmas-rose sm:w-20"
              />
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-center gap-0.5 rounded-full bg-white/10 p-0.5 text-[10px] sm:text-[11px]">
                {[
                  { val: 1, label: 'Soft' },
                  { val: 2, label: 'Fine' },
                  { val: 3, label: 'Ultra' },
                ].map((d) => (
                  <button
                    key={d.val}
                    type="button"
                    onClick={() => setLetterDetail(d.val)}
                    className={`rounded-full px-2 py-1 font-semibold transition sm:px-2.5 ${
                      letterDetail === d.val
                        ? 'bg-christmas-gold text-[#140e06]'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-1.5 text-[10px] text-white/75 sm:text-[11px]">
                <span>Clarity</span>
                <input
                  type="range"
                  min={0}
                  max={42}
                  step={2}
                  value={photoGlow}
                  onChange={(e) => setPhotoGlow(Number(e.target.value))}
                  className="h-1 w-14 accent-christmas-gold sm:w-16"
                />
              </label>

              <button
                type="button"
                onClick={() => setFullColor((c) => !c)}
                className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold transition sm:text-[11px] ${
                  fullColor
                    ? 'border-christmas-gold bg-christmas-gold/20 text-christmas-gold'
                    : 'border-white/20 bg-white/5 text-white/75 hover:text-white'
                }`}
              >
                {fullColor ? 'Full Color' : 'Hover Color'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
