import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { renderDevice } from './renderQuality'

const BrandScene = lazy(() => import('./BrandScene'))

class BrandBoundary extends Component<{children: ReactNode; onFailure: () => void}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function BrandRuntime({stage, played, learnedCap, onRendered, onFailure}: {
  stage: RefObject<HTMLDivElement | null>
  played: RefObject<boolean>
  learnedCap: RefObject<number>
  onRendered: (ready: boolean) => void
  onFailure: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [surface, setSurface] = useState<{context: WebGL2RenderingContext; mobile: boolean; constrained: boolean} | null>(null)
  useEffect(() => {
    const {mobile, constrained} = renderDevice()
    try {
      const context = canvas.current?.getContext('webgl2', {
        alpha: true, antialias: !constrained, failIfMajorPerformanceCaveat: true,
      })
      if (context) setSurface({context, mobile, constrained})
      else onFailure()
    } catch {
      onFailure()
    }
  }, [onFailure])

  return <>
    <canvas className="brand-canvas" ref={canvas} aria-hidden="true"/>
    {surface && <BrandBoundary onFailure={onFailure}><Suspense fallback={null}>
      <BrandScene stage={stage} played={played} learnedCap={learnedCap} onRendered={onRendered} onFailure={onFailure} {...surface}/>
    </Suspense></BrandBoundary>}
  </>
}

export default function BrandStage({ deferred }: { deferred: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  const played = useRef(false)
  const learnedCap = useRef(Infinity)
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
    const device = renderDevice()
    let inView = false
    let idle = 0
    let timer = 0
    const sync = () => {
      window.cancelIdleCallback?.(idle)
      window.clearTimeout(timer)
      if (!inView || document.hidden || motion.matches || device.saveData || device.veryLimited) {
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
    <img className="brand-poster" src="/media/dw-escultura.webp"
      srcSet="/media/dw-escultura-640.webp 640w, /media/dw-escultura.webp 960w"
      sizes="(max-height: 500px) and (orientation: landscape) min(47vw, 64svh), (max-width: 365px) min(100vw, 37svh), (max-width: 760px) min(101vw, 47svh, 525px), min(56vw, calc(100svh - 184px), 760px)"
      width="960" height="960" alt="DW Engenharia" fetchPriority="high" decoding="async"/>
    {active && !failed && <BrandRuntime stage={stage} played={played} learnedCap={learnedCap} onRendered={setRendered} onFailure={fail}/>}
  </div>
}
