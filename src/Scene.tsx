import { createPortal, createRoot, extend, useFrame, useThree } from '@react-three/fiber'
import { Grid } from '@react-three/drei/core/Grid.js'
import { Lightformer } from '@react-three/drei/core/Lightformer.js'
import { Component, useCallback, useEffect, useInsertionEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { MotionValue } from 'motion/react'
import { renderDevice, renderDpr } from './renderQuality'

import { BufferAttribute, BufferGeometry, BoxGeometry, CanvasTexture, Color, CubeCamera, DirectionalLight, DynamicDrawUsage, HalfFloatType, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Quaternion, Scene as ThreeScene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLCubeRenderTarget } from 'three'

// Register the objects used by the scene, including the Grid and Lightformer internals.
extend({
  DirectionalLight, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, ShadowMaterial,
})

const profiles = [
  {name: 'econômica', dpr: 1, mobileDpr: 1.25, shadow: 0, texture: 64},
  {name: 'equilibrada', dpr: 1.15, mobileDpr: 1.55, shadow: 512, texture: 128},
  {name: 'alta', dpr: 1.5, mobileDpr: 1.8, shadow: 1024, texture: 128},
] as const
type Quality = 0 | 1 | 2
type P = [number, number, number]
type Finish = 'concrete' | 'stone' | 'steel' | 'glass' | 'wood' | 'masonry' | 'earth'
type Part = { at:P; size:P; finish:Finish; start:number; end:number; offset:P; fine:boolean }
const palette: Record<Finish,[string,number,number]> = {
  concrete:['#c3b9a8',.83,.02], stone:['#e0d7c6',.67,.04], steel:['#343a3a',.29,.72],
  glass:['#668388',.15,.52], wood:['#a77c54',.7,.03], masonry:['#936b55',.86,.02], earth:['#524938',.94,0],
}

function makeModel() {
  const parts:Part[] = []
  const add = (at:P,size:P,finish:Finish,start:number,end:number,offset:P=[0,1.7,0],fine=false) =>
    parts.push({at,size,finish,start,end,offset,fine})
  const xs = [-3.65,0,3.65], zs = [-2.4,2.4]
  add([0,-.61,0],[9.2,.23,6.5],'earth',-.15,-.001)
  add([0,-.48,0],[8.9,.06,6.24],'concrete',-.12,0)
  xs.forEach((x,i) => zs.forEach((z,j) => {
    const t=.018+(i+j)*.018
    add([x,-.31,z],[1.18,.32,1.12],'concrete',t,t+.085,[x*.16,1.2,z*.24])
    add([x,-.035,z],[.52,.3,.51],'concrete',t+.039,t+.125)
    for (const dx of [-.14,.14]) for (const dz of [-.14,.14]) {
      add([x+dx,.21,z+dz],[.026,.54,.026],'steel',t+.047,t+.144,[0,.85,0])
    }
    for (const y of [.05,.15,.25]) {
      add([x,y,z-.16],[.34,.018,.02],'steel',t+.065,t+.15,[0,.85,0],true)
      add([x,y,z+.16],[.34,.018,.02],'steel',t+.065,t+.15,[0,.85,0],true)
      add([x-.16,y,z],[.02,.018,.34],'steel',t+.065,t+.15,[0,.85,0],true)
      add([x+.16,y,z],[.02,.018,.34],'steel',t+.065,t+.15,[0,.85,0],true)
    }
    add([x,.99,z],[.3,1.85,.3],'concrete',.24+t,.34+t,[x*.22,1.7,z*.28])
    add([x,2.94,z],[.3,1.76,.3],'concrete',.34+t,.44+t,[x*.24,2,z*.36])
  }))
  zs.forEach(z => {
    add([0,-.06,z],[7.45,.24,.3],'concrete',.13,.24,[0,.7,z*.55])
    add([0,1.97,z],[7.55,.28,.33],'concrete',.31,.43,[0,1.55,z*.45])
    add([0,3.83,z],[7.55,.28,.31],'concrete',.42,.51,[0,1.8,z*.45])
  })
  xs.forEach(x => {
    add([x,-.055,0],[.28,.24,4.55],'concrete',.15,.245)
    add([x,3.82,0],[.31,.27,4.5],'concrete',.43,.52)
  })
  add([0,.115,0],[7.65,.16,5.07],'concrete',.205,.31,[0,.8,0])
  add([.16,2.12,.19],[8.18,.22,5.61],'concrete',.365,.468,[0,1.8,0])
  for (let i=0; i<13; i++) add([-3.45+i*.56,3.96,-.96],[.026,.026,2.83],'steel',.43+i*.004,.518+i*.004,[0,1.25,0],i%2===1)
  for(let i=0;i<11;i++) {
    add([-.4,.225+i*.161,-1.79+i*.258],[.94,.13,.29],'concrete',.37+i*.007,.467+i*.007,[.8,.8,-.5],i%2===1)
  }
  ;[1.09,2.995].forEach((y,i) => {
    const t=i*.066
    add([0,y,-2.24],[7,1.64,.21],'masonry',.51+t,.63+t,[0,.4,-2.3])
    add([-3.51,y,0],[.22,1.64,4.44],'masonry',.53+t,.66+t,[-2.1,.45,0])
    add([.03,y,-.38],[.16,1.64,3.1],'masonry',.54+t,.67+t,[.45,1,0])
    add([-2.74,y,2.3],[1.49,1.64,.19],'masonry',.55+t,.676+t,[0,.6,2.2])
    add([3.48,y,-.63],[.18,1.64,3.18],'masonry',.56+t,.69+t,[2,.5,0])
    for(let row=0;row<6;row++) {
      add([-2.74,y-.64+row*.25,2.405],[1.48,.011,.012],'stone',.58+t,.69+t,[0,.6,2.2],true)
      add([.124,y-.64+row*.25,-.38],[.008,.011,3.07],'stone',.58+t,.69+t,[.45,1,0],true)
    }
    const z=i ? 1.98 : 2.28
    for(let pane=0;pane<4;pane++) {
      const x=-1.56+pane*1.22
      add([x+.6,y,z],[1.17,1.52,.042],'glass',.755+t+pane*.012,.86+t+pane*.012,[0,.22,1.45])
      add([x,y,z+.035],[.055,1.62,.085],'steel',.748+t+pane*.012,.85+t+pane*.012,[0,.3,1.55])
    }
    add([3.31,y,z+.035],[.055,1.62,.085],'steel',.785+t,.89+t,[0,.25,1.55])
    for(const dy of [-.78,.78]) add([.88,y+dy,z+.035],[4.94,.06,.09],'steel',.742+t,.86+t,[0,.38,1.55])
    add([3.58,y,-.62],[.07,1.62,3.17],'stone',.77+t,.9+t,[1.45,0,0])
    for(let slat=0;slat<11;slat++) add([-3.48+slat*.15,y,2.45],[.077,1.69,.075],'wood',.746+t+slat*.004,.86+t+slat*.004,[0,.5,1.6],slat%2===1)
  })
  add([.3,3.98,.27],[8.43,.19,5.73],'stone',.748,.877,[0,2.7,0])
  add([.9,4.12,-.98],[5.9,.15,2.83],'concrete',.784,.905,[.4,2.4,0])
  add([.3,3.99,3.16],[8.45,.205,.08],'steel',.82,.943,[0,1.8,.5])
  add([.21,2.25,2.77],[7.86,.06,.67],'wood',.8,.906,[0,.7,.8])
  for(let i=0;i<8;i++) add([-3.16+i*.97,2.64,3.06],[.04,.75,.04],'steel',.83+i*.006,.926+i*.006,[0,.6,.7],i%2===1)
  add([.235,2.98,3.06],[7.2,.045,.06],'steel',.88,.965,[0,.8,.9])
  add([.235,2.61,3.05],[7.19,.66,.036],'glass',.88,.976,[0,.9,1.15])
  for(let i=0;i<5;i++) add([-1.5+i*.77,-.375,2.89],[.7,.11,.64],'stone',.83+i*.012,.94+i*.012,[0,.55,.55])
  return parts
}
const model = makeModel()
const corners:P[] = [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,.5,.5],[-.5,.5,.5]]
const edgeEnds = [0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]
const annotationPoints:P[] = [[3.65,.02,2.4],[3.65,2.12,2.4],[3.48,2.99,-.63],[.25,3.99,3.16]]

