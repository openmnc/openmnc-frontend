import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js'
import * as THREE from 'three'

function makeShape(variant) {
  if (variant === 'orb') return new THREE.SphereGeometry(1.25, 48, 32)
  if (variant === 'funnel') return new THREE.CylinderGeometry(1.4, .12, 2.5, 64, 1, true)
  if (variant === 'play') {
    const shape = new THREE.Shape()
    shape.moveTo(-.8, 1.4); shape.lineTo(1.3, 0); shape.lineTo(-.8, -1.4); shape.closePath()
    const hole = new THREE.Path()
    hole.moveTo(-.48, .82); hole.lineTo(-.48, -.82); hole.lineTo(.76, 0); hole.closePath()
    shape.holes.push(hole)
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .42, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 3, steps: 1 })
    geometry.center(); return geometry
  }
  return new THREE.BoxGeometry(1.9, variant === 'broadcast' ? 1.5 : 1.9, 1.5, 8, 8, 8)
}
const profiles = {
  play: { speed: .24, tilt: .12, color: '#9da6ff', mode: 0 },
  signal: { speed: .38, tilt: .35, color: '#91d9ff', mode: 1 },
  funnel: { speed: .32, tilt: -.12, color: '#b5a2ff', mode: 2 },
  broadcast: { speed: .2, tilt: .08, color: '#8edeea', mode: 3 },
  orb: { speed: .18, tilt: .18, color: '#b6adff', mode: 4 },
}

// Independent ambient paths remain alive even while the sculpture is fully reformed.
function Atmosphere({ mode }) {
  const points = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const seeds = new Float32Array(900 * 3)
    for (let i = 0; i < 900; i++) {
      seeds[i*3] = (i * .61803398875) % 1
      seeds[i*3+1] = (i * .754877666) % 1
      seeds[i*3+2] = (i * .569840291) % 1
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(seeds, 3))
    return geometry
  }, [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uMode: { value: mode } }), [mode])
  useEffect(() => () => points.dispose(), [points])
  useFrame((_, delta) => { uniforms.uTime.value += Math.min(delta, .05) })
  return <points geometry={points} frustumCulled={false}>
    <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
      vertexShader={`uniform float uTime; uniform float uMode; varying float vAlpha; varying float vTint;
        void main(){
          float a=position.x*6.28318; float r=1.65+position.y*.85; float t=uTime;
          vec3 p;
          if(uMode<.5){ // Streaming wake behind the play prism.
            float travel=fract(position.x+t*.065); p=vec3(-2.5+travel*5.,sin(a+t*.6)*(.5+position.y),cos(a+t*.4)*.7);
            vAlpha=sin(travel*3.14159)*.7;
          }else if(uMode<1.5){ // Ascending signal fragments.
            float h=fract(position.y+t*.075); p=vec3(cos(a+t*.2)*r,(h-.5)*4.,sin(a+t*.2)*r*.6); vAlpha=sin(h*3.14159)*.7;
          }else if(uMode<2.5){ // Inward funnel vortex.
            float h=fract(position.y-t*.11); r=.25+h*1.7; a+=t*1.2+h*7.; p=vec3(cos(a)*r,(h-.5)*3.4,sin(a)*r);vAlpha=.65;
          }else if(uMode<3.5){ // Expanding broadcast waves.
            float wave=fract(position.y+t*.12); r=.8+wave*2.; p=vec3(cos(a)*r,sin(a)*r*.65,sin(a*2.+t)*.4);vAlpha=(1.-wave)*.8;
          }else{ // Intersecting orbital tracks.
            a+=t*(.18+position.z*.2);p=vec3(cos(a)*r,sin(a)*r*.45,sin(a)*r);p.xy=mat2(.86,-.5,.5,.86)*p.xy;vAlpha=.65;
          }
          vTint=position.z; vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp((8.+position.z*16.)/-mv.z,1.,4.5);
        }`}
      fragmentShader={`varying float vAlpha;varying float vTint;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 c=mix(vec3(.3,.85,1.),vec3(.7,.45,1.),vTint);gl_FragColor=vec4(c,pow(1.-d*2.,1.5)*vAlpha);}`} />
  </points>
}

function MovingAccents({ variant }) {
  const ref = useRef()
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    ref.current.rotation.y += Math.min(delta,.05) * (variant === 'funnel' ? -.4 : .15)
    ref.current.children.forEach((child, i) => {
      if (variant === 'broadcast') {
        const phase = (t*.23+i/3)%1
        child.scale.setScalar(1+phase*1.1)
        child.material.opacity = (1-phase)*.55
      } else {
        child.rotation.z = t*(i%2 ? -.22 : .18)+i
        child.rotation.x = .8+Math.sin(t*.3+i)*.35
        if (variant === 'signal') {
          child.position.set(Math.cos(t*.35+i*2.1)*1.8,Math.sin(t*.6+i)*.8,Math.sin(t*.35+i*2.1)*1.8)
          child.rotation.y = t*.6
        }
      }
    })
  })
  return <group ref={ref}>{[0,1,2].map(i => <mesh key={i} position={variant === 'funnel' ? [0,(i-1)*.65,0] : [0,0,0]} rotation={[.9,i*.7,.3]}>
    {variant === 'signal' ? <boxGeometry args={[.16,.16,.16]} /> : <torusGeometry args={[variant === 'funnel' ? .6+i*.36 : variant === 'broadcast' ? 1.15 : 1.6+i*.14, .012, 8, 90]} />}
    <meshBasicMaterial color={i%2 ? '#a38cff' : '#8be8ff'} transparent opacity={.55} />
  </mesh>)}</group>
}

