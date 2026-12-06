import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { URL, pathToFileURL } from 'node:url'
import { build, loadEnv } from 'vite'

const env = {...loadEnv('production', process.cwd(), ''), ...process.env}
const origin = new URL(env.SITE_URL || 'https://dw-engenharia.onrender.com')
if (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) {
  throw new Error('SITE_URL deve conter uma origem HTTPS, sem caminho ou credenciais.')
}
const indexable = env.SITE_INDEXABLE === 'true'
const originUrl = origin.origin
const robots = indexable ? 'index, follow' : 'noindex, follow'
const socialImage = originUrl + '/media/social-dw.jpg'
const icons = '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-32.png" type="image/png" sizes="32x32"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">'
const sharing = '<meta property="og:image" content="' + socialImage + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + socialImage + '">'
const headFor = (url, directive) => '<meta name="robots" content="' + directive + '"><link rel="canonical" href="' + url + '"><meta property="og:url" content="' + url + '">'

await build()
const temporary = await mkdtemp(join(process.cwd(),'.prerender-'))
try {
  await build({build:{ssr:'src/prerender.tsx',outDir:temporary,copyPublicDir:false}})
  const { legalPaths, renderHome, renderPage } = await import(pathToFileURL(join(temporary,'prerender.js')).href)
  const input = await readFile('dist/index.html','utf8')
  const style = input.match(/<link rel="stylesheet"[^>]*>/)?.[0]
  if (!style) throw new Error('CSS da página inicial não encontrado')
  const home = input.replace('<!-- production-metadata -->', () => headFor(originUrl + '/', robots) + sharing + icons)
    .replace('"@type":"GeneralContractor"', () => '"@type":"GeneralContractor","url":' + JSON.stringify(originUrl + '/'))
    .replace('<div id="root"></div>', () => '<div id="root">' + renderHome() + '</div>')
  await writeFile('dist/index.html',home)
  for(const [page,title,description] of [
    ['privacidade','Política de Privacidade','Minuta de privacidade do site da DW Engenharia.'],
    ['termos','Termos de Uso','Minuta dos termos de uso do site da DW Engenharia.'],
    ['404','Página não encontrada','O endereço solicitado não foi encontrado.'],
  ]) {
    const path = page === '404' ? '/404.html' : legalPaths[page]
    const meta = page === '404' ? '<meta name="robots" content="noindex">' : headFor(originUrl + path, 'noindex, follow') + sharing
    const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#101113"><title>' + title + ' | DW Engenharia</title><meta name="description" content="' + description + '"><meta property="og:title" content="' + title + ' | DW Engenharia"><meta property="og:description" content="' + description + '">' + meta + icons + style + '</head><body>' + renderPage(page) + '</body></html>'
    await writeFile('dist' + path,html)
    if (page !== '404') {
      await mkdir('dist/' + page,{recursive:true})
      await writeFile('dist/' + page + '/index.html',html)
    }
  }
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n' + (indexable ? 'Sitemap: ' + originUrl + '/sitemap.xml\n' : ''))
  await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + (indexable ? '<url><loc>' + originUrl + '/</loc></url>' : '') + '</urlset>\n')
} finally {
  await rm(temporary,{recursive:true,force:true})
}
