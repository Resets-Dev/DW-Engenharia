import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Building2, ChevronLeft, ChevronRight, HardHat, MapPin, Menu, MessageCircle, Plus, Ruler, X } from 'lucide-react'
import { company, faqs, nav, photos, services, stages } from './content'
import BuildStory from './BuildStory'
import Hero from './Hero'
import BrandLink from './BrandLink'
import { legalPaths } from './legalPaths'
import UpdateNotice from './UpdateNotice'
import { updateNotice } from './updateNoticeConfig'

const analyticsEnabled = import.meta.env.VITE_ANALYTICS_ENABLED === 'true'
  && /^G-[A-Z0-9]{6,20}$/.test(import.meta.env.VITE_GA_MEASUREMENT_ID ?? '')
const Analytics = analyticsEnabled ? lazy(() => import('./Analytics')) : null
const quoteFields = [
  ['nome','Nome',100,'Informe seu nome.'],
  ['servico','Serviço',100,'Selecione um tipo de serviço.'],
  ['etapa','Etapa',100,'Selecione a etapa da obra.'],
  ['area','Área ou medida',80,'Informe a área ou escreva “a definir”.'],
  ['local','Bairro ou cidade',100,'Informe o bairro ou a cidade.'],
  ['descricao','Descrição',700,'Descreva o que você precisa.'],
] as const
type QuoteKey = typeof quoteFields[number][0]
const stageOptions = ['Planejamento', ...stages.map(stage => stage.title), 'Reforma em andamento', 'Outra']


function Header() {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const header = useRef<HTMLElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!sentinel.current) return
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!menu) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenu(false)
    }
    const desktop = matchMedia('(min-width: 821px)')
    const closeOnDesktop = () => { if (desktop.matches) setMenu(false) }
    document.addEventListener('pointerdown', closeOutside)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [menu])
  return <><div ref={sentinel} aria-hidden="true" style={{position:'absolute', top:24, width:1, height:1}}/>
  <header ref={header} className={scrolled ? 'header scrolled' : 'header'} onKeyDown={e => {
    if (e.key === 'Escape' && menu) { setMenu(false); toggle.current?.focus() }
  }}>
    <div className="shell header-inner">
      <BrandLink href="#inicio"/>
      <button ref={toggle} className="menu-toggle" type="button" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      <nav id="main-nav" className={menu ? 'open' : ''} aria-label="Principal">{nav.map(([label, id]) => <a key={id} href={'#' + id} onClick={() => setMenu(false)}>{label}</a>)}</nav>
      <a data-commercial href="#contato" className="button header-cta" onClick={() => setMenu(false)}><MessageCircle size={16}/> Solicitar orçamento</a>
    </div>
  </header></>
}

function Gallery() {
  const [current, setCurrent] = useState(0)
  const [opened, setOpened] = useState(false)
  const touchStart = useRef<{x:number; y:number} | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const move = (delta: number) => setCurrent(i => (i + delta + photos.length) % photos.length)
  const keys = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  return <section id="obras" className="section paper"><div className="shell">
    <p className="eyebrow">Portfólio</p><div className="section-head"><h2>Direto do canteiro.</h2><p>Registros da execução e das estruturas em obra.</p></div>
    <div className="gallery">{photos.map((photo, i) => <button type="button" key={photo.src} onClick={e => {
      trigger.current = e.currentTarget
      setCurrent(i)
      setOpened(true)
      dialog.current?.showModal()
    }} aria-label={'Ampliar foto: ' + photo.alt}><img src={photo.src} srcSet={photo.srcSet} sizes={i === 1 || i === 2 ? "(max-width: 680px) calc(50vw - 22px), 30vw" : "(max-width: 680px) calc(100vw - 36px), 36vw"} width={photo.width} height={photo.height} alt="" loading="lazy" decoding="async"/><span><Plus size={20}/></span></button>)}</div>
    <dialog ref={dialog} aria-label="Galeria de obras" onKeyDown={keys} onClose={() => { setOpened(false); trigger.current?.focus() }} onClick={e => { if(e.target === e.currentTarget) dialog.current?.close() }}>
      <div className="lightbox"><button className="icon close" aria-label="Fechar galeria" onClick={() => dialog.current?.close()}><X/></button>
      {opened && <img src={photos[current].src} width={photos[current].width} height={photos[current].height} alt={photos[current].alt}
        onTouchStart={e => { touchStart.current = e.touches.length === 1 ? {x:e.touches[0].clientX, y:e.touches[0].clientY} : null }}
        onTouchCancel={() => { touchStart.current = null }}
        onTouchEnd={e => {
          const start = touchStart.current
          touchStart.current = null
          if (!start || e.touches.length) return
          const dx = e.changedTouches[0].clientX - start.x
          const dy = e.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
        }}/> }
      <div className="lightbox-nav"><button className="icon" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft/></button><p aria-live="polite">{current + 1} / {photos.length} · {photos[current].alt}</p><button className="icon" aria-label="Próxima foto" onClick={() => move(1)}><ChevronRight/></button></div></div>
    </dialog>
  </div></section>
}

