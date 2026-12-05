import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Sculpture() {
  const group = useRef()
  const geometry = useMemo(() => {
    const geo = new THREE.TorusKnotGeometry(1.65, 0.48, 300, 20, 2, 3)
    const positions = geo.attributes.position
    const colors = new Float32Array(positions.count * 3)
    const color = new THREE.Color()
    for (let i = 0; i < positions.count; i++) {
      color.setHSL(0.51 + (positions.getY(i) + 2.2) / 4.4 * 0.28, 0.95, 0.48)
      color.toArray(colors, i * 3)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])
  useFrame(({ clock, pointer }, delta) => {
    group.current.rotation.y += Math.min(delta, 0.05) * 0.12
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.y * 0.16 + 0.25, 0.035)
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.15) * 0.12 + pointer.x * 0.08
  })
  return <group ref={group} scale={0.84}>
    <points geometry={geometry}>
      <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending}
        vertexShader={`attribute vec3 color; varying vec3 particleColor;
          void main() { particleColor = color; vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewPosition; gl_PointSize = clamp(17.0 / -viewPosition.z, 1.2, 4.0); }`}
        fragmentShader={`varying vec3 particleColor;
          void main() { float radius = length(gl_PointCoord - vec2(0.5)); if (radius > 0.5) discard;
          gl_FragColor = vec4(particleColor, smoothstep(0.5, 0.08, radius)); }`} />
    </points>
    <mesh geometry={geometry} scale={0.995}><meshBasicMaterial color="#8174ff" wireframe transparent opacity={0.055} /></mesh>
  </group>
}

export default function ParticleSculpture() {
  return <Canvas camera={{ position: [0, 0, 7], fov: 43 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }} aria-hidden="true">
    <Sculpture />
  </Canvas>
}
