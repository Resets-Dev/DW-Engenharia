import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { Layers3 } from 'lucide-react'
import { stages } from './content'

const Scene = lazy(() => import('./Scene'))
const notes = ['Sapatas e vigas de fundação','Pórticos e lajes','Vãos e divisões internas','Cobertura e esquadrias']
const callouts = ['Sapatas','Laje','Vedação','Cobertura']

class SceneBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  render() { return this.state.failed ? null : this.props.children }
}



export default function BuildStory() {
  const target = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const annotation = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [rendered, setRendered] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const stageIndex = useRef(0)
  const attempted = useRef(false)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (preference.matches) setRendered(false)
      setReduced(preference.matches)
    }
    sync()
    preference.addEventListener('change', sync)
    return () => {
      preference.removeEventListener('change', sync)
    }
  }, [])
  const {scrollYProgress} = useScroll({target, offset: ['start 35%', 'end 70%']})
  useMotionValueEvent(scrollYProgress, 'change', progress => {
    if (rail.current) rail.current.style.transform = `scaleX(${progress})`
    const next = Math.min(3, Math.floor(progress * 4))
    if (next !== stageIndex.current) {
      stageIndex.current = next
      setActive(next)
    }
  })
  useEffect(() => {
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches || !viewport.current) return
    const element = viewport.current
    let inView = false
    const sync = () => setVisible(inView && !document.hidden)
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      if (attempted.current) { preload.disconnect(); return }
      attempted.current = true
      try {
        const context = document.createElement('canvas').getContext('webgl2', {failIfMajorPerformanceCaveat: true})
        if (context) {
          context.getExtension('WEBGL_lose_context')?.loseContext()
          setReady(true)
        }
      } catch {
        // The schematic remains available if the browser disallows WebGL.
      }
      preload.disconnect()
    }, {rootMargin: '160px'})
    visibility.observe(element)
    preload.observe(element)
    document.addEventListener('visibilitychange', sync)
    return () => {
      visibility.disconnect()
      preload.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [reduced])
  return <section id="etapas" className="section story"><div className="shell">
    <p className="eyebrow">Etapas da obra</p><div className="section-head story-head"><h2>Como uma obra<br/><em>ganha forma.</em></h2><p>Acompanhe a evolução de uma estrutura, das primeiras sapatas aos detalhes finais.</p></div>
    <div className="story-layout" ref={target}>
      <div className="story-visual"><div className="viewport" data-rendered={rendered} ref={viewport}>
        <div aria-hidden="true" className="schematic">
          <div className="schematic-base"/>
          {active >= 1 && <div className="schematic-frame"/>}
          {active >= 2 && <div className="schematic-walls"/>}
          {active >= 3 && <div className="schematic-roof"/>}
        </div>
        {ready && !reduced && <SceneBoundary><Suspense fallback={null}><Scene progress={scrollYProgress} active={visible} onRendered={setRendered} stage={active} annotation={annotation}/></Suspense></SceneBoundary>}
        {ready && !reduced && <div ref={annotation} className="model-callout" aria-hidden="true">{callouts[active]}</div>}
        <div className="viewport-finish" aria-hidden="true"/>
        <div className="viewport-caption"><Layers3 size={15}/> Estudo conceitual <span>0{active + 1} / 04</span></div>
        <p className="stage-note" key={active}>{notes[active]}</p>
      </div>
      <div className="progress-rail" aria-hidden="true"><div ref={rail}/></div>
      <nav className="steps" aria-label="Etapas da construção">{stages.map((stage, i) => <a href={'#etapa-' + (i + 1)} key={stage.title} aria-current={i === active ? 'step' : undefined} >{stage.title}</a>)}</nav></div>
      <div className="story-text">{stages.map((stage, i) => <article id={'etapa-' + (i + 1)} key={stage.title} className={active === i ? 'stage active' : 'stage'}>
        <p className="eyebrow">0{i + 1}</p><h3>{stage.title}</h3><p>{stage.text}</p>
      </article>)}</div>
    </div>
  </div></section>
}