function useStoneTexture(resolution: number) {
  const gl = useThree(state => state.gl)
  const map = useMemo(() => {
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=resolution
    const ctx=canvas.getContext('2d')!
    const data=ctx.createImageData(resolution,resolution)
    for(let i=0;i<data.data.length;i+=4) {
      const x=(i/4)%resolution, y=Math.floor(i/(resolution*4))
      const hash=(Math.imul(x+23,7411)^Math.imul(y+13,5783)) & 255
      const tone=214+hash*.1+Math.sin(x*.27+y*.09)*5
      data.data[i] = data.data[i+1] = data.data[i+2] = tone
      data.data[i+3] = 255
    }
    ctx.putImageData(data,0,0)
    const texture=new CanvasTexture(canvas)
    texture.colorSpace=SRGBColorSpace
    texture.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy())
    return texture
  },[gl,resolution])
  useEffect(() => () => map.dispose(),[map])
  return map
}

function Reflections() {
  const {scene, gl, invalidate} = useThree()
  const probe = useMemo(() => {
    const target = new WebGLCubeRenderTarget(64, {type: HalfFloatType})
    return {target, scene: new ThreeScene(), camera: new CubeCamera(1, 1000, target)}
  }, [])
  const dirty = useRef(true)
  useEffect(() => {
    const refresh = () => { dirty.current = true; invalidate() }
    gl.domElement.addEventListener('webglcontextrestored', refresh)
    return () => {
      gl.domElement.removeEventListener('webglcontextrestored', refresh)
      if (scene.environment === probe.target.texture) scene.environment = null
      probe.target.dispose()
    }
  }, [gl, scene, probe, invalidate])
  useFrame(() => {
    if (!dirty.current || gl.getContext().isContextLost()) return
    probe.camera.update(gl, probe.scene)
    scene.environment = probe.target.texture
    dirty.current = false
  })
  return createPortal(<>
    <Lightformer intensity={2.4} position={[3,5,4]} scale={[6,3,1]} color="#eadac1"/>
    <Lightformer intensity={1.35} position={[-4,1,-1]} rotation={[0,Math.PI/2,0]} scale={[4,5,1]} color="#adc0cc"/>
  </>, probe.scene)
}

