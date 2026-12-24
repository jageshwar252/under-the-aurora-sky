import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PATH, heightAt } from '../world/terrain'

/**
 * Romantic 3D wooden pergola swing draped with warm glowing fairy lights & flowers,
 * holding stylized moonlit silhouettes of Kanisha & Nishant swinging together
 * right amidst the glowing night flower valley beneath the shining moon.
 */
export default function CoupleSwing({ uPath = 0.085 }) {
  const swingPivotRef = useRef()
  const heartRef = useRef()
  const lightRef = useRef()

  // Compute exact world position & heading along the garden path
  const placement = useMemo(() => {
    const p = PATH.getPointAt(uPath)
    const ahead = PATH.getPointAt(Math.min(uPath + 0.03, 1))
    const dir = ahead.clone().sub(p).setY(0).normalize()
    const yaw = Math.atan2(dir.x, dir.z)
    const y = heightAt(p.x, p.z)
    return { pos: [p.x, y, p.z], yaw }
  }, [uPath])

  // Warm fairy-light bulb positions strung across the top beam & down the A-frame legs
  const bulbs = useMemo(() => {
    const list = []
    // Top beam draped swag
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      const x = -1.55 + t * 3.1
      const sag = -Math.sin(t * Math.PI) * 0.14
      list.push([x, 2.74 + sag, 0.08])
      list.push([x, 2.74 - Math.sin((t + 0.25) * Math.PI) * 0.1, -0.08])
    }
    // Side pillar vines
    for (const sx of [-1.55, 1.55]) {
      for (let i = 0; i < 6; i++) {
        const y = 0.55 + i * 0.36
        const z = 0.55 * (1 - y / 2.8) * (i % 2 === 0 ? 1 : -1)
        list.push([sx, y, z])
      }
    }
    return list
  }, [])

  // Small floral blossoms decorating the pergola arch & ropes
  const flowers = useMemo(() => {
    const cols = ['#ffb3c6', '#ffe5ec', '#ffd6a5', '#c8b6ff', '#ff8fab']
    const items = []
    for (let i = 0; i < 42; i++) {
      const t = i / 41
      const x = -1.52 + t * 3.04
      items.push({
        pos: [
          x + Math.sin(i * 3.7) * 0.04,
          2.77 + Math.sin(i * 2.1) * 0.075,
          Math.cos(i * 2.5) * 0.11,
        ],
        scale: 0.036 + (i % 3) * 0.012,
        color: cols[i % cols.length],
        isLeaf: i % 4 === 0,
      })
    }
    // Delicate mini roses climbing down the ropes
    for (const rx of [-0.72, 0.72]) {
      for (let j = 0; j < 6; j++) {
        items.push({
          pos: [rx + Math.sin(j * 2.1) * 0.025, -0.22 - j * 0.25, 0.025 * (j % 2 === 0 ? 1 : -1)],
          scale: 0.028 + (j % 2) * 0.008,
          color: j % 3 === 0 ? '#5a9a68' : j % 2 === 0 ? '#ff6b93' : '#ffe5ec',
          onRope: true,
        })
      }
    }
    return items
  }, [])

  // Gentle pendulum swing motion + pulsing heart glow
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (swingPivotRef.current) {
      swingPivotRef.current.rotation.x = Math.sin(t * 0.85) * 0.2
    }
    if (heartRef.current) {
      const s = 1 + 0.12 * Math.sin(t * 2.6)
      heartRef.current.scale.setScalar(s)
      heartRef.current.position.y = 1.62 + Math.sin(t * 1.5) * 0.06
    }
    if (lightRef.current) {
      lightRef.current.intensity = 4.6 + Math.sin(t * 1.9) * 0.55
    }
  })

  // Extruded tiny glowing heart above the couple
  const heartGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, -0.06)
    shape.bezierCurveTo(0.08, 0.0, 0.14, 0.11, 0.07, 0.15)
    shape.bezierCurveTo(0.02, 0.18, 0, 0.12, 0, 0.1)
    shape.bezierCurveTo(0, 0.12, -0.02, 0.18, -0.07, 0.15)
    shape.bezierCurveTo(-0.14, 0.11, -0.08, 0.0, 0, -0.06)
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
    g.center()
    return g
  }, [])

  const woodColor = '#5a3a29'
  const woodDark = '#3f261a'
  const ropeColor = '#e2cba5'

  return (
    <group position={placement.pos} rotation={[0, placement.yaw, 0]}>
      {/* Warm golden lantern light illuminating the couple & nearby glowing flowers */}
      <pointLight
        ref={lightRef}
        position={[0, 2.2, 0.65]}
        color="#ffd496"
        intensity={4.8}
        distance={11}
        decay={1.4}
      />
      <pointLight
        position={[0, 1.3, -0.9]}
        color="#b8d8ff"
        intensity={2.4}
        distance={9}
        decay={1.5}
      />

      {/* A-frame wooden pergola posts */}
      {[-1.55, 1.55].map((sx) => (
        <group key={sx} position={[sx, 0, 0]}>
          <mesh position={[0, 1.36, 0.42]} rotation={[-0.27, 0, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.085, 2.95, 10]} />
            <meshStandardMaterial color={woodColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.36, -0.42]} rotation={[0.27, 0, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.085, 2.95, 10]} />
            <meshStandardMaterial color={woodColor} roughness={0.85} />
          </mesh>
          {/* Cross brace */}
          <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.66, 8]} />
            <meshStandardMaterial color={woodDark} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Top main pergola crossbeam */}
      <mesh position={[0, 2.75, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 3.6, 12]} />
        <meshStandardMaterial color={woodColor} roughness={0.82} />
      </mesh>
      {/* Decorative end finials */}
      {[-1.82, 1.82].map((fx) => (
        <mesh key={fx} position={[fx, 2.75, 0]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial
            color="#f7d88b"
            metalness={0.7}
            roughness={0.25}
            emissive="#ffb84d"
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {/* Warm fairy-light bulbs glowing above 1.0 so bloom wraps them in golden halo */}
      {bulbs.map((b, i) => (
        <mesh key={i} position={b}>
          <sphereGeometry args={[0.036, 8, 8]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? new THREE.Color(2.4, 1.9, 1.0) : new THREE.Color(2.1, 1.55, 0.95)}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Delicate rose & foliage garland crowning the pergola arch */}
      {flowers
        .filter((f) => !f.onRope)
        .map((f, i) => (
          <mesh key={i} position={f.pos}>
            <sphereGeometry args={[f.scale, 10, 10]} />
            <meshStandardMaterial
              color={f.isLeaf ? '#2f6e44' : f.color}
              emissive={f.isLeaf ? '#1a4228' : f.color}
              emissiveIntensity={f.isLeaf ? 0.3 : 0.72}
              roughness={0.55}
              toneMapped={false}
            />
          </mesh>
        ))}

      {/* Soft mossy stone base under the swing */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.65, 24]} />
        <meshStandardMaterial color="#1d2f22" roughness={1} />
      </mesh>

      {/* -------------------- Pivoting Swing + Kanisha & Nishant -------------------- */}
      <group ref={swingPivotRef} position={[0, 2.72, 0]}>
        {/* Hanging twin ropes */}
        {[-0.72, 0.72].map((rx) => (
          <mesh key={rx} position={[rx, -0.98, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 1.96, 8]} />
            <meshStandardMaterial color={ropeColor} roughness={0.9} />
          </mesh>
        ))}

        {/* Delicate blossoms & vine leaves braided along the ropes */}
        {flowers
          .filter((f) => f.onRope)
          .map((f, i) => (
            <mesh key={i} position={f.pos}>
              <sphereGeometry args={[f.scale, 8, 8]} />
              <meshStandardMaterial
                color={f.color}
                emissive={f.color}
                emissiveIntensity={0.75}
                toneMapped={false}
              />
            </mesh>
          ))}

        {/* Wooden swing seat bench */}
        <group position={[0, -1.96, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.62, 0.08, 0.56]} />
            <meshStandardMaterial color="#6e4730" roughness={0.75} />
          </mesh>
          {/* Low slender slatted backrest so their silhouettes stay clear */}
          <mesh position={[0, 0.17, -0.26]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[1.56, 0.045, 0.045]} />
            <meshStandardMaterial color="#6e4730" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.31, -0.275]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[1.56, 0.045, 0.045]} />
            <meshStandardMaterial color="#5c3b28" roughness={0.75} />
          </mesh>
          {/* Soft blush seat cushion */}
          <mesh position={[0, 0.065, 0.02]}>
            <boxGeometry args={[1.28, 0.06, 0.46]} />
            <meshStandardMaterial color="#d8a7b1" roughness={0.95} />
          </mesh>

          {/* ---------- Nishant (left, seated calmly with arm around her) ---------- */}
          <group position={[-0.26, 0.1, 0.02]}>
            {/* Legs / trousers */}
            <mesh position={[-0.08, 0.1, 0.24]} rotation={[Math.PI * 0.48, 0, 0]}>
              <capsuleGeometry args={[0.062, 0.28, 6, 10]} />
              <meshStandardMaterial color="#1f2d45" roughness={0.8} />
            </mesh>
            <mesh position={[0.08, 0.1, 0.24]} rotation={[Math.PI * 0.48, 0, 0]}>
              <capsuleGeometry args={[0.062, 0.28, 6, 10]} />
              <meshStandardMaterial color="#1f2d45" roughness={0.8} />
            </mesh>
            {/* Lower legs dangling */}
            <mesh position={[-0.08, -0.14, 0.37]}>
              <capsuleGeometry args={[0.055, 0.32, 6, 10]} />
              <meshStandardMaterial color="#1a2538" roughness={0.85} />
            </mesh>
            <mesh position={[0.08, -0.14, 0.37]}>
              <capsuleGeometry args={[0.055, 0.32, 6, 10]} />
              <meshStandardMaterial color="#1a2538" roughness={0.85} />
            </mesh>
            {/* Torso — warm midnight sweater/jacket */}
            <mesh position={[0, 0.36, -0.02]} rotation={[-0.06, 0, -0.04]}>
              <capsuleGeometry args={[0.145, 0.32, 8, 12]} />
              <meshStandardMaterial
                color="#1c2a42"
                emissive="#1e3658"
                emissiveIntensity={0.35}
                roughness={0.7}
              />
            </mesh>
            {/* Soft cozy cream scarf */}
            <mesh position={[0, 0.56, 0.02]} rotation={[0.15, 0, 0]}>
              <torusGeometry args={[0.105, 0.032, 8, 16]} />
              <meshStandardMaterial color="#f5e6cf" roughness={0.9} />
            </mesh>
            {/* Arm resting warmly across bench behind Kanisha */}
            <mesh position={[0.2, 0.45, -0.1]} rotation={[0, 0, Math.PI * 0.42]}>
              <capsuleGeometry args={[0.048, 0.34, 6, 10]} />
              <meshStandardMaterial color="#1c2a42" roughness={0.7} />
            </mesh>
            {/* Head */}
            <mesh position={[0.01, 0.72, -0.01]}>
              <sphereGeometry args={[0.125, 16, 16]} />
              <meshStandardMaterial color="#e8be9e" roughness={0.65} />
            </mesh>
            {/* Hair */}
            <mesh position={[0.0, 0.76, -0.04]} scale={[1.05, 0.92, 1.08]}>
              <sphereGeometry args={[0.122, 14, 14]} />
              <meshStandardMaterial color="#1b1412" roughness={0.9} />
            </mesh>
          </group>

          {/* ---------- Kanisha (right, leaning sweetly on his shoulder) ---------- */}
          <group position={[0.22, 0.1, 0.03]}>
            {/* Flowy rose-pastel dress/skirt */}
            <mesh position={[0, 0.12, 0.16]} rotation={[0.35, 0, 0]}>
              <coneGeometry args={[0.21, 0.38, 14]} />
              <meshStandardMaterial
                color="#e695b0"
                emissive="#c96b8f"
                emissiveIntensity={0.42}
                roughness={0.7}
              />
            </mesh>
            {/* Dangling ankles */}
            <mesh position={[-0.06, -0.16, 0.34]}>
              <capsuleGeometry args={[0.04, 0.26, 6, 10]} />
              <meshStandardMaterial color="#ecc4a6" roughness={0.7} />
            </mesh>
            <mesh position={[0.06, -0.16, 0.34]}>
              <capsuleGeometry args={[0.04, 0.26, 6, 10]} />
              <meshStandardMaterial color="#ecc4a6" roughness={0.7} />
            </mesh>
            {/* Torso tilted fondly toward Nishant */}
            <mesh position={[-0.05, 0.34, -0.02]} rotation={[-0.05, 0, 0.2]}>
              <capsuleGeometry args={[0.12, 0.27, 8, 12]} />
              <meshStandardMaterial
                color="#f4b6c2"
                emissive="#e07a9b"
                emissiveIntensity={0.45}
                roughness={0.65}
              />
            </mesh>
            {/* Delicate shawl */}
            <mesh position={[-0.07, 0.5, 0.01]} rotation={[0.18, 0, 0.18]}>
              <torusGeometry args={[0.09, 0.026, 8, 16]} />
              <meshStandardMaterial color="#fff3f6" roughness={0.9} />
            </mesh>
            {/* Head resting warmly on Nishant's shoulder */}
            <mesh position={[-0.14, 0.65, -0.01]} rotation={[0, 0, 0.28]}>
              <sphereGeometry args={[0.115, 16, 16]} />
              <meshStandardMaterial color="#f0c9ad" roughness={0.62} />
            </mesh>
            {/* Long dark flowing hair */}
            <mesh position={[-0.11, 0.68, -0.06]} scale={[1.08, 1.0, 1.05]}>
              <sphereGeometry args={[0.116, 14, 14]} />
              <meshStandardMaterial color="#181010" roughness={0.85} />
            </mesh>
            <mesh position={[-0.03, 0.48, -0.11]} rotation={[0.18, 0, 0.15]}>
              <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
              <meshStandardMaterial color="#181010" roughness={0.85} />
            </mesh>
          </group>

          {/* Vibrant ruby-rose glowing heart floating above Kanisha & Nishant */}
          <mesh ref={heartRef} geometry={heartGeo} position={[-0.02, 1.56, 0.04]}>
            <meshBasicMaterial color={new THREE.Color(2.2, 0.28, 0.58)} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
