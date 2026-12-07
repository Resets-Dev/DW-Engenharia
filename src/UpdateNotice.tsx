import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { updateNoticeKey } from './updateNoticeConfig'
import './updateNotice.css'

const improvements = [
  'Maior protagonismo da marca.',
  'Nova apresentação tridimensional da logo.',
  'Identidade visual mais marcante.',
  'Experiência adaptada para desktop e mobile.',
]

export default function UpdateNotice({ onRelease }: { onRelease: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const timer = useRef(0)

  useEffect(() => {
    const panel = dialog.current
    if (!panel) return
    const demo = new URLSearchParams(location.search).get('atualizacao') === '1'
    let seen = false
    try {
      seen = localStorage.getItem(updateNoticeKey) === 'seen'
    } catch {
      // The visit remains usable when the browser blocks persistent storage.
    }
    if (seen && !demo) {
      onRelease()
      return
    }
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    panel.showModal()
    return () => {
      window.clearTimeout(timer.current)
      if (panel.open) panel.close()
    }
  }, [onRelease])

  function dismiss(explore = false) {
    const panel = dialog.current
    if (!panel?.open || panel.dataset.exiting) return
    panel.dataset.exiting = 'true'
    try {
      localStorage.setItem(updateNoticeKey, 'seen')
    } catch {
      // Closing never depends on storage permissions.
    }
    const finish = () => {
      panel.close()
      const heroTitle = document.querySelector<HTMLElement>('#inicio h1')
      if (explore) window.scrollTo({ top: 0, behavior: 'instant' })
      const previous = previousFocus.current
      const target = explore || !previous?.isConnected || previous === document.body ? heroTitle : previous
      target?.focus({ preventScroll: true })
      onRelease()
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else timer.current = window.setTimeout(finish, 280)
  }

  return <dialog ref={dialog} className="update-notice" aria-labelledby="update-title" aria-describedby="update-description"
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <div className="update-notice__interior">
      <button className="update-notice__close" type="button" aria-label="Fechar comunicado" onClick={() => dismiss()}><X size={20} aria-hidden="true"/></button>
      <p className="update-notice__identity">DW Engenharia <span>/</span> Evolução Digital</p>
      <svg className="update-notice__seal" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <path className="update-notice__seal-frame" d="M28 2 51 15v26L28 54 5 41V15Z"/>
        <path className="update-notice__check" d="m18 28 7 7 13-14" pathLength="1"/>
      </svg>
      <h2 id="update-title">Sua identidade. <em>Em destaque.</em></h2>
      <p id="update-description">Conforme solicitado, aprimoramos a presença visual da DW Engenharia, proporcionando mais destaque, personalidade e impacto à sua identidade.</p>
      <ul className="update-notice__improvements" role="list">
        {improvements.map(item => <li key={item}>{item}</li>)}
      </ul>
      <button type="button" className="button primary update-notice__action" onClick={() => dismiss(true)}>
        Explorar nova experiência <ArrowUpRight size={17} aria-hidden="true"/>
      </button>
      <p className="update-notice__credit">Desenvolvido com precisão por <strong>RESETS DEV.</strong></p>
    </div>
  </dialog>
}
