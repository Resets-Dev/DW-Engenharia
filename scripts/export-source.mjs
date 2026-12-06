import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'

const root = fileURLToPath(new URL('../', import.meta.url))
const sourceDirectories = ['src', 'public', 'scripts', 'tests', 'docs']
const rootFiles = [
  '.env.example', '.gitignore', 'README.md', 'index.html', 'package.json', 'package-lock.json',
  'eslint.config.mjs', 'playwright.config.ts', 'tsconfig.json', 'vite.config.ts',
  'render.yaml', 'render.yml', '.node-version', '.nvmrc',
]
const excluded = /^(?:\..+|node_modules|dist|coverage|test-results|playwright-report|exports)$/i
const privateFile = /(?:^|[._-])(?:credentials?|secrets?|service[-_]account|id_rsa|id_ed25519)(?:[._-]|$)/i
const textExtensions = new Set(['.css','.html','.js','.jsx','.json','.md','.mjs','.svg','.ts','.tsx','.txt','.xml','.yaml','.yml'])
const binaryExtensions = new Set(['.avif','.gif','.ico','.jpeg','.jpg','.png','.webp','.woff','.woff2'])
const credential = /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\b(?:AKIA|ASIA)[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9_]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b|\bAIza[A-Za-z0-9_-]{35}\b|\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/
const populatedSecret = /^\s*(?:export\s+)?[A-Z_0-9]*(?:TOKEN|SECRET|PASSWORD|PRIVATE_KEY|API_KEY|CREDENTIALS?)\s*=\s*[^\s#]/im
const files = {}
const mtime = new Date(1980, 0, 1)

async function include(path, isText) {
  const bytes = await readFile(path)
  const name = relative(root, path).replaceAll('\\', '/')
  if (isText && (credential.test(bytes.toString('utf8')) || (name === '.env.example' && populatedSecret.test(bytes.toString('utf8'))))) {
    throw new Error('Possível credencial em ' + name + '. Revise o arquivo antes de exportar.')
  }
  files[name] = [bytes, {mtime}]
}

async function collect(directory) {
  const entries = await readdir(directory, {withFileTypes:true})
  for (const entry of entries.sort((a,b) => a.name.localeCompare(b.name))) {
    if (excluded.test(entry.name) || privateFile.test(entry.name)) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await collect(path)
    else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase()
      if (textExtensions.has(ext) || binaryExtensions.has(ext)) await include(path, textExtensions.has(ext))
    }
  }
}

for (const name of rootFiles) {
  const path = join(root,name)
  const stat = await lstat(path).catch(error => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (stat?.isFile()) await include(path,true)
}
for (const name of sourceDirectories) {
  const path = join(root,name)
  if ((await lstat(path)).isDirectory()) await collect(path)
}

const output = join(root,'exports')
await mkdir(output,{recursive:true})
if (!(await lstat(output)).isDirectory()) throw new Error('A pasta exports deve ser um diretório local.')
const archive = zipSync(files,{level:6})
await writeFile(join(output,'dw-engenharia-source.zip'),archive)
console.log('exports/dw-engenharia-source.zip · ' + Object.keys(files).length + ' arquivos · ' + archive.length + ' bytes')
