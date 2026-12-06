import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import { legalPaths } from './src/legalPaths.ts'

const htmlPages = new Set(['/index.html','/privacidade/index.html','/termos/index.html','/404.html', ...Object.values(legalPaths)])

export default defineConfig(({mode}) => {
  const env = {...loadEnv(mode,process.cwd(),''),...process.env}
  const analytics = env.VITE_ANALYTICS_ENABLED === 'true' && /^G-[A-Z0-9]{6,20}$/.test(env.VITE_GA_MEASUREMENT_ID ?? '')
  const tag = analytics ? ' https://www.googletagmanager.com' : ''
  const measurement = analytics ? ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com' : ''
  const headers = {
    'Content-Security-Policy': [
      "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'none'",
      "script-src 'self'" + tag, "style-src 'self' 'unsafe-inline'", "font-src 'self'",
      "img-src 'self' data:" + measurement, "connect-src 'self'" + measurement,
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-Frame-Options': 'DENY',
  }
  return {
    appType: 'mpa',
    plugins:[{
      name:'dw-preview-not-found',
      configurePreviewServer(server) {
        server.middlewares.use((_request,response,next) => {
          for (const [header,value] of Object.entries(headers)) response.setHeader(header,value)
          next()
        })
        const fallback = resolve(server.config.root,server.config.build.outDir,'404.html')
        // Vite rewrites real directory indexes before the post hook.
        return () => server.middlewares.use(async (request,response,next) => {
          if (!['GET','HEAD'].includes(request.method ?? '') || !request.headers.accept?.includes('text/html')) return next()
          const path = (request.url ?? '').split('?')[0]
          if (htmlPages.has(path)) return next()
          try {
            const html = await readFile(fallback)
            response.statusCode = 404
            response.setHeader('Content-Type','text/html; charset=utf-8')
            response.end(request.method === 'HEAD' ? undefined : html)
          } catch (error) { next(error) }
        })
      },
    }],
  }
})
