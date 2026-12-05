import SandMorph from './SandMorph.jsx'
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ─── 1. HERO ARCHITECTURE CUBE ───────────────────────────────────────────── */
function ArchitectureCubeMesh() {
  const group = useRef()
  const core = useRef()
  const hover = useRef(0)
  const material = useRef()
  const uniforms = useMemo(() => ({ uHover: { value: 0 }, uTime: { value: 0 } }), [])
  const cubeEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.15, 0.36, 2.15)), [])
  const outerEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.35, 2.1, 2.35)), [])

  const particles = useMemo(() => {
    const count = 5000
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 6
      const radius = 1.65 + (i % 5) * 0.24
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = ((i / count) - 0.5) * 2.8
      positions[i * 3 + 2] = Math.sin(angle) * radius
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    uniforms.uHover.value = THREE.MathUtils.lerp(uniforms.uHover.value, hover.current, 1 - Math.exp(-delta * 5))
    uniforms.uTime.value = t
    group.current.rotation.y += dt * 0.22
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.42 + pointer.y * 0.16, 0.05)
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -0.18 + pointer.x * 0.12, 0.05)
    if (core.current) {
      core.current.rotation.y -= dt * 0.45
      core.current.position.y = Math.sin(t * 1.8) * 0.08 + 0.72
    }
  })

  const layers = [-0.65, 0, 0.65]
  const layerColors = ['#5b4dff', '#6f7bff', '#7ee0ff']

  return (
    <group ref={group} scale={0.94} onPointerOver={() => { hover.current = 1 }} onPointerOut={() => { hover.current = 0 }}>
      <lineSegments geometry={outerEdges}>
        <lineBasicMaterial color="#7d72ff" transparent opacity={0.28} />
      </lineSegments>

      {layers.map((y, idx) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[2.15, 0.36, 2.15]} />
            <meshStandardMaterial
              color={layerColors[idx]}
              emissive={layerColors[idx]}
              emissiveIntensity={0.45 + idx * 0.15}
              transparent
              opacity={0.24}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
          <lineSegments geometry={cubeEdges}>
            <lineBasicMaterial color={idx === 2 ? '#8be8ff' : '#a799ff'} transparent opacity={0.78} />
          </lineSegments>
        </group>
      ))}

      <mesh ref={core} position={[0, 0.72, 0]}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color="#a6f0ff" emissive="#6c63ff" emissiveIntensity={1.6} roughness={0.1} metalness={0.8} />
      </mesh>

      <points geometry={particles}>
        <shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending}
          vertexShader={`uniform float uHover; uniform float uTime; varying float tint;
          void main(){ vec3 p=position; float seed=sin(dot(p,vec3(12.9,78.2,45.1)))*437.5; tint=fract(seed);
          p += uHover * (normalize(p)*(.5+tint*1.4)+vec3(sin(seed+uTime),cos(seed),sin(seed*.3))*.35);
          vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(12./-v.z,1.,3.5); }`}
          fragmentShader={`varying float tint; void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.25,.8,1.),vec3(.65,.3,1.),tint),smoothstep(.5,.1,d)*.8);}`} />
      </points>
    </group>
  )
}

export function HeroArchitectureCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 6.2], fov: 54 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[4, 5, 4]} intensity={2.4} color="#8b7dff" />
      <pointLight position={[-4, -3, 3]} intensity={1.8} color="#58d6ff" />
      <SandMorph><ArchitectureCubeMesh /></SandMorph>
    </Canvas>
  )
}