function Quote({service, setService}: {service: string; setService: (service: string) => void}) {
  const [prepared, setPrepared] = useState<{url: string; service: string} | null>(null)
  const [errors, setErrors] = useState<Partial<Record<QuoteKey, string>>>({})
  const [interactive, setInteractive] = useState(false)
  const lastOpening = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => setInteractive(true), [])
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const nextErrors: Partial<Record<QuoteKey, string>> = {}
    const lines = quoteFields.map(([key,label,limit,required]) => {
      const value = String(data.get(key) ?? '').trim().replace(/[^\S\n]+/g, ' ')
      if (!value) nextErrors[key] = required
      else if (value.length > limit) nextErrors[key] = 'Use até ' + limit + ' caracteres.'
      else if (key === 'servico' && !services.some(option => option.title === value)) nextErrors[key] = required
      else if (key === 'etapa' && !stageOptions.includes(value)) nextErrors[key] = required
      return label + ': ' + value
    })
    setErrors(nextErrors)
    const first = quoteFields.find(([key]) => nextErrors[key])
    if (first) {
      setPrepared(null)
      const input = form.elements.namedItem(first[0])
      if (input instanceof HTMLElement) requestAnimationFrame(() => {
        if (formRef.current === form) input.focus()
      })
      return
    }
    const now = Date.now()
    if (now - lastOpening.current < 1500) return
    lastOpening.current = now
    const link = company.whatsapp + '?text=' + encodeURIComponent(['Olá! Gostaria de solicitar um orçamento.', '', ...lines].join('\n'))
    setPrepared({url: link, service})
    document.dispatchEvent(new Event('dw:quote'))
    window.open(link, '_blank', 'noopener,noreferrer')
  }
  const field = (key: QuoteKey) => ({
    name:key,
    disabled:!interactive,
    'aria-labelledby':'label-' + key,
    'aria-invalid':errors[key] ? true : undefined,
    'aria-describedby':errors[key] ? 'erro-' + key : undefined,
  })
  const error = (key: QuoteKey) => errors[key] && <span className="field-error" id={'erro-' + key}>{errors[key]}</span>
  return <section id="contato" className="section quote"><div className="shell quote-grid">
    <div><p className="eyebrow">Orçamento</p><h2>Vamos falar<br/>sobre sua obra?</h2><p>Conte o que você precisa e em que etapa está a obra.</p>
    <a className="contact-link" href={company.whatsapp}><MessageCircle size={19}/>{company.phone}</a><p className="location"><MapPin size={18}/>{company.area}</p></div>
    <form ref={formRef} noValidate onSubmit={submit} onChange={event => {
      const input = event.target
      if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement || input instanceof HTMLTextAreaElement)) return
      if (errors[input.name as QuoteKey]) setErrors(previous => ({...previous,[input.name]:undefined}))
      setPrepared(null)
    }} aria-describedby="quote-note">
      <label><span id="label-nome">Nome</span><input {...field('nome')} autoComplete="name" required maxLength={100} placeholder="Seu nome"/>{error('nome')}</label>
      <label><span id="label-servico">Tipo de serviço</span><select {...field('servico')} value={service} onChange={event => setService(event.currentTarget.value)} required><option value="" disabled>Selecione</option>{services.map(s => <option key={s.title}>{s.title}</option>)}</select>{error('servico')}</label>
      <label><span id="label-etapa">Etapa da obra</span><select {...field('etapa')} defaultValue="" required><option value="" disabled>Selecione</option>{stageOptions.map(option => <option key={option}>{option}</option>)}</select>{error('etapa')}</label>
      <label><span id="label-area">Área ou medida aproximada</span><input {...field('area')} required maxLength={80} placeholder="Ex. 80 m² ou a definir"/>{error('area')}</label>
      <label className="full"><span id="label-local">Bairro ou cidade</span><input {...field('local')} autoComplete="address-level2" required maxLength={100} placeholder="Onde fica a obra?"/>{error('local')}</label>
      <label className="full"><span id="label-descricao">Descrição da necessidade</span><textarea {...field('descricao')} required rows={4} maxLength={700} placeholder="Conte um pouco sobre o que você precisa"/>{error('descricao')}</label>
      <div className="full"><p id="quote-note">Ao continuar, uma conversa será aberta no WhatsApp com os dados preenchidos.</p>
      <p className="form-privacy"><a href={legalPaths.privacidade}>Como os dados do orçamento são usados</a></p>
      {Object.values(errors).some(Boolean) && <p className="field-error" role="alert">Revise os campos indicados.</p>}
      <button disabled={!interactive} type="submit" className="button primary"><MessageCircle size={18}/> Continuar no WhatsApp</button>
      {prepared?.service === service && <p role="status"><a href={prepared.url} target="_blank" rel="noreferrer">Abrir mensagem preparada no WhatsApp</a></p>}</div>
    </form>
  </div></section>
}

