import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Sample the actual scene meshes: particles always return to the current animated shape.
export default function SandMorph({ children }) {
  const source = useRef()
  const samples = useRef([])
  const materials = useRef([])
  const hover = useRef(false)
  const { gl, viewport } = useThree()
  const uniforms = useMemo(() => ({ amount: { value: 0 }, time: { value: 0 }, mouse: { value: new THREE.Vector2() } }), [])
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12000), 3))
    return g
  }, [])
  const temp = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    const meshes = []
    source.current.traverse(node => {
      if ((!node.isMesh && !node.isLineSegments && !node.isPoints) || !node.geometry?.attributes.position) return
      if (node.isMesh) meshes.push(node)
      const list = Array.isArray(node.material) ? node.material : [node.material]
      list.forEach(m => { materials.current.push({ m, opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite }); m.transparent = true; m.depthWrite = false })
    })
    let seed = 42
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    for (let i = 0; i < 4000 && meshes.length; i++) {
      const mesh = meshes[i % meshes.length], g = mesh.geometry, pos = g.attributes.position, index = g.index
      const count = index ? index.count : pos.count
      const triangle = Math.floor(random() * Math.floor(count / 3)) * 3
      const ids = [0,1,2].map(k => index ? index.getX(triangle+k) : triangle+k)
      const a = new THREE.Vector3().fromBufferAttribute(pos,ids[0]), b = new THREE.Vector3().fromBufferAttribute(pos,ids[1]), c = new THREE.Vector3().fromBufferAttribute(pos,ids[2])
      const u = Math.sqrt(random()), v = random()
      const point = a.multiplyScalar(1-u).addScaledVector(b,u*(1-v)).addScaledVector(c,u*v)
      samples.current.push({ mesh, point })
    }
    const enter = () => { hover.current = true }, leave = () => { hover.current = false }
    gl.domElement.addEventListener('pointerenter', enter)
    gl.domElement.addEventListener('pointerleave', leave)
    return () => {
      gl.domElement.removeEventListener('pointerenter',enter); gl.domElement.removeEventListener('pointerleave',leave)
      materials.current.forEach(({m,opacity,transparent,depthWrite}) => Object.assign(m,{opacity,transparent,depthWrite}))
      materials.current=[]; samples.current=[]
    }
  }, [gl])
  useFrame(({ pointer, clock }, delta) => {
    const a = uniforms.amount
    a.value = THREE.MathUtils.damp(a.value, hover.current ? 1 : 0, hover.current ? 5 : 2.7, Math.min(delta,.05))
    uniforms.time.value = clock.elapsedTime
    uniforms.mouse.value.lerp(new THREE.Vector2(pointer.x*viewport.width/2,pointer.y*viewport.height/2),.15)
    source.current.updateWorldMatrix(true,true)
    const attr=geometry.attributes.position
    samples.current.forEach(({mesh,point},i) => { temp.copy(point).applyMatrix4(mesh.matrixWorld); attr.setXYZ(i,temp.x,temp.y,temp.z) })
    attr.needsUpdate=true
    materials.current.forEach(({m,opacity}) => { m.opacity=opacity*(1-a.value*.96) })
  })
  return <><group ref={source}>{children}</group><points geometry={geometry} frustumCulled={false}>
    <shaderMaterial uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending}
      vertexShader={`uniform float amount; uniform float time; uniform vec2 mouse; varying float seed;
      void main(){seed=fract(sin(dot(position,vec3(12.9898,78.233,43.1)))*43758.5453);
      vec3 p=position; vec2 away=p.xy-mouse; float near=exp(-dot(away,away)*.35);
      p.xy+=normalize(away+vec2(.001))*amount*(.35+near*1.1)*(seed+.4);
      p+=amount*vec3(sin(seed*63.+time*.65),cos(seed*37.+time*.5),sin(seed*91.))*(.25+seed*.55);
      vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;gl_PointSize=clamp(15./-view.z,1.,3.);}`}
      fragmentShader={`uniform float amount; varying float seed; void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.25,.8,1.),vec3(.65,.35,1.),seed),smoothstep(.5,.05,d)*amount);}`} />
  </points></>
}
