import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'

const BrandScene = lazy(() => import('./BrandScene'))

class BrandBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  render() { return this.state.failed ? null : this.props.children }
}

function BrandRuntime({stage, played, onRendered, onFailure}: {
  stage: RefObject<HTMLDivElement | null>
  played: RefObject<boolean>
  onRendered: (ready: boolean) => void
  onFailure: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [surface, setSurface] = useState<{context: WebGL2RenderingContext; low: boolean} | null>(null)
  useEffect(() => {
    const device = navigator as Navigator & {deviceMemory?: number}
    const low = (device.deviceMemory ?? 8) <= 4 || device.hardwareConcurrency <= 4 || matchMedia('(pointer: coarse)').matches
    try {
      const context = canvas.current?.getContext('webgl2', {
        alpha: true, antialias: !low, failIfMajorPerformanceCaveat: true,
      })
      if (context) setSurface({context, low})
      else onFailure()
    } catch {
      onFailure()
    }
  }, [onFailure])

  return <>
    <canvas className="brand-canvas" ref={canvas} aria-hidden="true"/>
    {surface && <BrandBoundary><Suspense fallback={null}>
      <BrandScene stage={stage} played={played} onRendered={onRendered} onFailure={onFailure} {...surface}/>
    </Suspense></BrandBoundary>}
  </>
}

export default function BrandStage({ deferred }: { deferred: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  const played = useRef(false)
  const [active, setActive] = useState(false)
  const [rendered, setRendered] = useState(false)
  const [failed, setFailed] = useState(false)
  const fail = useCallback(() => {
    setRendered(false)
    setFailed(true)
  }, [])

  useEffect(() => {
    const element = stage.current
    if (!element || deferred) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const device = navigator as Navigator & {deviceMemory?: number; connection?: {saveData?: boolean}}
    let inView = false
    let idle = 0
    let timer = 0
    const sync = () => {
      window.cancelIdleCallback?.(idle)
      window.clearTimeout(timer)
      if (!inView || document.hidden || motion.matches || device.connection?.saveData
        || (device.deviceMemory ?? 8) <= 2 || device.hardwareConcurrency <= 2) {
        setActive(false)
        setRendered(false)
        return
      }
      if (document.readyState !== 'complete') return
      // Schedule the renderer after the first view and its poster have loaded.
      const enable = () => setActive(true)
      if (window.requestIdleCallback) idle = window.requestIdleCallback(enable, {timeout: 800})
      else timer = window.setTimeout(enable, 180)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .72
      sync()
    }, {threshold: .72})
    // Observe the square art area, so the scene can run on short mobile screens.
    observer.observe(element)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('load', sync)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('load', sync)
      window.cancelIdleCallback?.(idle)
      window.clearTimeout(timer)
    }
  }, [deferred])

  return <div ref={stage} className="brand-stage" data-rendered={rendered}>
    <picture>
      <source media="(max-width: 760px), (max-height: 500px) and (orientation: landscape)" srcSet="/media/dw-escultura-640.webp"/>
      <img className="brand-poster" src="/media/dw-escultura.webp"
        srcSet="/media/dw-escultura-640.webp 640w, /media/dw-escultura.webp 960w"
        sizes="min(56vw, calc(100vh - 184px), 760px)"
        width="960" height="960" alt="DW Engenharia" fetchPriority="high" decoding="async"/>
    </picture>
    {active && !failed && <BrandRuntime stage={stage} played={played} onRendered={setRendered} onFailure={fail}/>}
  </div>
}
