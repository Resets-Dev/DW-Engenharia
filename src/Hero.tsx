import { useRef } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { ArrowDown, MessageCircle } from 'lucide-react'
import { company } from './content'
import BrandStage from './BrandStage'

export default function Hero({ deferBrand }: { deferBrand: boolean }) {
  const section = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const {scrollYProgress} = useScroll({ target:section, offset:['start start','end start'] })
  useMotionValueEvent(scrollYProgress,'change',progress => {
    if (reducedMotion) return
    scene.current?.style.setProperty('--architecture-drift', `${progress*15}%`)
    scene.current?.style.setProperty('--axes-drift', `${progress*-12}%`)
    scene.current?.style.setProperty('--light-drift', `${progress*24}%`)
  })
  return <section ref={section} className="hero cinematic brand-hero" id="inicio">
    <div ref={scene} className="hero-set" aria-hidden="true">
      <div className="hero-atmosphere"/>
      <div className="architecture-plane">
        <img src="/media/arquitetura-800.webp" srcSet="/media/arquitetura-640.webp 640w, /media/arquitetura-800.webp 800w, /media/arquitetura-960.webp 960w, /media/arquitetura-1280.webp 1280w" sizes="(max-width: 760px) 100vw, 64vw" alt="" width="1536" height="1024"/>
      </div>
      <div className="cinema-grade"/>
      <div className="hero-axes"><i/><i/><i/><i/></div>
    </div>
    <div className="shell hero-inner">
      <div className="hero-copy">
        <p className="eyebrow hero-kicker">Engenharia civil em Manaus</p>
        <h1 tabIndex={-1}><span><b>Da fundação ao</b></span>{' '}<span><em>acabamento.</em></span></h1>
        <p className="hero-desc">{company.description}</p>
        <div className="actions"><a data-commercial className="button primary" href="#obras">Conheça nossas obras</a><a data-commercial className="button outline" href="#contato"><MessageCircle size={17}/> Solicite um orçamento</a></div>
      </div>
      <BrandStage deferred={deferBrand}/>
      <div className="hero-bottom"><a href="#etapas"><ArrowDown size={16}/> Explore as etapas</a><span>Ilustração arquitetônica conceitual</span></div>
    </div>
  </section>
}