/* ─── 2. DISCOVERY SYSTEM NODE GRAPH ──────────────────────────────────────── */
function NodeGraphMesh({ activeStep = 0 }) {
  const group = useRef()
  const pulseRefs = useRef([])
  const dbPositions = [
    [-1.7, 0.25, -0.6],
    [1.75, 0.35, -0.35],
    [1.35, -0.35, 1.35],
  ]

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    group.current.rotation.y += dt * 0.14
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.48 + pointer.y * 0.12, 0.05)
    pulseRefs.current.forEach((mesh, idx) => {
      if (!mesh) return
      const target = dbPositions[idx % dbPositions.length]
      const speed = idx === activeStep % 3 ? 1.5 : 0.8
      const progress = (t * speed + idx * 0.33) % 1
      mesh.position.set(target[0] * progress, target[1] * progress, target[2] * progress)
    })
  })

  return (
    <group ref={group} scale={0.95}>
      {/* Central Architecture Chip */}
      <mesh>
        <boxGeometry args={[0.92, 0.24, 0.92]} />
        <meshStandardMaterial color="#6f63ff" emissive="#5d4eff" emissiveIntensity={1.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.52, 0.12, 0.52]} />
        <meshStandardMaterial color="#9aeaff" emissive="#61d0ff" emissiveIntensity={1.4} />
      </mesh>

      {/* Database Cylinders */}
      {dbPositions.map((pos, idx) => {
        const isHighlighted = activeStep === idx || (activeStep === 3 && idx === 1)
        return (
          <group key={idx} position={pos}>
            {[-0.22, 0, 0.22].map((dy) => (
              <mesh key={dy} position={[0, dy, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 0.14, 24]} />
                <meshStandardMaterial
                  color={isHighlighted ? '#8be8ff' : '#7368ff'}
                  emissive={isHighlighted ? '#56d8ff' : '#5344e5'}
                  emissiveIntensity={isHighlighted ? 1.3 : 0.65}
                  transparent
                  opacity={0.78}
                />
              </mesh>
            ))}
          </group>
        )
      })}

      {/* Connection Beams & Moving Data Packets */}
      {dbPositions.map((pos, idx) => {
        const vec = new THREE.Vector3(...pos)
        const len = vec.length()
        const mid = vec.clone().multiplyScalar(0.5)
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize())
        return (
          <group key={`beam-${idx}`}>
            <mesh position={mid} quaternion={quat}>
              <cylinderGeometry args={[0.025, 0.025, len, 8]} />
              <meshBasicMaterial color={activeStep === idx ? '#8ae8ff' : '#7a6eff'} transparent opacity={0.65} />
            </mesh>
            <mesh ref={(el) => { pulseRefs.current[idx] = el }}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshBasicMaterial color="#b4f5ff" />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export function DiscoveryNodeGraphCanvas({ activeStep = 0 }) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 6.2], fov: 56 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 4, 4]} intensity={2.2} color="#72c7ff" />
      <pointLight position={[-3, -2, 3]} intensity={1.8} color="#8f75ff" />
      <SandMorph><NodeGraphMesh activeStep={activeStep} /></SandMorph>
    </Canvas>
  )
}

/* ─── 3. AGILE DELIVERY PARTICLE PIPELINE ─────────────────────────────────── */
function PipelineClusterMesh({ activeSprint = 0 }) {
  const group = useRef()
  const stream = useRef()

  const streamGeo = useMemo(() => {
    const count = 180
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const lane = (i % 4) - 1.5
      const t = (i / count) * 4.4 - 2.2
      pos[i * 3] = t
      pos[i * 3 + 1] = lane * 0.48 + Math.sin(t * 2 + lane) * 0.14
      pos[i * 3 + 2] = Math.cos(t * 1.5 + lane) * 0.4
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [])

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.35 + pointer.x * 0.18, 0.05)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.28 + pointer.y * 0.12, 0.05)
    if (stream.current) {
      const attr = stream.current.geometry.attributes.position
      for (let i = 0; i < attr.count; i++) {
        let x = attr.getX(i) + dt * (1.1 + activeSprint * 0.25)
        if (x > 2.2) x = -2.2
        attr.setX(i, x)
      }
      attr.needsUpdate = true
    }
    group.current.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.08
  })

  return (
    <group ref={group} scale={0.95}>
      <points ref={stream} geometry={streamGeo}>
        <pointsMaterial color="#7ce3ff" size={0.065} transparent opacity={0.9} sizeAttenuation />
      </points>

      {/* Central Compute Core */}
      <group position={[0.45, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.05, 0.72, 1.05]} />
          <meshStandardMaterial color="#6758ff" emissive="#5442e8" emissiveIntensity={1.1} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.68, 0.18, 0.68]} />
          <meshStandardMaterial color="#8ae8ff" emissive="#5ad4ff" emissiveIntensity={1.35} />
        </mesh>
      </group>

      {/* Target Production Database Cluster */}
      {[
        [1.7, 0.55, -0.3],
        [1.9, -0.45, 0.45],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <cylinderGeometry args={[0.36, 0.36, 0.75, 24]} />
          <meshStandardMaterial
            color={activeSprint >= 2 ? '#8ce9ff' : '#7b6fff'}
            emissive="#58d5ff"
            emissiveIntensity={activeSprint >= 2 ? 1.2 : 0.65}
            transparent
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  )
}

