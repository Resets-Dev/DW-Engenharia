import { useEffect, useRef, useState } from 'react'
import { legalPaths } from './legalPaths'

type Preference = 'accepted' | 'rejected'
const storageKey = 'dw-analytics-v1'
const tagId = import.meta.env.VITE_GA_MEASUREMENT_ID ?? ''
const disableKey = `ga-disable-${tagId}` as const
type TagWindow = { dataLayer?: IArguments[]; [key: `ga-disable-${string}`]: boolean | undefined }

function preference(): Preference | null {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved === 'accepted' || saved === 'rejected' ? saved : null
  } catch { return null }
}

function tag(...args: unknown[]) {
  if (!args.length) return
  const client = window as unknown as TagWindow
  client.dataLayer ??= []
  // eslint-disable-next-line prefer-rest-params -- gtag.js expects an Arguments object for commands.
  client.dataLayer.push(arguments)
}

function startAnalytics() {
  const client = window as unknown as TagWindow
  client[disableKey] = false
  tag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'})
  tag('js', new Date())
  const context = {page_location:location.origin + '/', page_referrer:''}
  tag('config', tagId, {...context, send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false})
  tag('event','page_view',context)
  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId
  script.onload = () => { script.dataset.loaded = 'true' }
  document.head.append(script)
  return script
}

function clearAnalyticsCookies() {
  const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0])
  for (const name of names.filter(name => name === '_ga' || name.startsWith('_ga_'))) {
    document.cookie = name + '=; Max-Age=0; Path=/'
    document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname
    const labels = location.hostname.split('.')
    for (let index = 1; index < labels.length - 1; index++) {
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + labels.slice(index).join('.')
    }
  }
}

export default function Analytics() {
  const [choice, setChoice] = useState<Preference | null>(preference)
  const [allow, setAllow] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const script = useRef<HTMLScriptElement | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const impressions = useRef(new Set<string>())

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setChoice(preference())
    }
    window.addEventListener('storage',sync)
    return () => window.removeEventListener('storage',sync)
  }, [])

  useEffect(() => {
    const client = window as unknown as TagWindow
    if (choice !== 'accepted') {
      client[disableKey] = true
      if (script.current) {
        tag('consent','update',{analytics_storage:'denied'})
        if (script.current.dataset.loaded !== 'true') { script.current.remove(); script.current = null }
      }
      if (choice === 'rejected') clearAnalyticsCookies()
      return
    }
    if (!script.current) script.current = startAnalytics()
    else {
      client[disableKey] = false
      tag('consent','update',{analytics_storage:'granted'})
    }
    const send = (event: string) => tag('event',event,{page_location:location.origin + '/',page_referrer:''})
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest('a')
      if (anchor?.hostname === 'wa.me') send('whatsapp_click')
      else if (anchor?.matches('[data-commercial]')) send('commercial_cta_click')
    }
    const quote = () => send('quote_whatsapp_open')
    const observer = new IntersectionObserver(entries => {
      for (const {intersectionRatio,target} of entries) {
        if (intersectionRatio < .2 || impressions.current.has(target.id)) continue
        impressions.current.add(target.id)
        send(target.id === 'servicos' ? 'services_view' : 'gallery_view')
        observer.unobserve(target)
      }
    }, {threshold:.2})
    document.querySelectorAll('#servicos,#obras').forEach(section => observer.observe(section))
    document.addEventListener('click',click)
    document.addEventListener('dw:quote',quote)
    return () => {
      observer.disconnect()
      document.removeEventListener('click',click)
      document.removeEventListener('dw:quote',quote)
    }
  }, [choice])

  function save(next: Preference) {
    if (next === 'rejected') {
      (window as unknown as TagWindow)[disableKey] = true
      clearAnalyticsCookies()
    }
    try { localStorage.setItem(storageKey,next) } catch { /* Keep the choice in memory. */ }
    setChoice(next)
    dialog.current?.close()
  }

  function openPreferences(button: HTMLButtonElement) {
    trigger.current = button
    setAllow(choice === 'accepted')
    dialog.current?.showModal()
  }

  return <>
    <button type="button" className="cookie-link" onClick={event => openPreferences(event.currentTarget)}>Preferências de análise</button>
    {!choice && <aside className="consent-panel" aria-label="Análise de visitas">
      <p>Autoriza medição opcional de visitas pelo Google Analytics? <a href={legalPaths.privacidade}>Política de Privacidade</a></p>
      <div className="consent-actions">
        <button type="button" className="button outline" onClick={() => save('rejected')}>Recusar</button>
        <button type="button" className="button outline" onClick={() => save('accepted')}>Aceitar</button>
        <button type="button" className="cookie-link" onClick={event => openPreferences(event.currentTarget)}>Personalizar</button>
      </div>
    </aside>}
    <dialog ref={dialog} className="consent-dialog" aria-labelledby="consent-title" onClose={() => trigger.current?.focus()}>
      <h2 id="consent-title">Preferências de análise</h2>
      <p>A análise de visitas é opcional.</p>
      <label><input type="checkbox" checked={allow} onChange={event => setAllow(event.currentTarget.checked)}/> Permitir Google Analytics</label>
      <div className="consent-actions">
        <button className="button outline" type="button" onClick={() => save(allow ? 'accepted' : 'rejected')}>Salvar preferências</button>
        <button className="button outline" type="button" onClick={() => dialog.current?.close()}>Fechar</button>
      </div>
    </dialog>
  </>
}