function Assembly({progress, quality, active, stage, annotation}: {progress:MotionValue<number>; quality:Quality; active:boolean; stage:number; annotation:RefObject<HTMLDivElement|null>}) {
  const profile = profiles[quality]
  const high = quality === 2
  const batches=useMemo(() => (Object.keys(palette) as Finish[]).map(finish => ({
    finish, parts:model.filter(p => p.finish === finish && (quality > 0 || !p.fine)),
  })),[quality])
  const refs=useRef<(InstancedMesh|null)[]>([])
  const tools=useMemo(() => ({
    matrix:new Matrix4(), position:new Vector3(), scale:new Vector3(), axis:new Vector3(0,1,0),
    rotation:new Quaternion(), camera:new Vector3(), target:new Vector3(), tint:new Color(),
    blueprint:new Color('#b9d2d0'), neutral:new Color('#ffffff'), point:new Vector3(),
  }),[])
  const outline = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(model.length*edgeEnds.length*3),3).setUsage(DynamicDrawUsage))
    geometry.setDrawRange(0,0)
    return geometry
  },[])
  useEffect(() => () => outline.dispose(),[outline])
  const box = useMemo(() => new BoxGeometry(), [])
  useEffect(() => () => box.dispose(), [box])
  const current=useRef(-1)
  const last = useRef<{value:number; width:number; height:number; stage:number; quality:Quality} | null>(null)
  const invalidate=useThree(state=>state.invalidate)
  const texture=useStoneTexture(profile.texture)
  useEffect(() => {
    if (!active) { current.current = -1; return }
    invalidate()
    return progress.on('change', () => invalidate())
  },[active,progress,invalidate])
  useFrame(({camera,size},delta) => {
    const goal=progress.get()
    const p=current.current < 0 ? goal : MathUtils.damp(current.current,goal,8,Math.min(delta,.08))
    current.current=Math.abs(goal-p)<.0006 ? goal : p
    const value=current.current
    const previous = last.current
    if (previous?.value === value && previous.width === size.width && previous.height === size.height &&
      previous.stage === stage && previous.quality === quality) return
    last.current = {value, width: size.width, height: size.height, stage, quality}
    const angle=.63+value*.48-Math.sin(value*Math.PI*2)*.095
    const radius=(12.8 + Math.max(0, 1.55 - size.width / Math.max(1, size.height)) * 7)+2.3*value-.85*Math.sin(value*Math.PI)
    camera.position.copy(tools.camera.set(Math.sin(angle)*radius,7.15-value*1.6+Math.sin(value*Math.PI)*.95,Math.cos(angle)*radius))
    camera.lookAt(tools.target.set(.12,.28+value*1.29,.04))
    camera.updateMatrixWorld()
    const linePositions = outline.getAttribute('position')
    let vertices = 0
    batches.forEach(({parts},batch) => {
      const mesh=refs.current[batch]
      if (!mesh) return
      let drawn=0
      parts.forEach(part => {
        const [x,y,z]=part.at
        if (high && !part.fine && value >= part.start-.045 && value < part.start) {
          const [w,h,d]=part.size
          edgeEnds.forEach(index => {
            const [dx,dy,dz]=corners[index]
            linePositions.setXYZ(vertices++,x+dx*w,y+dy*h,z+dz*d)
          })
        }
        const t=MathUtils.smoothstep(value,part.start,part.end)
        if (t<=0) return
        const travel=1-t
        tools.position.set(x+part.offset[0]*travel,y+part.offset[1]*travel,z+part.offset[2]*travel)
        tools.scale.set(...part.size).multiplyScalar(.06+.94*MathUtils.smoothstep(t,0,.47))
        tools.rotation.setFromAxisAngle(tools.axis,travel*(x < 0 ? -.15 : .15))
        mesh.setMatrixAt(drawn,tools.matrix.compose(tools.position,tools.rotation,tools.scale))
        tools.tint.copy(tools.blueprint).lerp(tools.neutral,MathUtils.smoothstep(t,.12,.95))
        mesh.setColorAt(drawn++,tools.tint)
      })
      mesh.count=drawn
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
    })
    outline.setDrawRange(0,vertices)
    if(vertices) linePositions.needsUpdate=true
    if(annotation.current) {
      const point=tools.point.set(...annotationPoints[stage]).project(camera)
      const x=(point.x+1)*size.width/2
      const y=(1-point.y)*size.height/2
      annotation.current.style.transform=`translate(${x+24}px,${y-30}px)`
      annotation.current.style.opacity=String(MathUtils.smoothstep(value,stage*.25-.04,stage*.25+.12))
    }
    if(current.current!==goal) invalidate()
  })
  return <>
    <hemisphereLight args={['#d4e1ed','#4d3d2d',1.75]}/>
    <directionalLight position={[4,8,3]} intensity={3} color="#fff0d7" castShadow={quality > 0} key={profile.shadow} shadow-mapSize={[profile.shadow,profile.shadow]}
      shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={.025}/>
    {high && <Reflections/>}
    <Grid position={[0,-.74,0]} args={[32,32]} cellSize={.55} sectionSize={2.2} cellColor="#4a4b4d" sectionColor="#756d60" fadeDistance={24} fadeStrength={2}/>
    {quality > 0 && <mesh position={[0,-.75,0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[24,24]}/><shadowMaterial opacity={0.32}/></mesh>}
    {batches.map(({finish,parts},i) => {
      const [color,roughness,metalness]=palette[finish]
      const textured=['concrete','stone','masonry','wood'].includes(finish)
      return <instancedMesh key={finish} ref={mesh => {refs.current[i]=mesh; mesh?.instanceMatrix.setUsage(DynamicDrawUsage)}} args={[box,undefined,parts.length]} count={0} frustumCulled={false} castShadow={quality > 0 && finish!=='glass'} receiveShadow>
        <meshPhysicalMaterial color={color} roughness={roughness} metalness={metalness} map={textured ? texture : null}
          bumpMap={textured && high ? texture : null} bumpScale={.026} transparent={finish==='glass'} opacity={finish==='glass' ? .48 : 1}
          depthWrite={finish!=='glass'} clearcoat={high && finish==='glass' ? .7 : 0} envMapIntensity={finish==='glass' ? 1.3 : .38}/>
      </instancedMesh>
    })}
    {high && <lineSegments geometry={outline} frustumCulled={false}><lineBasicMaterial color="#94b2ac" transparent opacity={.52} depthWrite={false}/></lineSegments>}
  </>
}

