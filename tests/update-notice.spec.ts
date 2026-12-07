import { expect, test } from '@playwright/test'
import { updateNoticeKey } from '../src/updateNoticeConfig'

test('comunicado persiste entre visitas e permite demonstração manual', async ({page, browser, baseURL}) => {
  await page.goto('/')
  const dialog = page.getByRole('dialog', {name:'Sua marca. Uma nova dimensão.'})
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', {name:'Fechar comunicado'})).toBeFocused()
  expect(await page.evaluate(key => localStorage.getItem(key), updateNoticeKey)).toBeNull()
  await expect(page.locator('.brand-canvas')).toHaveCount(0)
  await dialog.getByRole('button', {name:'Explorar nova experiência'}).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('heading', {level:1})).toBeFocused()
  expect(await page.evaluate(key => localStorage.getItem(key), updateNoticeKey)).toBe('seen')
  await page.reload()
  await expect(page.locator('.update-notice')).toHaveCount(0)

  const storageState = await page.context().storageState()
  await page.close()
  const reopened = await browser.newContext({baseURL, storageState, reducedMotion:'reduce'})
  try {
    const visit = await reopened.newPage()
    await visit.goto('/')
    await expect(visit.locator('.update-notice')).toHaveCount(0)
    await visit.goto('/?atualizacao=1')
    const demo = visit.getByRole('dialog', {name:'Sua marca. Uma nova dimensão.'})
    await expect(demo).toBeVisible()
    await demo.getByRole('button', {name:'Fechar comunicado'}).click()
    await expect(demo).toHaveCount(0)
    await visit.goto('/')
    await expect(visit.locator('.update-notice')).toHaveCount(0)
  } finally {
    await reopened.close()
  }
})

test('versão anterior libera novo comunicado e Escape restaura a página no mobile', async ({page}) => {
  await page.setViewportSize({width:320,height:568})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(() => localStorage.setItem('dw:update-notice:previous', 'seen'))
  await page.goto('/')
  const dialog = page.getByRole('dialog', {name:'Sua marca. Uma nova dimensão.'})
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate(el => el.scrollWidth)).toBe(await dialog.evaluate(el => el.clientWidth))
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('button', {name:'Explorar nova experiência'})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
  await page.reload()
  await expect(page.locator('.update-notice')).toHaveCount(0)
})