export default function App() {
  const icons = [Building2, HardHat, Ruler]
  const [mounted, setMounted] = useState(false)
  useEffect(() => { if (analyticsEnabled) setMounted(true) }, [])
  const [service, setService] = useState('')
  const [noticePending, setNoticePending] = useState<boolean>(updateNotice.enabled)
  const releaseNotice = useCallback(() => setNoticePending(false), [])
  return <>
    <a className="skip" href="#main">Pular para o conteúdo</a><Header/>
    <main id="main" tabIndex={-1}>
      <Hero deferBrand={noticePending}/>
      <BuildStory/>
      <section id="sobre" className="section paper"><div className="shell about">
        <figure className="about-photo"><div className="photo-mask"><img src={photos[4].src} srcSet={photos[4].srcSet} sizes="(max-width: 680px) calc(100vw - 54px), 45vw" width={photos[4].width} height={photos[4].height} alt={photos[4].alt} loading="lazy" decoding="async"/></div><figcaption>Registro de canteiro · DW Engenharia</figcaption></figure>
        <div className="about-copy"><p className="eyebrow"><img className="about-mark" src={company.monogram} alt="" width="42" height="42" loading="lazy" decoding="async"/>Sobre a DW Engenharia</p><h2>Engenharia presente <em>em cada etapa.</em></h2><p>A DW Engenharia executa obras e reformas em Manaus e região metropolitana. Um engenheiro civil acompanha o trabalho da fundação ao acabamento, com responsabilidade técnica durante a execução.</p>
        <ul className="differences"><li><HardHat/> Acompanhamento do início ao fim</li><li><Building2/> Construções completas e reformas</li><li><MapPin/> {company.area}</li></ul></div>
      </div></section>
      <section id="servicos" className="section services"><div className="shell">
        <p className="eyebrow">Serviços</p><div className="section-head"><h2>O que executamos.</h2></div>
        <div className="service-grid">{services.map((s, i) => { const Icon = icons[i]; return <article key={s.title}><span className="service-index" aria-hidden="true">0{i + 1}<Icon size={32} strokeWidth={1.15}/></span><h3>{s.title}</h3><p>{s.text}</p><a data-commercial href="#contato" onClick={() => setService(s.title)}>Orçar este serviço</a></article> })}</div>
      </div></section>
      <Gallery/>
      <section className="section paper faq"><div className="shell faq-grid"><div><p className="eyebrow">Perguntas frequentes</p><h2>Dúvidas sobre<br/>a execução?</h2></div><div>{faqs.map(([q,a]) => <details key={q}><summary>{q}<Plus size={19}/></summary><p>{a}</p></details>)}</div></div></section>
      <Quote service={service} setService={setService}/>
    </main>
    <footer><div className="shell footer-grid"><div className="footer-brand"><BrandLink href="#inicio"/><p>Engenharia civil, construção e reformas.</p></div>
    <nav aria-label="Rodapé">{nav.map(([label,id]) => <a key={id} href={'#'+id}>{label}</a>)}</nav>
    <div>{services.map(s => <a key={s.title} href="#servicos">{s.title}</a>)}</div><div><p>{company.area}</p><a href={company.whatsapp}>{company.phone}</a><nav className="legal-links" aria-label="Informações legais"><a href={legalPaths.privacidade}>Política de Privacidade</a><a href={legalPaths.termos}>Termos de Uso</a></nav>{mounted && Analytics && <Suspense fallback={null}><Analytics/></Suspense>}</div>
    </div></footer>
    {noticePending && <UpdateNotice onRelease={releaseNotice}/>}
  </>
}