function Morph({ variant, active }) {
  const group = useRef()
  const glass = useRef()
  const outline = useRef()
  const profile = profiles[variant] || profiles.play
  const release = useRef(0)
  const previous = useRef(false)
  const geometry = useMemo(() => makeShape(variant), [variant])
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 24), [geometry])
  const particles = useMemo(() => {
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).build()
    const position = new THREE.Vector3(), normal = new THREE.Vector3()
    const home = new Float32Array(15000), normals = new Float32Array(15000), random = new Float32Array(5000)
    for (let i=0; i<5000; i++) { sampler.sample(position, normal); position.toArray(home, i*3); normal.toArray(normals, i*3); random[i] = Math.random() }
    const points = new THREE.BufferGeometry()
    points.setAttribute('position', new THREE.BufferAttribute(home, 3))
    points.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3))
    points.setAttribute('aRandom', new THREE.BufferAttribute(random, 1))
    return points
  }, [geometry])
  const uniforms = useMemo(() => ({ uDisperse: { value: 0 }, uTurbulence: { value: .12 }, uTime: { value: 0 } }), [])
  useEffect(() => () => { geometry.dispose(); edges.dispose(); particles.dispose() }, [geometry, edges, particles])
  useFrame(({ clock, pointer, gl }, delta) => {
    const dt = Math.min(delta, .05), t = clock.elapsedTime
    if (previous.current && !active) release.current = t
    previous.current = active
    const settling = !active && t - release.current < .35
    const target = active ? 1 : settling ? uniforms.uDisperse.value : 0
    uniforms.uDisperse.value = THREE.MathUtils.damp(uniforms.uDisperse.value, target, active ? 4.5 : 3.2, dt)
    uniforms.uTurbulence.value = THREE.MathUtils.damp(uniforms.uTurbulence.value, active ? 1 : .12, 9, dt)
    uniforms.uTime.value += dt * uniforms.uTurbulence.value
    const disperse = uniforms.uDisperse.value
    glass.current.opacity = .72 - .6 * disperse
    glass.current.emissiveIntensity = .3 + .12*Math.sin(t*1.3) + .2*(1-disperse)
    outline.current.opacity = .8 - .7 * disperse
    const turn = variant === 'signal' || variant === 'funnel' || variant === 'orb'
      ? t*profile.speed : -.35+Math.sin(t*profile.speed)*.48
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, turn+pointer.x*.18, 3, dt)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, profile.tilt+Math.sin(t*.45)*.12-pointer.y*.12, 3, dt)
    group.current.rotation.z = Math.sin(t*.38)*.09
    group.current.position.y = Math.sin(t*.9)*.16
    group.current.scale.setScalar(1+Math.sin(t*.8)*.025)
    gl.domElement.dataset.motionPhase = active ? 'disperse' : settling ? 'settle' : disperse > .025 ? 'reform' : 'idle'
    gl.domElement.dataset.dispersion = disperse.toFixed(3)
  })
  return <><Atmosphere mode={profile.mode} /><MovingAccents variant={variant} /><group ref={group}>
    <mesh geometry={geometry} onAfterRender={renderer => { renderer.domElement.dataset.sceneReady = 'true' }}><meshPhysicalMaterial ref={glass} color={profile.color} metalness={.35} roughness={.13} clearcoat={1} transparent opacity={1} emissive="#504488" emissiveIntensity={.4} side={THREE.DoubleSide} /></mesh>
    <lineSegments geometry={edges}><lineBasicMaterial ref={outline} color="#b6edff" transparent opacity={.75} /></lineSegments>
    <points geometry={particles}><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
      vertexShader={`attribute vec3 aNormal; attribute float aRandom; uniform float uDisperse; uniform float uTurbulence; uniform float uTime; varying float vRandom;
      void main(){vRandom=aRandom; float seed=aRandom*60.; vec3 flow=vec3(sin(seed+uTime),cos(seed*.7+uTime),sin(seed*.3-uTime)); vec3 p=position+aNormal*(.025+.018*sin(seed+uTime*2.))+uDisperse*(aNormal*(.4+aRandom*1.8)+flow*.4*uTurbulence+vec3(aRandom*.6,0.,0.)); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;gl_PointSize=clamp((10.+aRandom*12.)/-mv.z,1.,5.);}`}
      fragmentShader={`varying float vRandom; void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.35,.88,1.),vec3(.72,.52,1.),vRandom),smoothstep(.5,.1,d)*.85);}`} /></points>
    {variant === 'broadcast' && <mesh position={[0,0,.88]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.55,.55,.5,40]} /><meshPhysicalMaterial color="#a7daff" metalness={.7} roughness={.15} /></mesh>}
  </group></>
}
export default function SettleParticleMorph(props) {
  return <Canvas camera={{ position: [0,.1,7.2], fov: 45 }} dpr={[1,1.5]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}><ambientLight intensity={1.2} /><directionalLight position={[-3,4,4]} color="#bcefff" intensity={4} /><pointLight position={[3,-1,2]} color="#8c5dff" intensity={14} /><Morph {...props} /></Canvas>
}