export function PipelineClusterCanvas({ activeSprint = 0 }) {
  return (
    <Canvas
      camera={{ position: [0, 0.3, 5.8], fov: 56 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 3, 4]} intensity={2.2} color="#68dbff" />
      <pointLight position={[-3, -2, 3]} intensity={1.8} color="#8e73ff" />
      <SandMorph><PipelineClusterMesh activeSprint={activeSprint} /></SandMorph>
    </Canvas>
  )
}

/* ─── 4. SECURITY VAULT & DIGITAL KEY ─────────────────────────────────────── */
function VaultKeyMesh() {
  const group = useRef()
  const keyRef = useRef()
  const vaultEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.75, 1.75, 1.35)), [])

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.42 + pointer.x * 0.22, 0.05)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.22 + pointer.y * 0.14, 0.05)
    if (keyRef.current) {
      keyRef.current.rotation.z = Math.sin(t * 1.4) * 0.12 - 0.35
      keyRef.current.position.y = Math.sin(t * 2) * 0.07 - 0.05
    }
  })

  return (
    <group ref={group} scale={0.95}>
      <mesh>
        <boxGeometry args={[1.75, 1.75, 1.35]} />
        <meshStandardMaterial color="#5860d8" emissive="#4c44cf" emissiveIntensity={0.65} transparent opacity={0.28} roughness={0.15} metalness={0.7} />
      </mesh>
      <lineSegments geometry={vaultEdges}>
        <lineBasicMaterial color="#9aeaff" transparent opacity={0.85} />
      </lineSegments>

      {/* Vault Door Ring */}
      <mesh position={[0, 0, 0.72]}>
        <torusGeometry args={[0.42, 0.06, 16, 36]} />
        <meshStandardMaterial color="#8ae8ff" emissive="#64d8ff" emissiveIntensity={1.25} />
      </mesh>

      {/* Floating Digital Key */}
      <group ref={keyRef} position={[0.92, -0.05, 0.86]}>
        <mesh position={[0, 0.38, 0]}>
          <torusGeometry args={[0.24, 0.06, 16, 28]} />
          <meshStandardMaterial color="#b4f5ff" emissive="#6b7eff" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.72, 16]} />
          <meshStandardMaterial color="#9aeaff" emissive="#6b7eff" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0.11, -0.35, 0]}>
          <boxGeometry args={[0.16, 0.09, 0.08]} />
          <meshStandardMaterial color="#b4f5ff" emissive="#66ddff" emissiveIntensity={1.4} />
        </mesh>
      </group>
    </group>
  )
}

export function VaultKeyCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 5.1], fov: 54 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.85} />
      <pointLight position={[3, 4, 4]} intensity={2.4} color="#8de9ff" />
      <pointLight position={[-3, -2, 3]} intensity={1.8} color="#8e74ff" />
      <SandMorph><VaultKeyMesh /></SandMorph>
    </Canvas>
  )
}

