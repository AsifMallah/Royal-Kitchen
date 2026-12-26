import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')

function resolveSafe(relPath) {
  const clean = relPath.replace(/^\/+/, '').split('?')[0].split('#')[0]
  const resolved = path.resolve(distDir, clean)
  if (!resolved.startsWith(distDir + path.sep)) {
    throw new Error(`Refusing to read outside dist: ${relPath}`)
  }
  return resolved
}

function readDist(relPath) {
  return fs.readFileSync(resolveSafe(relPath), 'utf8')
}

let js = ''
let html = readDist('index.html')

// Inline the built JS module bundle safely (callback avoids $& / $$ expansion)
html = html.replace(
  /<script\b[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i,
  (_, src) => {
    js = readDist(src)
    return ''
  }
)

// Inline the built CSS bundle safely
html = html.replace(
  /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i,
  (match, href) => {
    if (/^https?:\/\//i.test(href)) return match
    const css = readDist(href).replace(/<\/style/gi, '<\\/style')
    return `<style>${css}</style>`
  }
)

// Inline the local SVG favicon so double-clicking royal-kitchen.html has zero missing assets
html = html.replace(
  /<link\b[^>]*rel="icon"[^>]*href="(\.?\/favicon\.svg)"[^>]*>/i,
  () => {
    const svg = readDist('favicon.svg')
    const encoded = Buffer.from(svg, 'utf8').toString('base64')
    return `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${encoded}">`
  }
)

// Remove external manifest link in offline single-file build
html = html.replace(/\s*<link\b[^>]*rel="manifest"[^>]*>/i, '')

if (!js) {
  throw new Error('Could not locate built module script in dist/index.html')
}

// Inline hashed WebP/JPG/PNG product images inside the JS bundle ONLY for the offline single-file HTML
const mimeByExt = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
}

js = js.replace(/\/assets\/([A-Za-z0-9_.-]+\.(?:webp|jpe?g|png))/gi, (match, file) => {
  const full = resolveSafe(`assets/${file}`)
  if (!fs.existsSync(full)) return match
  const ext = path.extname(file).toLowerCase()
  const mime = mimeByExt[ext] || 'application/octet-stream'
  const b64 = fs.readFileSync(full).toString('base64')
  return `data:${mime};base64,${b64}`
})

const safeJs = js.replace(/<\/script/gi, '<\\/script')
html = html.replace('</body>', () => `<script>(()=>{${safeJs}})()</script></body>`)

fs.writeFileSync('royal-kitchen.html', html, 'utf8')
console.log(`Built standalone royal-kitchen.html (${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB)`)
