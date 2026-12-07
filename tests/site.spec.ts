import { expect, test } from '@playwright/test'
import { updateNoticeKey } from '../src/updateNoticeConfig'

test.beforeEach(async ({page}) => {
  await page.addInitScript(key => localStorage.setItem(key, 'seen'), updateNoticeKey)
})

for (const [width, height] of [[320,568], [360,640], [375,667], [390,844], [414,896], [430,932], [768,1024], [1024,768], [1280,720], [1440,900], [1920,1080], [844,390]]) {
  test(`layout e navegação em ${width}px`, async ({page}, info) => {
    await page.setViewportSize({width, height})
    await page.emulateMedia({reducedMotion: 'reduce'})
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    await page.goto('/')
    await expect(page.getByRole('heading', {level:1})).toHaveText('Da fundação ao acabamento.')
    if (process.env.DW_QA_SCREENSHOTS) {
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({path: info.outputPath('inicio.png')})
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    if (width <= 820) await page.getByRole('button', {name:'Abrir menu'}).click()
    await page.getByRole('navigation', {name:'Principal'}).getByRole('link', {name:'Obras'}).click()
    if (width <= 820) await expect(page.getByRole('button', {name:'Abrir menu'})).toHaveAttribute('aria-expanded','false')
    const photo = page.getByRole('button', {name:/Ampliar foto/}).first()
    await photo.click()
    const gallery = page.getByRole('dialog')
    await expect(gallery).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(gallery.getByRole('img')).toHaveAttribute('src','/media/obra-2.jpg')
    await page.keyboard.press('Escape')
    await expect(photo).toBeFocused()
    expect(errors).toEqual([])
  })
}

test('etapas e formulário de orçamento', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(() => { window.open = () => null })
  await page.goto('/')
  await page.getByRole('navigation', {name:'Etapas da construção'}).getByRole('link',{name:'Construção'}).click()
  await expect(page.getByRole('heading',{name:'Construção',exact:true})).toBeInViewport()
  await page.getByText('Vocês fazem só construção ou também reforma?').click()
  await expect(page.getByText(/Fazemos construções completas/)).toBeVisible()
  await page.getByRole('link',{name:'Orçar este serviço'}).first().click()
  await expect(page.getByLabel('Tipo de serviço')).toHaveValue('Construção da fundação ao acabamento')
  await page.getByRole('button',{name:'Continuar no WhatsApp'}).click()
  await expect(page.getByLabel('Nome',{exact:true})).toBeFocused()
  await page.getByLabel('Nome',{exact:true}).fill('Joana')
  await page.getByLabel('Etapa da obra').selectOption('Planejamento')
  await page.getByLabel('Área ou medida aproximada').fill('80 m²')
  await page.getByLabel('Bairro ou cidade').fill('Manaus')
  await page.getByLabel('Descrição da necessidade').fill('Construção residencial')
  await page.getByRole('button',{name:'Continuar no WhatsApp'}).click()
  const link = await page.getByRole('link',{name:'Abrir mensagem preparada no WhatsApp'}).getAttribute('href')
  const url = new URL(link!)
  expect(url.origin + url.pathname).toBe('https://wa.me/5592994179490')
  expect(url.searchParams.get('text')).toContain('Nome: Joana')
  expect(url.searchParams.get('text')).toContain('Área ou medida: 80 m²')
})

test('cena WebGL opcional e progressão da estrutura', async ({page}, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await page.goto('/')
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'})
  await page.evaluate(() => document.fonts.ready)
  const supported = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  })
  const steps = page.getByRole('navigation', {name:'Etapas da construção'})
  await steps.getByRole('link', {name:'Construção',exact:true}).click()
  await expect(steps.getByRole('link', {name:'Construção',exact:true})).toHaveAttribute('aria-current','step')
  const readProgress = () => page.locator('.progress-rail > div').evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)
  const scrollBy = (top: number) => page.evaluate(amount => window.scrollBy({top:amount,behavior:'instant'}),top)
  await expect.poll(readProgress).toBeGreaterThan(.5)
  // Use instant scrolls to sample the continuous timeline independently of anchor easing.
  await page.evaluate(() => document.getElementById('etapa-3')?.scrollIntoView({behavior:'instant',block:'center'}))
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  const first = await readProgress()
  await scrollBy(22)
  await expect.poll(readProgress).toBeGreaterThan(first+.008)
  const second = await readProgress()
  await scrollBy(-22)
  await expect.poll(readProgress).toBeLessThan(second-.008)
  await steps.getByRole('link', {name:'Construção',exact:true}).click()
  await expect(steps.getByRole('link', {name:'Construção',exact:true})).toHaveAttribute('aria-current','step')
  if (supported) {
    const canvas = page.locator('.webgl canvas')
    await expect(canvas).toBeVisible()
    await expect.poll(() => canvas.evaluate(el => (el as HTMLCanvasElement).width)).toBeGreaterThan(300)
    if (process.env.DW_QA_SCREENSHOTS) {
      await page.locator('.viewport').screenshot({path:info.outputPath('estrutura.png')})
      await page.getByRole('link', {name:'Acabamento',exact:true}).click()
      await expect.poll(readProgress).toBeGreaterThan(.94)
      await page.locator('.viewport').screenshot({path:info.outputPath('acabamento.png')})
    }
  } else {
    await expect(page.locator('.schematic-walls')).toBeVisible()
    await expect(page.locator('.webgl canvas')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('fallback quando o navegador não oferece WebGL', async ({page}) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, options: unknown) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(getContext, this, [type, options])
      },
    })
  })
  await page.goto('/')
  await page.getByRole('navigation', {name:'Etapas da construção'}).getByRole('link', {name:'Acabamento'}).click()
  await expect(page.locator('.schematic-roof')).toBeVisible()
  await expect(page.locator('.webgl canvas')).toHaveCount(0)
})

test('galeria por toque em tela pequena', async ({browser, browserName, baseURL}) => {
  const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true, isMobile:browserName !== 'firefox', reducedMotion:'reduce'})
  try {
    await page.addInitScript(key => localStorage.setItem(key, 'seen'), updateNoticeKey)
    await page.goto(baseURL!)
    const photo = page.getByRole('button', {name:/Ampliar foto/}).first()
    await photo.tap()
    const gallery = page.getByRole('dialog')
    await gallery.getByRole('img').evaluate(img => {
      const touch = (clientX: number) => ({identifier:1,target:img,clientX,clientY:200})
      img.dispatchEvent(Object.assign(new Event('touchstart', {bubbles:true}), {touches:[touch(270)]}))
      img.dispatchEvent(Object.assign(new Event('touchend', {bubbles:true}), {touches:[],changedTouches:[touch(120)]}))
    })
    await expect(gallery.getByRole('img')).toHaveAttribute('src','/media/obra-2.jpg')
    await gallery.getByRole('button',{name:'Fechar galeria'}).tap()
    await expect(photo).toBeFocused()
  } finally {
    await page.close()
  }
})