/* ─── 5. STATE-REACTIVE 3D TRANSLUCENT CRYSTAL ORB (FAQ) ──────────────────── */
function CrystalOrbMesh({ preset }) {
  const outer = useRef()
  const core = useRef()
  const ringA = useRef()
  const ringB = useRef()
  const coreMat = useRef()
  const targetColor = useMemo(() => new THREE.Color(preset.glowHex), [preset.glowHex])

  const dust = useMemo(() => {
    const count = 90
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 1.85 + (i % 4) * 0.22
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [])

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    outer.current.rotation.y += dt * preset.speed
    outer.current.rotation.x = THREE.MathUtils.lerp(outer.current.rotation.x, pointer.y * 0.2, 0.05)

    core.current.rotation.y -= dt * (preset.speed * 1.6)
    const pulse = 1 + Math.sin(t * (1.8 + preset.speed)) * 0.06
    core.current.scale.setScalar(pulse)

    ringA.current.rotation.x = THREE.MathUtils.lerp(ringA.current.rotation.x, preset.ringTiltX, 0.06)
    ringA.current.rotation.z += dt * (preset.speed * 0.85)

    ringB.current.rotation.y = THREE.MathUtils.lerp(ringB.current.rotation.y, preset.ringTiltZ, 0.06)
    ringB.current.rotation.x -= dt * (preset.speed * 0.65)

    if (coreMat.current) {
      coreMat.current.emissive.lerp(targetColor, 0.08)
      coreMat.current.emissiveIntensity = THREE.MathUtils.lerp(coreMat.current.emissiveIntensity, preset.intensity, 0.08)
    }
  })

  return (
    <group ref={outer} scale={0.96}>
      {/* Translucent Glass Outer Sphere */}
      <mesh>
        <icosahedronGeometry args={[1.18, 3]} />
        <meshStandardMaterial
          color="#a8a2ff"
          emissive={preset.glowHex}
          emissiveIntensity={0.35}
          transparent
          opacity={0.22}
          roughness={0.08}
          metalness={0.3}
        />
      </mesh>
      <mesh scale={1.01}>
        <icosahedronGeometry args={[1.18, 2]} />
        <meshBasicMaterial color="#b4acff" wireframe transparent opacity={0.14} />
      </mesh>

      {/* State-Reactive Luminous Inner Core */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.64, 2]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#d2ceff"
          emissive={preset.glowHex}
          emissiveIntensity={preset.intensity}
          roughness={0.15}
          metalness={0.5}
        />
      </mesh>

      {/* Dual Orbiting Rings */}
      <mesh ref={ringA} rotation={[preset.ringTiltX, 0.25, 0]}>
        <torusGeometry args={[1.64, 0.038, 16, 72]} />
        <meshStandardMaterial color="#b9b0ff" emissive={preset.glowHex} emissiveIntensity={1.1} transparent opacity={0.85} />
      </mesh>

      <mesh ref={ringB} rotation={[0.45, preset.ringTiltZ, 0.85]}>
        <torusGeometry args={[1.88, 0.026, 16, 72]} />
        <meshStandardMaterial color="#8ee8ff" emissive="#63d6ff" emissiveIntensity={0.95} transparent opacity={0.72} />
      </mesh>

      <points geometry={dust}>
        <pointsMaterial color="#b6c6ff" size={0.045} transparent opacity={0.8} sizeAttenuation />
      </points>
    </group>
  )
}

export function CrystalOrbCanvas({ preset }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.4], fov: 56 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.75} />
      <pointLight position={[3, 4, 4]} intensity={2.4} color="#a088ff" />
      <pointLight position={[-3, -3, 3]} intensity={1.8} color="#68d7ff" />
      <SandMorph><CrystalOrbMesh preset={preset} /></SandMorph>
    </Canvas>
  )
}
