import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

/**
 * Decorated 3D Christmas Tree of Sentences on a TRANSPARENT WebGL canvas
 * with spiraling golden garland, glossy metallic baubles, hanging icicle charms,
 * sparkling starburst fairy lights, an 8-point golden star, close-up zoom to
 * read every word clearly, and 4 clickable gift boxes under the tree.
 */
const ChristmasTreeScene = forwardRef(function ChristmasTreeScene(
  { config, gifts, replaySignal, hoveredId, onHover, onSelectGift },
  ref
) {
  const containerRef = useRef(null)
  const labelRefs = useRef({})
  const t0Ref = useRef(performance.now())
  const hoveredIdRef = useRef(hoveredId)
  const onHoverRef = useRef(onHover)
  const onSelectRef = useRef(onSelectGift)
  const controlsApiRef = useRef(null)

  useImperativeHandle(ref, () => ({
    zoomIn: () => controlsApiRef.current?.zoomBy(0.68),
    zoomOut: () => controlsApiRef.current?.zoomBy(1.38),
    resetView: () => controlsApiRef.current?.resetView(),
  }))

  useEffect(() => {
    hoveredIdRef.current = hoveredId
  }, [hoveredId])

  useEffect(() => {
    onHoverRef.current = onHover
  }, [onHover])

  useEffect(() => {
    onSelectRef.current = onSelectGift
  }, [onSelectGift])

  useEffect(() => {
    t0Ref.current = performance.now()
  }, [replaySignal])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const {
      words: WORDS,
      height: TREE_HEIGHT,
      radius: TREE_RADIUS,
      levels: LEVELS,
      buildTime: BUILD_TIME,
      colours: COLOURS,
      bulbCount: NB,
      ornamentCount: NO = 95,
      snowCount: NS,
      autoRotateSpeed,
    } = config
    const LIGHTS_ON = BUILD_TIME * 0.65
    const TREE_Y = 0.25

    // ---------------------------------------------------------------- renderer & transparent scene
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const getResponsiveCamPos = (w, h) => {
      const aspect = w / Math.max(1, h)
      // Pull back gracefully on portrait phones so tree + all 4 gift boxes stay visible
      if (aspect < 0.65) return new THREE.Vector3(0, 2.8, 17.5)
      if (aspect < 0.9) return new THREE.Vector3(0, 2.65, 14.5)
      return new THREE.Vector3(0, 2.55, 10.6)
    }
    const DEFAULT_CAM_POS = getResponsiveCamPos(
      container.clientWidth,
      container.clientHeight
    )
    const DEFAULT_TARGET = new THREE.Vector3(0, 2.05, 0)

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.04,
      200
    )
    camera.position.copy(DEFAULT_CAM_POS)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(DEFAULT_TARGET)
    controls.autoRotate = true
    controls.autoRotateSpeed = autoRotateSpeed
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = true
    controls.panSpeed = 0.7
    controls.zoomSpeed = 1.05
    // Allow zooming right up to individual branches so every letter is crystal clear!
    controls.minDistance = 0.85
    controls.maxDistance = 20
    controls.minPolarAngle = Math.PI * 0.14
    controls.maxPolarAngle = Math.PI * 0.62
    controls.update()

    // Smooth camera lerp target for Zoom In / Out / Reset buttons
    let camAnim = null
    controlsApiRef.current = {
      zoomBy: (factor) => {
        const offset = camera.position.clone().sub(controls.target)
        const nextDist = THREE.MathUtils.clamp(
          offset.length() * factor,
          controls.minDistance,
          controls.maxDistance
        )
        offset.setLength(nextDist)
        // When zooming in close, aim gently at mid-lower lush branches so words fill the screen
        const targetGoal =
          factor < 1 && nextDist < 5.5
            ? controls.target.clone().lerp(new THREE.Vector3(0, 2.15, 0), 0.35)
            : controls.target.clone()
        camAnim = {
          pos: targetGoal.clone().add(offset),
          target: targetGoal,
          t: 0,
        }
      },
      resetView: () => {
        const homePos = getResponsiveCamPos(
          container.clientWidth,
          container.clientHeight
        )
        camAnim = {
          pos: homePos,
          target: DEFAULT_TARGET.clone(),
          t: 0,
        }
      },
    }

    const cancelAnim = () => {
      camAnim = null
    }
    renderer.domElement.addEventListener('pointerdown', cancelAnim)
    renderer.domElement.addEventListener('wheel', cancelAnim, { passive: true })

    // Track disposables
    const disposables = []
    const track = (item) => {
      disposables.push(item)
      return item
    }

    // ---------------------------------------------------------------- high-res phrase atlas (razor-sharp when zoomed!)
    const CW = 1408
    const CH = 128
    const COLS = 4
    const ROWS = Math.ceil(WORDS.length / COLS)
    const atlas = document.createElement('canvas')
    atlas.width = CW * COLS
    atlas.height = CH * ROWS
    const ax = atlas.getContext('2d')
    ax.clearRect(0, 0, atlas.width, atlas.height)
    ax.fillStyle = '#ffffff'
    ax.font = '700 84px "Cormorant Garamond", Georgia, serif'
    ax.textBaseline = 'alphabetic'
    const cells = WORDS.map((w, i) => {
      const x0 = (i % COLS) * CW
      const y0 = Math.floor(i / COLS) * CH
      const wd = Math.min(CW - 24, ax.measureText(w).width)
      ax.fillText(w, x0 + 12, y0 + 92)
      return {
        u: x0 / atlas.width,
        v: 1 - (y0 + CH) / atlas.height,
        du: (wd + 24) / atlas.width,
        dv: CH / atlas.height,
        aspect: (wd + 24) / CH,
      }
    })
    const atlasTex = track(new THREE.CanvasTexture(atlas))
    atlasTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy())
    atlasTex.minFilter = THREE.LinearMipmapLinearFilter
    atlasTex.magFilter = THREE.LinearFilter

    // ---------------------------------------------------------------- curve helper
    function makeCurve(fn, n = 26) {
      const P = []
      const L = [0]
      for (let i = 0; i <= n; i++) P.push(fn(i / n))
      for (let i = 1; i <= n; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]))
      const len = L[n]
      const at = (s) => {
        const clamped = Math.max(0, Math.min(len, s))
        let i = 1
        while (i < n && L[i] < clamped) i++
        const u = (clamped - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])
        return [
          P[i - 1].clone().lerp(P[i], u),
          P[i].clone().sub(P[i - 1]).normalize(),
        ]
      }
      return { len, at }
    }

    // ---------------------------------------------------------------- write sentences along branches
    const G = { pos: [], uv: [], time: [], shade: [], idx: [] }
    const UP = new THREE.Vector3(0, 1, 0)

    function writeAlong(cv, size, start, duration, shade) {
      let s = Math.random() * size * 0.6
      let k = Math.floor(Math.random() * WORDS.length)
      while (s < cv.len - size) {
        const c = cells[k++ % WORDS.length]
        const w = Math.min(size * c.aspect, cv.len - s)
        const seg = Math.max(2, Math.ceil(w / size))
        const base = G.pos.length / 3
        for (let j = 0; j <= seg; j++) {
          const a = s + (w * j) / seg
          const [p, t] = cv.at(a)
          const side = UP.clone().sub(t.clone().multiplyScalar(t.dot(UP)))
          if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
          side.normalize()
          for (const e of [-0.5, 0.5]) {
            const q = p.clone().addScaledVector(side, e * size)
            G.pos.push(q.x, q.y, q.z)
            G.uv.push(
              c.u + (j / seg) * (w / (size * c.aspect)) * c.du,
              c.v + (e + 0.5) * c.dv
            )
            G.time.push(start + (duration * a) / cv.len)
            G.shade.push(shade)
          }
        }
        for (let j = 0; j < seg; j++) {
          const a = base + j * 2
          G.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
        }
        s += w + size * 0.3
      }
    }

    const branchCurves = []
    const outerPoints = []

    writeAlong(
      makeCurve((s) => new THREE.Vector3(0, s * (TREE_HEIGHT + 0.14), 0)),
      0.068,
      0,
      1.1,
      0.5
    )

    for (let k = 0; k < LEVELS; k++) {
      const u = k / (LEVELS - 1)
      const y = 0.25 + (TREE_HEIGHT - 0.3) * u
      const len = TREE_RADIUS * Math.pow(1 - u, 0.94) + 0.12
      const count = Math.round(5 + 4 * (1 - u))
      const start = 0.2 + (BUILD_TIME - 1.1) * u
      for (let b = 0; b < count; b++) {
        const ang = k * 2.4 + (b / count) * Math.PI * 2
        const d = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang))
        const droop = 0.24 + 0.14 * (1 - u)
        const main = makeCurve((s) =>
          new THREE.Vector3(0, y, 0)
            .addScaledVector(d, len * s)
            .addScaledVector(
              UP,
              len * (0.14 * s - droop * s * s + 0.14 * Math.pow(s, 4))
            )
        )
        // Slightly taller words so every phrase is easier to read & dazzling up close
        const size = 0.052 + 0.018 * (1 - u)
        const dur = 0.45 + 0.32 * len
        writeAlong(main, size, start, dur, 1.0)
        branchCurves.push(main)

        // Collect outer spots for metallic ornaments & icicles
        if (u > 0.04 && u < 0.92) {
          const [tip] = main.at(main.len * (0.72 + Math.random() * 0.24))
          outerPoints.push({ pos: tip, u, start: start + dur * 0.65 })
        }

        for (
          let si = 0.16, side = 1;
          si < 0.94;
          si += 0.09 + Math.random() * 0.06, side = -side
        ) {
          const [p, t] = main.at(main.len * si)
          const dir = t.clone().setY(0).normalize().applyAxisAngle(UP, side * 1.0)
          const tl = len * (0.4 - 0.2 * si)
          const twig = makeCurve(
            (v) =>
              p
                .clone()
                .addScaledVector(dir, tl * v)
                .addScaledVector(UP, tl * (0.05 * v - 0.28 * v * v)),
            8
          )
          writeAlong(twig, size * 0.84, start + dur * si, 0.3, 0.85)
          branchCurves.push(twig)
        }
      }
    }

    const geo = track(new THREE.BufferGeometry())
    geo.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2))
    geo.setAttribute('aTime', new THREE.Float32BufferAttribute(G.time, 1))
    geo.setAttribute('aShade', new THREE.Float32BufferAttribute(G.shade, 1))
    geo.setIndex(G.idx)

    const U = {
      uT: { value: 0 },
      uMap: { value: atlasTex },
      uLights: { value: 0 },
    }

    const treeMat = track(
      new THREE.ShaderMaterial({
        uniforms: U,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          attribute float aTime, aShade;
          varying vec2 vUv;
          varying float vTime, vShade;
          void main() {
            vUv = uv;
            vTime = aTime;
            vShade = aShade;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uT, uLights;
          varying vec2 vUv;
          varying float vTime, vShade;
          void main() {
            if (uT < vTime) discard;
            float g = texture2D(uMap, vUv).a;
            if (g < 0.08) discard;
            float age = uT - vTime;
            float pen = exp(-age / 0.14);
            float pulse = 0.88 + 0.12 * sin(uT * 2.0 + vTime * 4.5);
            vec3 base = mix(vec3(0.76, 0.94, 1.0), vec3(0.45, 0.94, 0.90), vShade * 0.45);
            vec3 warm = mix(base, vec3(1.0, 0.92, 0.72), uLights * 0.58 * pulse);
            vec3 col = warm * (0.92 + 0.18 * vShade) + vec3(1.0, 0.98, 0.86) * pen * 1.45;
            gl_FragColor = vec4(col, min(1.0, g * 2.25));
          }
        `,
      })
    )
    const tree = new THREE.Mesh(geo, treeMat)
    tree.position.y = TREE_Y
    scene.add(tree)

    // ---------------------------------------------------------------- lighting (warm festive reflections on baubles & gifts)
    scene.add(new THREE.AmbientLight(0xdce4ff, 1.1))
    const keyLight = new THREE.DirectionalLight(0xffe9c8, 1.65)
    keyLight.position.set(4.5, 9, 6.5)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0x9bc4ff, 0.95)
    rimLight.position.set(-5, 4.5, -5)
    scene.add(rimLight)
    const treeGlow = new THREE.PointLight(0xffcb82, 0, 10, 1.35)
    treeGlow.position.set(0, 2.2, 0.4)
    scene.add(treeGlow)

    // ---------------------------------------------------------------- spiraling golden tinsel garland + pearl beads
    const garlandGroup = new THREE.Group()
    garlandGroup.position.y = TREE_Y
    const garlandMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd984,
        metalness: 0.88,
        roughness: 0.18,
        emissive: new THREE.Color(0xffb84d),
        emissiveIntensity: 0.52,
        transparent: true,
        opacity: 0,
      })
    )
    const pearlMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff5e0,
        metalness: 0.45,
        roughness: 0.12,
        emissive: new THREE.Color(0xffd2a6),
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0,
      })
    )

    const strandCount = 2
    const garlandLightPts = []
    for (let st = 0; st < strandCount; st++) {
      const pts = []
      const turns = 5.5
      const samples = 220
      const phase = st * Math.PI
      for (let i = 0; i <= samples; i++) {
        const u = i / samples
        const r = (TREE_RADIUS * Math.pow(1 - u, 0.94) + 0.17) * (st === 0 ? 1.0 : 0.96)
        const ang = u * Math.PI * 2 * turns + phase
        // Gentle scalloped swag dip between virtual attachment points
        const sag = Math.sin(ang * 4) * 0.04 * (1 - u)
        const y = 0.24 + (TREE_HEIGHT - 0.32) * u + sag
        const p = new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r)
        pts.push(p)
        if (i % 6 === 0) garlandLightPts.push({ p, u })
      }
      const curve = new THREE.CatmullRomCurve3(pts)
      const tubeGeo = track(
        new THREE.TubeGeometry(curve, 180, st === 0 ? 0.014 : 0.01, 6, false)
      )
      garlandGroup.add(new THREE.Mesh(tubeGeo, st === 0 ? garlandMat : pearlMat))
    }

    // Add shimmering pearl/gold beads along the primary garland strand
    const beadGeo = track(new THREE.SphereGeometry(0.024, 10, 10))
    const beadMeshes = []
    garlandLightPts.slice(0, 72).forEach(({ p, u }, idx) => {
      if (idx % 2 === 0) {
        const bead = new THREE.Mesh(beadGeo, idx % 4 === 0 ? garlandMat : pearlMat)
        bead.position.copy(p)
        bead.scale.setScalar(0.85 + (1 - u) * 0.45)
        garlandGroup.add(bead)
        beadMeshes.push(bead)
      }
    })
    scene.add(garlandGroup)

    // ---------------------------------------------------------------- shiny metallic ornaments / baubles
    const ornamentColors = [
      0xffe29a, // champagne gold
      0x72efdd, // aurora cyan
      0xe6f6ff, // frosted silver-ice
      0x1d4e89, // arctic sapphire
      0xb21e3b, // velvet berry accent
      0xffffff, // pearl white
      0x48cae4, // glacier turquoise
    ]
    const baubleGeo = track(new THREE.SphereGeometry(1, 20, 20))
    const capGeo = track(new THREE.CylinderGeometry(0.28, 0.32, 0.28, 10))
    const capMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd778,
        metalness: 0.9,
        roughness: 0.2,
      })
    )
    const baubleMats = ornamentColors.map((hex) =>
      track(
        new THREE.MeshStandardMaterial({
          color: hex,
          metalness: 0.82,
          roughness: 0.16,
          emissive: new THREE.Color(hex),
          emissiveIntensity: 0.28,
        })
      )
    )

    // Shuffle outerPoints evenly and pick up to NO ornaments
    const shuffled = [...outerPoints].sort(() => Math.random() - 0.5)
    const ornaments = []
    shuffled.slice(0, NO).forEach((info, i) => {
      const size = (0.045 + Math.random() * 0.032) * (1.05 - info.u * 0.45)
      const g = new THREE.Group()
      g.position.set(info.pos.x, info.pos.y + TREE_Y - size * 1.15, info.pos.z)
      const mat = baubleMats[i % baubleMats.length]
      const sphere = new THREE.Mesh(baubleGeo, mat)
      sphere.scale.setScalar(size)
      g.add(sphere)
      const cap = new THREE.Mesh(capGeo, capMat)
      cap.scale.setScalar(size)
      cap.position.y = size * 0.98
      g.add(cap)
      g.scale.setScalar(0.001)
      scene.add(g)
      ornaments.push({ g, start: info.start, phase: Math.random() * Math.PI * 2 })
    })

    // ---------------------------------------------------------------- delicate hanging golden icicles / diamonds
    const icicleGeo = track(new THREE.OctahedronGeometry(0.036, 0))
    const icicleMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6f4ff,
        metalness: 0.75,
        roughness: 0.08,
        emissive: new THREE.Color(0x9be2ff),
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.88,
      })
    )
    const icicles = []
    shuffled.slice(NO, NO + 26).forEach((info) => {
      const m = new THREE.Mesh(icicleGeo, icicleMat)
      m.position.set(info.pos.x, info.pos.y + TREE_Y - 0.075, info.pos.z)
      m.scale.set(0.65, 2.1, 0.65)
      m.scale.multiplyScalar(0.001)
      scene.add(m)
      icicles.push({ m, start: info.start + 0.3, phase: Math.random() * Math.PI * 2 })
    })

    // ---------------------------------------------------------------- starburst fairy lights (branches + garland!)
    const totalBulbs = NB + garlandLightPts.length
    const bp = new Float32Array(totalBulbs * 3)
    const bc = new Float32Array(totalBulbs * 3)
    const bt = new Float32Array(totalBulbs)
    const bs = new Float32Array(totalBulbs)

    for (let i = 0; i < NB; i++) {
      const cv = branchCurves[Math.floor(Math.random() * branchCurves.length)]
      const [p] = cv.at(cv.len * (0.3 + Math.random() * 0.7))
      bp.set([p.x, p.y, p.z], i * 3)
      new THREE.Color(COLOURS[Math.floor(Math.random() * COLOURS.length)]).toArray(bc, i * 3)
      bt[i] = LIGHTS_ON + Math.random() * 2.2
      bs[i] = 175 + Math.random() * 145
    }
    garlandLightPts.forEach(({ p, u }, idx) => {
      const i = NB + idx
      bp.set([p.x, p.y, p.z], i * 3)
      new THREE.Color(idx % 3 === 0 ? 0xffefd0 : 0xffd166).toArray(bc, i * 3)
      bt[i] = LIGHTS_ON * 0.65 + u * 2.2
      bs[i] = 240 + Math.random() * 110
    })

    const bulbGeo = track(new THREE.BufferGeometry())
    bulbGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3))
    bulbGeo.setAttribute('aCol', new THREE.BufferAttribute(bc, 3))
    bulbGeo.setAttribute('aOn', new THREE.BufferAttribute(bt, 1))
    bulbGeo.setAttribute('aSize', new THREE.BufferAttribute(bs, 1))
    const bulbMat = track(
      new THREE.ShaderMaterial({
        uniforms: U,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        vertexShader: `
          uniform float uT;
          attribute vec3 aCol;
          attribute float aOn;
          attribute float aSize;
          varying vec3 vC;
          varying float vA;
          void main() {
            vC = aCol;
            vA = smoothstep(aOn, aOn + 0.28, uT) * (0.68 + 0.32 * sin(uT * 2.8 + aOn * 36.0));
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(aSize / max(1.0, -mv.z), 4.0, 42.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vC;
          varying float vA;
          void main() {
            vec2 q = (gl_PointCoord - 0.5) * 2.0;
            float d = length(q);
            if (d > 1.0) discard;
            float halo = exp(-d * d * 5.0) * 0.65;
            float core = exp(-d * d * 30.0) * 1.35;
            // Delicate 4-point star sparkle flare
            float ray = exp(-abs(q.x) * 14.0 - abs(q.y) * 2.2) + exp(-abs(q.y) * 14.0 - abs(q.x) * 2.2);
            ray *= 0.32 * smoothstep(1.0, 0.2, d);
            vec3 c = vC * halo + mix(vC, vec3(1.0), 0.78) * (core + ray);
            float a = clamp((halo + core + ray) * vA, 0.0, 1.0);
            gl_FragColor = vec4(c * vA, a);
          }
        `,
      })
    )
    const bulbs = new THREE.Points(bulbGeo, bulbMat)
    bulbs.position.y = TREE_Y
    scene.add(bulbs)

    // ---------------------------------------------------------------- radiant 8-point golden star topper
    const starCanvas = document.createElement('canvas')
    starCanvas.width = starCanvas.height = 512
    const sx = starCanvas.getContext('2d')
    const grad = sx.createRadialGradient(256, 256, 0, 256, 256, 256)
    grad.addColorStop(0, 'rgba(255, 252, 228, 1)')
    grad.addColorStop(0.18, 'rgba(255, 212, 110, 0.85)')
    grad.addColorStop(0.45, 'rgba(255, 165, 70, 0.28)')
    grad.addColorStop(1, 'rgba(255, 150, 60, 0)')
    sx.fillStyle = grad
    sx.fillRect(0, 0, 512, 512)
    sx.save()
    sx.translate(256, 256)
    // Primary 4 long rays
    sx.fillStyle = 'rgba(255, 252, 232, 0.98)'
    for (let i = 0; i < 4; i++) {
      sx.rotate(Math.PI / 2)
      sx.beginPath()
      sx.moveTo(0, -172)
      sx.lineTo(18, -18)
      sx.lineTo(0, 0)
      sx.lineTo(-18, -18)
      sx.closePath()
      sx.fill()
    }
    // Secondary 4 diagonal golden rays
    sx.rotate(Math.PI / 4)
    sx.fillStyle = 'rgba(255, 224, 145, 0.82)'
    for (let i = 0; i < 4; i++) {
      sx.rotate(Math.PI / 2)
      sx.beginPath()
      sx.moveTo(0, -108)
      sx.lineTo(11, -11)
      sx.lineTo(0, 0)
      sx.lineTo(-11, -11)
      sx.closePath()
      sx.fill()
    }
    sx.restore()
    const starTex = track(new THREE.CanvasTexture(starCanvas))
    const starMat = track(
      new THREE.SpriteMaterial({
        map: starTex,
        blending: THREE.NormalBlending,
        depthWrite: false,
        opacity: 0,
      })
    )
    const star = new THREE.Sprite(starMat)
    star.position.set(0, TREE_HEIGHT + TREE_Y + 0.3, 0)
    star.scale.setScalar(1.38)
    scene.add(star)

    // ---------------------------------------------------------------- soft glowing aura ring under tree
    const ringCanvas = document.createElement('canvas')
    ringCanvas.width = ringCanvas.height = 256
    const rx = ringCanvas.getContext('2d')
    const rg = rx.createRadialGradient(128, 128, 0, 128, 128, 128)
    rg.addColorStop(0, 'rgba(114, 239, 221, 0.34)')
    rg.addColorStop(0.38, 'rgba(255, 220, 145, 0.22)')
    rg.addColorStop(0.72, 'rgba(72, 202, 228, 0.08)')
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)')
    rx.fillStyle = rg
    rx.fillRect(0, 0, 256, 256)
    const ringTex = track(new THREE.CanvasTexture(ringCanvas))
    const baseAura = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.6, 5.6)),
      track(
        new THREE.MeshBasicMaterial({
          map: ringTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.78,
        })
      )
    )
    baseAura.rotation.x = -Math.PI / 2
    baseAura.position.y = 0.01
    scene.add(baseAura)

    // ---------------------------------------------------------------- orbiting aurora & gold stardust rings (inspired by ../i-miss-you-universe & ../gypsophila-golden)
    const orbitGroup = new THREE.Group()
    orbitGroup.position.y = 0.12
    const ORBIT_COUNT = 220
    const orbitPos = new Float32Array(ORBIT_COUNT * 3)
    const orbitCol = new Float32Array(ORBIT_COUNT * 3)
    const cGold = new THREE.Color(0xffe19c)
    const cAurora = new THREE.Color(0x72efdd)
    for (let i = 0; i < ORBIT_COUNT; i++) {
      const ring = i % 2 === 0 ? 1.85 : 2.65
      const ang = (i / ORBIT_COUNT) * Math.PI * 2 + Math.random() * 0.2
      const rad = ring + (Math.random() - 0.5) * 0.28
      const y = (Math.random() - 0.5) * 0.28 + (ring > 2 ? 0.18 : 0.04)
      orbitPos.set([Math.cos(ang) * rad, y, Math.sin(ang) * rad], i * 3)
      const col = i % 3 === 0 ? cAurora : cGold
      col.toArray(orbitCol, i * 3)
    }
    const orbitGeo = track(new THREE.BufferGeometry())
    orbitGeo.setAttribute('position', new THREE.BufferAttribute(orbitPos, 3))
    orbitGeo.setAttribute('color', new THREE.BufferAttribute(orbitCol, 3))
    const orbitFlake = document.createElement('canvas')
    orbitFlake.width = orbitFlake.height = 32
    const ofx = orbitFlake.getContext('2d')
    const ofg = ofx.createRadialGradient(16, 16, 0, 16, 16, 16)
    ofg.addColorStop(0, 'rgba(255,255,255,1)')
    ofg.addColorStop(0.4, 'rgba(255,255,255,0.45)')
    ofg.addColorStop(1, 'rgba(255,255,255,0)')
    ofx.fillStyle = ofg
    ofx.fillRect(0, 0, 32, 32)
    const orbitTex = track(new THREE.CanvasTexture(orbitFlake))
    const orbitPoints = new THREE.Points(
      orbitGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.085,
          map: orbitTex,
          vertexColors: true,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        })
      )
    )
    orbitGroup.add(orbitPoints)
    scene.add(orbitGroup)

    // ---------------------------------------------------------------- 4 clickable gift boxes under the tree
    const giftObjects = []
    const interactiveMeshes = []

    gifts.forEach((gift, i) => {
      const s = gift.size || 0.48
      const rad = THREE.MathUtils.degToRad(gift.angleDeg)
      const dist = gift.radius || 2.1

      const group = new THREE.Group()
      group.position.set(Math.sin(rad) * dist, 0, Math.cos(rad) * dist)
      group.rotation.y = rad + 0.15
      group.scale.setScalar(0.001)
      group.userData = { gift }

      const paperMat = track(
        new THREE.MeshStandardMaterial({
          color: gift.paperColor,
          roughness: 0.35,
          metalness: 0.2,
          emissive: new THREE.Color(gift.paperColor),
          emissiveIntensity: 0.22,
        })
      )
      const ribbonMat = track(
        new THREE.MeshStandardMaterial({
          color: gift.ribbonColor,
          roughness: 0.22,
          metalness: 0.65,
          emissive: new THREE.Color(gift.ribbonColor),
          emissiveIntensity: 0.2,
        })
      )

      const bodyH = s * 0.72
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(s, bodyH, s)), paperMat)
      body.position.y = bodyH / 2
      body.userData = { giftId: gift.id, route: gift.route }
      group.add(body)
      interactiveMeshes.push(body)

      const r1 = new THREE.Mesh(
        track(new THREE.BoxGeometry(s * 1.02, bodyH + 0.005, s * 0.16)),
        ribbonMat
      )
      r1.position.y = bodyH / 2
      r1.userData = { giftId: gift.id, route: gift.route }
      group.add(r1)
      interactiveMeshes.push(r1)

      const r2 = new THREE.Mesh(
        track(new THREE.BoxGeometry(s * 0.16, bodyH + 0.005, s * 1.02)),
        ribbonMat
      )
      r2.position.y = bodyH / 2
      r2.userData = { giftId: gift.id, route: gift.route }
      group.add(r2)
      interactiveMeshes.push(r2)

      const lidGroup = new THREE.Group()
      lidGroup.position.set(0, bodyH, 0)
      const lidH = s * 0.18
      const lid = new THREE.Mesh(
        track(new THREE.BoxGeometry(s * 1.09, lidH, s * 1.09)),
        paperMat
      )
      lid.position.y = lidH / 2
      lid.userData = { giftId: gift.id, route: gift.route }
      lidGroup.add(lid)
      interactiveMeshes.push(lid)

      const lr1 = new THREE.Mesh(
        track(new THREE.BoxGeometry(s * 1.11, lidH + 0.01, s * 0.17)),
        ribbonMat
      )
      lr1.position.y = lidH / 2
      lidGroup.add(lr1)

      const lr2 = new THREE.Mesh(
        track(new THREE.BoxGeometry(s * 0.17, lidH + 0.01, s * 1.11)),
        ribbonMat
      )
      lr2.position.y = lidH / 2
      lidGroup.add(lr2)

      const bowGeo = track(new THREE.TorusGeometry(s * 0.13, s * 0.036, 10, 22))
      for (const side of [-1, 1]) {
        const loop = new THREE.Mesh(bowGeo, ribbonMat)
        loop.position.set(side * s * 0.11, lidH + s * 0.08, 0)
        loop.rotation.set(Math.PI * 0.15, side * 0.4, side * 0.55)
        lidGroup.add(loop)
      }
      const knot = new THREE.Mesh(
        track(new THREE.SphereGeometry(s * 0.055, 12, 12)),
        ribbonMat
      )
      knot.position.set(0, lidH + s * 0.04, 0)
      lidGroup.add(knot)

      group.add(lidGroup)

      const glowRing = new THREE.Mesh(
        track(new THREE.PlaneGeometry(s * 2.5, s * 2.5)),
        track(
          new THREE.MeshBasicMaterial({
            map: ringTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.52,
          })
        )
      )
      glowRing.rotation.x = -Math.PI / 2
      glowRing.position.y = 0.02
      group.add(glowRing)

      scene.add(group)
      giftObjects.push({
        gift,
        index: i,
        group,
        lidGroup,
        paperMat,
        ribbonMat,
        glowRing,
        hoverAmt: 0,
        anchorY: bodyH + lidH + s * 0.48,
      })
    })

    // ---------------------------------------------------------------- falling snow particles
    const snowPos = new Float32Array(NS * 3)
    for (let i = 0; i < NS; i++) {
      snowPos.set(
        [
          (Math.random() - 0.5) * 20,
          Math.random() * 9.5,
          (Math.random() - 0.5) * 18,
        ],
        i * 3
      )
    }
    const snowGeo = track(new THREE.BufferGeometry())
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
    const flake = document.createElement('canvas')
    flake.width = flake.height = 32
    const fx = flake.getContext('2d')
    const fg = fx.createRadialGradient(16, 16, 0, 16, 16, 16)
    fg.addColorStop(0, 'rgba(255,255,255,1)')
    fg.addColorStop(1, 'rgba(255,255,255,0)')
    fx.fillStyle = fg
    fx.fillRect(0, 0, 32, 32)
    const flakeTex = track(new THREE.CanvasTexture(flake))
    const snowMat = track(
      new THREE.PointsMaterial({
        color: 0xeaf1ff,
        size: 0.068,
        map: flakeTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    )
    scene.add(new THREE.Points(snowGeo, snowMat))

    // ---------------------------------------------------------------- raycasting for gift boxes
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let rayHoveredId = null
    let pointerDownPos = { x: 0, y: 0 }

    const getHitGift = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      return hits.length > 0 ? hits[0].object.userData : null
    }

    const handlePointerMove = (e) => {
      const hit = getHitGift(e.clientX, e.clientY)
      const nextId = hit?.giftId || null
      if (nextId !== rayHoveredId) {
        rayHoveredId = nextId
        renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab'
        onHoverRef.current?.(nextId)
      }
    }

    const handlePointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY }
    }

    const handlePointerUp = (e) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      )
      if (dist > 6) return
      const hit = getHitGift(e.clientX, e.clientY)
      if (hit?.route) {
        onSelectRef.current?.(hit.route)
      }
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    // ---------------------------------------------------------------- animation loop
    const clock = new THREE.Clock()
    const projVec = new THREE.Vector3()

    renderer.setAnimationLoop(() => {
      const dt = Math.min(0.05, clock.getDelta())
      const t = (performance.now() - t0Ref.current) / 1000

      // Smooth button-driven zoom/reset camera animation
      if (camAnim) {
        camAnim.t += dt * 4.2
        const easeAmt = 1 - Math.exp(-dt * 7.5)
        camera.position.lerp(camAnim.pos, easeAmt)
        controls.target.lerp(camAnim.target, easeAmt)
        if (
          camera.position.distanceTo(camAnim.pos) < 0.03 &&
          controls.target.distanceTo(camAnim.target) < 0.03
        ) {
          camera.position.copy(camAnim.pos)
          controls.target.copy(camAnim.target)
          camAnim = null
        }
      }

      // Pause auto-rotation nicely when zoomed in close so reading the words is effortless!
      const camDist = camera.position.distanceTo(controls.target)
      controls.autoRotate = camDist > 4.6

      U.uT.value = t
      U.uLights.value = Math.min(1, Math.max(0, (t - LIGHTS_ON) / 1.8))

      // Garland fades in smoothly after the branches appear
      const gOpacity = Math.min(0.95, Math.max(0, (t - BUILD_TIME * 0.48) / 1.4))
      garlandMat.opacity = gOpacity
      pearlMat.opacity = gOpacity * 0.92
      garlandMat.emissiveIntensity = 0.45 + 0.18 * Math.sin(t * 2.2)

      // Ornaments pop in gently along the branches
      for (const o of ornaments) {
        const raw = Math.min(1, Math.max(0, (t - o.start) / 0.45))
        const sc =
          raw <= 0
            ? 0.001
            : 1 + 1.8 * Math.pow(raw - 1, 3) + 0.8 * Math.pow(raw - 1, 2)
        o.g.scale.setScalar(Math.max(0.001, sc))
        o.g.rotation.z = Math.sin(t * 1.4 + o.phase) * 0.06
      }

      // Icicles twinkle & gently turn
      for (const ic of icicles) {
        const raw = Math.min(1, Math.max(0, (t - ic.start) / 0.5))
        ic.m.scale.set(
          Math.max(0.001, 0.65 * raw),
          Math.max(0.001, 2.1 * raw),
          Math.max(0.001, 0.65 * raw)
        )
        ic.m.rotation.y = t * 1.1 + ic.phase
      }

      // Radiant star shimmer & gentle breathing
      const starBase = Math.min(1, Math.max(0, (t - BUILD_TIME + 1.4) / 0.8))
      star.material.opacity = starBase * (0.88 + 0.12 * Math.sin(t * 2.6))
      star.scale.setScalar(1.32 + 0.16 * Math.sin(t * 1.8))
      star.material.rotation = Math.sin(t * 0.5) * 0.08

      treeGlow.intensity = 4.6 * U.uLights.value

      // Update gift boxes & project floating name labels
      const activeHover = hoveredIdRef.current || rayHoveredId
      const viewW = container.clientWidth
      const viewH = container.clientHeight

      for (const item of giftObjects) {
        const raw = Math.min(1, Math.max(0, (t - 0.7 - item.index * 0.18) / 0.55))
        const s =
          raw <= 0
            ? 0.001
            : 1 + 2.1 * Math.pow(raw - 1, 3) + 1.1 * Math.pow(raw - 1, 2)
        const targetHover = activeHover === item.gift.id ? 1 : 0
        item.hoverAmt += (targetHover - item.hoverAmt) * Math.min(1, dt * 10)

        const scaleBoost = 1 + item.hoverAmt * 0.14
        item.group.scale.setScalar(Math.max(0.001, s * scaleBoost))
        item.group.position.y =
          Math.max(0, item.hoverAmt * 0.18) +
          Math.sin(t * 1.6 + item.index * 1.4) * 0.025 * raw

        item.lidGroup.position.y =
          item.gift.size * 0.72 + item.hoverAmt * item.gift.size * 0.22
        item.lidGroup.rotation.z = item.hoverAmt * 0.22
        item.lidGroup.rotation.x = item.hoverAmt * -0.14

        item.paperMat.emissiveIntensity = 0.22 + item.hoverAmt * 0.55
        item.ribbonMat.emissiveIntensity = 0.2 + item.hoverAmt * 0.5
        item.glowRing.material.opacity = 0.44 + item.hoverAmt * 0.45

        const labelEl = labelRefs.current[item.gift.id]
        if (labelEl) {
          projVec.set(0, item.anchorY, 0)
          item.group.localToWorld(projVec)
          projVec.project(camera)

          const visible =
            raw > 0.15 && projVec.z < 1 && projVec.z > -1 && camDist > 3.2
          if (visible) {
            const x = (projVec.x * 0.5 + 0.5) * viewW
            const y = (-projVec.y * 0.5 + 0.5) * viewH
            const depthFactor = THREE.MathUtils.clamp(1.25 - projVec.z * 0.4, 0.8, 1.12)
            labelEl.style.opacity = `${Math.min(1, raw * 1.3)}`
            labelEl.style.pointerEvents = 'auto'
            labelEl.style.zIndex = `${Math.round((1 - projVec.z) * 100)}`
            labelEl.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%) scale(${
              depthFactor + item.hoverAmt * 0.12
            })`
          } else {
            labelEl.style.opacity = '0'
            labelEl.style.pointerEvents = 'none'
          }
        }
      }

      // Gentle rotation on the orbiting aurora + gold stardust ring
      orbitGroup.rotation.y = t * 0.14
      orbitPoints.material.opacity = 0.55 + 0.25 * Math.sin(t * 1.4)

      // Snowfall drift
      for (let i = 0; i < NS; i++) {
        snowPos[i * 3 + 1] -= dt * (0.45 + (i % 5) * 0.08)
        snowPos[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.08
        if (snowPos[i * 3 + 1] < 0) snowPos[i * 3 + 1] = 9.5
      }
      snowGeo.attributes.position.needsUpdate = true

      controls.update()
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      window.removeEventListener('resize', handleResize)
      renderer.domElement.removeEventListener('pointerdown', cancelAnim)
      renderer.domElement.removeEventListener('wheel', cancelAnim)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      controlsApiRef.current = null
      controls.dispose()
      disposables.forEach((d) => d.dispose?.())
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [config, gifts])

  return (
    <div ref={containerRef} className="fixed inset-0 z-10 overflow-hidden">
      {/* Real-time projected floating name tags anchored right above each 3D gift box */}
      {gifts.map((gift) => {
        const isHovered = hoveredId === gift.id
        return (
          <button
            key={gift.id}
            type="button"
            ref={(el) => {
              labelRefs.current[gift.id] = el
            }}
            onClick={() => onSelectGift?.(gift.route)}
            onMouseEnter={() => onHover?.(gift.id)}
            onMouseLeave={() => onHover?.(null)}
            style={{ opacity: 0, left: 0, top: 0 }}
            className={`absolute flex flex-col items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-center transition-colors duration-200 will-change-transform sm:px-3 sm:py-1 ${
              isHovered
                ? 'border-amber-200 bg-cyan-950/90 text-white shadow-[0_0_26px_rgba(114,239,221,0.65)]'
                : 'border-cyan-200/45 bg-[#060f22]/75 text-christmas-cream shadow-[0_4px_18px_rgba(0,0,0,0.55)] hover:border-amber-200 hover:bg-cyan-950/85'
            } backdrop-blur-md`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider sm:text-xs">
              {gift.name}
            </span>
            <span className="hidden text-[9px] font-medium text-cyan-200/90 sm:block">
              {gift.tag}
            </span>
          </button>
        )
      })}
    </div>
  )
})

export default ChristmasTreeScene
