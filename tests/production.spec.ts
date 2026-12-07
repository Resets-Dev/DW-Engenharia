import { expect, test } from '@playwright/test'
import { updateNoticeKey } from '../src/updateNoticeConfig'

test.beforeEach(async ({page}) => {
  await page.addInitScript(key => localStorage.setItem(key, 'seen'), updateNoticeKey)
})

test('documento estático, metadados e política de segurança', async ({request, browser, baseURL}) => {
  const response = await request.get('/')
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(html).toContain('https://dw-engenharia.onrender.com/media/social-dw.jpg')
  expect(html).toContain('rel="canonical"')
  expect(html).toContain('GeneralContractor')
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(response.headers()['content-security-policy']).toContain("form-action 'none'")
  expect(response.headers()['x-content-type-options']).toBe('nosniff')
  const page = await browser.newPage({javaScriptEnabled:false, baseURL})
  try {
    await page.goto('/')
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    await expect(page.getByRole('heading',{name:'Fundação',exact:true})).toBeAttached()
    await expect(page.getByRole('button',{name:'Continuar no WhatsApp'})).toBeDisabled()
    await page.getByRole('navigation',{name:'Informações legais'}).getByRole('link',{name:'Política de Privacidade'}).click()
    await expect(page.getByRole('heading',{name:'Política de Privacidade'})).toBeVisible()
    await expect(page.getByText('Minuta sujeita à validação da DW Engenharia.')).toBeVisible()
    await page.getByRole('link',{name:'Termos de Uso'}).click()
    await expect(page.getByRole('heading',{name:'Termos de Uso'})).toBeVisible()
  } finally { await page.close() }
})

test('página ausente responde 404 e oferece retorno', async ({page,request}) => {
  const response = await page.goto('/rota-ausente-teste')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading',{name:'Página não encontrada.'})).toBeVisible()
  await page.getByRole('link',{name:'Voltar à página inicial'}).click()
  await expect(page.getByRole('heading',{level:1})).toContainText('Da fundação ao')
  expect((await request.get('/media/imagem-ausente.webp')).status()).toBe(404)
  for (const file of ['/favicon.ico','/icons/favicon-32.png','/icons/apple-touch-icon.png','/media/social-dw.jpg','/robots.txt','/sitemap.xml']) {
    expect((await request.get(file)).ok(),file).toBe(true)
  }
})

test('formulário trata espaços, informa erros e evita abertura duplicada', async ({page}) => {
  await page.addInitScript(() => {
    const openings: string[] = []
    Object.defineProperty(window,'quoteOpenings',{value:openings})
    window.open = (url) => { openings.push(String(url)); return null }
  })
  await page.goto('/')
  const name = page.getByRole('textbox',{name:'Nome',exact:true})
  await name.fill('   ')
  const send = page.getByRole('button',{name:'Continuar no WhatsApp'})
  await send.click()
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid','true')
  await expect(page.getByText('Informe seu nome.',{exact:true})).toBeVisible()
  await name.fill('   Ana   Clara   ')
  await page.getByLabel('Tipo de serviço').selectOption({index:1})
  await page.getByLabel('Etapa da obra').selectOption('Planejamento')
  await page.getByLabel('Área ou medida aproximada').fill('A definir')
  await page.getByLabel('Bairro ou cidade').fill('Manaus')
  await page.getByLabel('Descrição da necessidade').fill('Reforma & instalação + pintura')
  await send.dblclick()
  const openings = await page.evaluate(() => Reflect.get(window,'quoteOpenings') as string[])
  expect(openings).toHaveLength(1)
  const message = new URL(openings[0]).searchParams.get('text')
  expect(message).toContain('Nome: Ana Clara')
  expect(message).toContain('Descrição: Reforma & instalação + pintura')
})

test('analytics opcional respeita recusa, aceite e revogação', async ({page}) => {
  test.skip(process.env.DW_TEST_ANALYTICS !== '1','Executar em build de teste com analytics habilitado.')
  const scriptRequests: string[] = []
  await page.route('https://www.googletagmanager.com/**',async route => {
    scriptRequests.push(route.request().url())
    await route.fulfill({contentType:'text/javascript',body:'/* stub local */'})
  })
  await page.goto('/')
  const panel = page.getByRole('complementary',{name:'Análise de visitas'})
  await expect(panel).toBeVisible()
  expect(scriptRequests).toEqual([])
  await panel.getByRole('button',{name:'Recusar'}).click()
  await page.reload()
  await expect(panel).toHaveCount(0)
  expect(scriptRequests).toEqual([])
  const prefs = page.getByRole('button',{name:'Preferências de análise'})
  await prefs.click()
  await page.getByRole('checkbox',{name:'Permitir Google Analytics'}).check()
  await page.getByRole('button',{name:'Salvar preferências'}).click()
  await expect.poll(() => scriptRequests.length).toBe(1)
  await prefs.click()
  await page.getByRole('checkbox',{name:'Permitir Google Analytics'}).uncheck()
  await page.getByRole('button',{name:'Salvar preferências'}).click()
  const storage = await page.evaluate(() => localStorage.getItem('dw-analytics-v1'))
  expect(storage).toBe('rejected')
  await page.reload()
  await expect(panel).toHaveCount(0)
  expect(scriptRequests).toHaveLength(1)
})

test('build padrão dispensa consentimento e serviços de rastreamento',async ({page}) => {
  test.skip(process.env.DW_TEST_ANALYTICS === '1','Executar em build padrão.')
  const tracking: string[] = []
  page.on('request',request => {
    if (/google-analytics|googletagmanager/.test(request.url())) tracking.push(request.url())
  })
  await page.goto('/')
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
  await expect(page.getByRole('button',{name:'Preferências de análise'})).toHaveCount(0)
  expect(tracking).toEqual([])
})

for (const [label,path,alias] of [
  ['Política de Privacidade','/privacidade.html','/privacidade/'],
  ['Termos de Uso','/termos.html','/termos/'],
] as const) {
  test(label + ' abre pelo rodapé, pelo endereço direto e após recarregar', async ({page,request}) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto('/')
    const footerLink = page.getByRole('navigation',{name:'Informações legais'}).getByRole('link',{name:label})
    await expect(footerLink).toHaveAttribute('href',path)
    const [navigation] = await Promise.all([page.waitForNavigation(),footerLink.click()])
    expect(navigation?.status()).toBe(200)
    await expect(page.getByRole('heading',{name:label,exact:true})).toBeVisible()
    expect((await page.reload())?.status()).toBe(200)
    await expect(page.getByRole('heading',{name:label,exact:true})).toBeVisible()
    expect((await page.goto(path))?.status()).toBe(200)
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href')
    expect(new URL(canonical!).pathname).toBe(path)
    const style = await page.locator('link[rel=stylesheet]').getAttribute('href')
    expect(style).toMatch(/^\/assets\/.+\.css$/)
    expect((await request.get(style!)).ok()).toBe(true)
    await expect(page.locator('script[src]')).toHaveCount(0)
    expect((await page.goto(alias))?.status()).toBe(200)
    await expect(page.getByRole('heading',{name:label,exact:true})).toBeVisible()
    expect(errors).toEqual([])
  })
}
