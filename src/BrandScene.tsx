import { createRoot, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { MathUtils, PCFShadowMap } from 'three'
import { brandCamera, brandEnvironment, brandLighting, brandPose, createBrand } from './brandModel'
import { renderDpr } from './renderQuality'

interface SceneProps {
  stage: RefObject<HTMLDivElement | null>
  played: RefObject<boolean>
  learnedCap: RefObject<number>
  onRendered: (rendered: boolean) => void
  onFailure: () => void
}

const ease = (value: number) => {
  const t = MathUtils.clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function MetalAssembly({image, animate, stage, onRendered, reduceResolution}: SceneProps & {
  image: HTMLImageElement
  animate: boolean
  reduceResolution: () => void
}) {
  const model = useMemo(() => createBrand(image), [image])
  const {scene, gl, invalidate} = useThree()
  const pointer = useRef({x: 0, y: 0})
  const timing = useRef({start: 0, last: 0, samples: 0, slow: 0, adjusted: false, rendered: false, presented: false})

  useEffect(() => {
    const environment = brandEnvironment()
    const lights = brandLighting(gl.shadowMap.enabled)
    scene.environment = environment
    scene.environmentIntensity = .92
    scene.add(model.assembly, lights.rig)
    invalidate()
    return () => {
      scene.remove(model.assembly, lights.rig)
      scene.environment = null
      lights.dispose()
      environment.dispose()
      model.dispose()
    }
  }, [gl, invalidate, model, scene])

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const update = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
      const {left, top, width, height} = element.getBoundingClientRect()
      pointer.current.x = MathUtils.clamp((event.clientX - left) / width * 2 - 1, -1, 1)
      pointer.current.y = MathUtils.clamp((event.clientY - top) / height * 2 - 1, -1, 1)
      invalidate()
    }
    const reset = () => {
      pointer.current.x = pointer.current.y = 0
      invalidate()
    }
    element.addEventListener('pointermove', update, {passive: true})
    element.addEventListener('pointerleave', reset)
    return () => {
      element.removeEventListener('pointermove', update)
      element.removeEventListener('pointerleave', reset)
    }
  }, [invalidate, stage])

  useFrame(({camera}) => {
    if (!model.assembly.parent || gl.getContext().isContextLost()) return
    const now = performance.now()
    const stats = timing.current
    if (!stats.start) stats.start = now
    const interval = now - stats.last
    stats.last = now
    const elapsed = animate ? (now - stats.start) / 1000 : 4
    const assembled = elapsed >= 2.85
    const material = ease((elapsed - .62) / 1.65)
    const design = ease(elapsed / .36)
    model.ink.opacity = design * (1 - ease((elapsed - 1.22) / 1.55)) * .75
    model.parts.forEach(({group, solids, lines, z, offset, delay}, i) => {
      const movement = ease((elapsed - .35 - delay) / 1.67)
      const separate = (1 - movement) * ease((elapsed - .3) / .46)
      const reveal = ease((elapsed - .53 - delay) / .4)
      group.position.set(offset[0] * separate, offset[1] * separate, z + offset[2] * separate)
      group.rotation.y = (i % 2 === 0 ? -.22 : .27) * separate
      solids.visible = reveal > .02
      solids.scale.z = Math.max(.02, reveal)
      lines.visible = model.ink.opacity > .01
    })
    scene.environmentIntensity = .48 + material * .44
    const interaction = ease((elapsed - 1.8) / 1.05)
    const targetYaw = brandPose.yaw - (1 - material) * .12 + pointer.current.x * .045 * interaction
    const targetPitch = brandPose.pitch + (1 - material) * .14 + pointer.current.y * .025 * interaction
    const rotation = model.assembly.rotation
    rotation.y = MathUtils.lerp(rotation.y, targetYaw, .15)
    rotation.x = MathUtils.lerp(rotation.x, targetPitch, .15)
    if (!assembled && elapsed > .4 && !stats.adjusted && interval >= 4 && interval < 160) {
      stats.samples++
      if (interval > 36) stats.slow++
      if (stats.samples >= 13) {
        if (stats.slow >= 9) {
          stats.adjusted = true
          reduceResolution()
        }
        stats.samples = stats.slow = 0
      }
    }
    gl.render(scene, camera)
    const drewModel = gl.info.render.triangles > 0 || gl.info.render.lines > 0
    if (!stats.rendered && drewModel && (model.ink.opacity > .12 || elapsed > .85)) {
      stats.rendered = true
      onRendered(true)
    }
    const settled = assembled && Math.abs(rotation.y - targetYaw) + Math.abs(rotation.x - targetPitch) <= .001
    if (settled && !stats.presented) {
      stats.presented = true
      gl.domElement.dataset.presented = 'true'
    }
    if (!settled) invalidate()
  }, 1)
  return null
}

export default function BrandScene(props: SceneProps & {context: WebGL2RenderingContext; mobile: boolean; constrained: boolean}) {
  const {stage, played, learnedCap, onFailure, context, mobile, constrained} = props
  const callbacks = useRef(props)
  useEffect(() => { callbacks.current = props }, [props])

  useEffect(() => {
    const canvas = context.canvas
    const element = stage.current
    if (!(canvas instanceof HTMLCanvasElement) || !element) return
    let live = true
    const image = new Image()
    const root = createRoot(canvas)
    const camera = brandCamera()
    const initialCap = constrained ? 1.45 : mobile ? 1.85 : 1.35
    const pixelBudget = mobile || constrained ? 650_000 : 1_100_000
    const getDpr = (width: number, cap: number) => renderDpr(width, width, cap, pixelBudget)
    let cap = Math.min(initialCap, learnedCap.current)
    const initialWidth = element.getBoundingClientRect().width
    const animate = !played.current
    const onLost = () => onFailure()
    canvas.addEventListener('webglcontextlost', onLost)
    const size = (width: number) => ({width, height: width, top: 0, left: 0})
    let observer: ResizeObserver | undefined
    const mount = async () => {
      image.src = '/media/logo.webp'
      await image.decode()
      if (!live) return
      await root.configure({
        size: size(initialWidth), camera, dpr: getDpr(initialWidth, cap), frameloop: 'demand',
        shadows: !constrained && !mobile && {type: PCFShadowMap},
        gl: {alpha: true, context},
      })
      if (!live) return
      const store = root.render(<MetalAssembly {...callbacks.current} image={image} animate={animate} reduceResolution={() => {
        const state = store.getState()
        learnedCap.current = cap = Math.max(1, Math.min(cap, state.viewport.dpr) * .8)
        state.setDpr(getDpr(state.size.width, cap))
      }} onRendered={() => {
        played.current = true
        callbacks.current.onRendered(true)
      }}/>)
      observer = new ResizeObserver(([entry]) => {
        const width = entry.contentRect.width
        if (live && width !== store.getState().size.width) {
          const state = store.getState()
          state.setSize(width, width)
          state.setDpr(getDpr(width, cap))
        }
      })
      observer.observe(element)
    }
    void mount().catch(() => { if (live) onFailure() })
    return () => {
      live = false
      observer?.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      root.unmount()
    }
  }, [constrained, context, learnedCap, mobile, onFailure, played, stage])

  return null
}