function RenderStatus({active, quality, maxQuality, setQuality, onRendered}: {
  active: boolean; quality: Quality; maxQuality: Quality
  setQuality: (quality: Quality) => void; onRendered: (ready: boolean) => void
}) {
  const {gl, invalidate} = useThree()
  const displayed = useRef(false)
  const ceiling = useRef(maxQuality)
  const timing = useRef({last: 0, samples: 0, slow: 0, fast: 0})
  useEffect(() => {
    const canvas = gl.domElement
    let frame = 0
    const hide = () => {
      cancelAnimationFrame(frame)
      displayed.current = false
      onRendered(false)
    }
    const restore = () => {
      // Let Three restore its renderer state before scheduling a frame.
      frame = requestAnimationFrame(() => invalidate())
    }
    canvas.addEventListener('webglcontextlost', hide)
    canvas.addEventListener('webglcontextrestored', restore)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', hide)
      canvas.removeEventListener('webglcontextrestored', restore)
    }
  }, [gl, invalidate, onRendered])
  useEffect(() => {
    timing.current = {last: 0, samples: 0, slow: 0, fast: 0}
  }, [active, quality])
  useFrame(({scene, camera}) => {
    if (gl.getContext().isContextLost()) return
    gl.render(scene, camera)
    if (!displayed.current) {
      displayed.current = true
      onRendered(true)
    }
    const now = performance.now()
    const stats = timing.current
    const interval = now - stats.last
    stats.last = now
    // Ignore gaps between separate demand-rendered animation bursts.
    if (interval > 150 || interval < 4) return
    stats.samples++
    if (interval > 27) stats.slow++
    if (interval < 19) stats.fast++
    if (stats.samples < 30) return
    if (stats.slow >= 10 && quality > 0) {
      ceiling.current = quality === 2 ? 1 : 0
      setQuality(ceiling.current)
    } else if (stats.fast >= 28 && quality < ceiling.current) {
      setQuality(quality === 0 ? 1 : 2)
    }
    timing.current = {last: now, samples: 0, slow: 0, fast: 0}
  }, 1)
  return null
}

class RenderBoundary extends Component<{children:ReactNode; onFailure:() => void}, {failed:boolean}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function SceneCanvas({active, maxDpr, pixelBudget, antialias, shadows, onFailure, children}: {
  active:boolean; maxDpr:number; pixelBudget:number; antialias:boolean
  shadows:boolean; onFailure:() => void; children:ReactNode
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const root = useRef<ReturnType<typeof createRoot> | null>(null)
  const [size, setSize] = useState({width:0,height:0})

  useLayoutEffect(() => {
    const container = canvas.current?.parentElement
    if (!container) return
    const measure = () => {
      const {width,height} = container.getBoundingClientRect()
      setSize(current => current.width === width && current.height === height ? current : {width,height})
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  // Keep the renderer across effect replays and dispose it when React removes the canvas.
  useInsertionEffect(() => () => {
    root.current?.unmount()
    root.current = null
  }, [])

  useLayoutEffect(() => {
    if (!canvas.current || size.width <= 0 || size.height <= 0) return
    const renderer = root.current ??= createRoot(canvas.current)
    let current = true
    void renderer.configure({
      size:{top:0,left:0,...size},
      camera:{position:[8,7,10],fov:44},
      shadows,
      dpr:renderDpr(size.width,size.height,maxDpr,pixelBudget),
      frameloop:active ? 'demand' : 'never',
      gl:{alpha:true,antialias,failIfMajorPerformanceCaveat:true},
    }).then(() => {
      if (current) renderer.render(<RenderBoundary onFailure={onFailure}>{children}</RenderBoundary>)
    }).catch(() => { if (current) onFailure() })
    return () => { current = false }
  }, [active, antialias, children, maxDpr, onFailure, pixelBudget, shadows, size])

  return <canvas ref={canvas} style={{display:'block',width:'100%',height:'100%'}}/>
}

export default function Scene({progress, active, stage, annotation, onRendered}: {
  progress: MotionValue<number>; active: boolean; stage: number
  annotation: RefObject<HTMLDivElement|null>; onRendered: (ready: boolean) => void
}) {
  const [device] = useState(renderDevice)
  const economical = device.constrained || device.saveData
  const maxQuality = device.veryLimited || device.saveData ? 0 : economical ? 1 : 2
  const [quality, setQuality] = useState<Quality>(economical ? 0 : 1)
  const [failed, setFailed] = useState(false)
  const onFailure = useCallback(() => {
    onRendered(false)
    setFailed(true)
  }, [onRendered])
  const profile = profiles[quality]
  if (failed) return null
  return <div className="webgl" aria-hidden="true" data-quality={profile.name}>
    <SceneCanvas shadows={quality > 0} active={active} maxDpr={device.mobile ? profile.mobileDpr : profile.dpr}
      pixelBudget={economical ? 420_000 : device.mobile ? 640_000 : 1_100_000}
      antialias={device.mobile && !economical} onFailure={onFailure}>
      <Assembly progress={progress} quality={quality} active={active} stage={stage} annotation={annotation}/>
      <RenderStatus active={active} quality={quality} maxQuality={maxQuality} setQuality={setQuality} onRendered={onRendered}/>
    </SceneCanvas>
  </div>
}
