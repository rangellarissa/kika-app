// Runs after `vite build`: writes one static HTML file per public page into dist/ and regenerates sitemap.xml.
// The page list and head tags come from src/lib/prerender.ts; the data comes from the public API.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createServer } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const api = process.env.VITE_API_URL || 'https://kika-api.vercel.app'

let failures = 0

async function load(path) {
    try {
        const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(20000) })
        if (!response.ok) throw new Error(`status ${response.status}`)
        return await response.json()
    } catch (error) {
        failures++
        console.warn(`prerender: could not read ${path} (${error.message})`)
        return undefined
    }
}

const [obras, shows, novidades, research, residencias, projetos, artista, imagens] = await Promise.all([
    load('/api/obra'),
    load('/api/exposicao'),
    load('/api/novidade'),
    load('/api/research'),
    load('/api/residencia'),
    load('/api/project'),
    load('/api/artista/1'),
    load('/api/imagem'),
])

const server = await createServer({ root, appType: 'custom', server: { middlewareMode: true }, logLevel: 'error' })
let routes
let renderPage
let buildSitemap
try {
    const module = await server.ssrLoadModule('/src/lib/prerender.ts')
    renderPage = module.renderPage
    buildSitemap = module.buildSitemap
    routes = module.buildRoutes({ obras, shows, novidades, research, residencias, projetos, artista, imagens })
} finally {
    await server.close()
}

const template = await readFile(join(dist, 'index.html'), 'utf8')
for (const route of routes) {
    const file = route.path === '/' ? join(dist, 'index.html') : join(dist, route.path, 'index.html')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, renderPage(template, route))
}

// When the API did not answer, the pages above lack content and the sitemap would lose URLs: keep the
// static public/sitemap.xml instead of publishing a smaller one.
if (failures === 0) {
    await writeFile(join(dist, 'sitemap.xml'), buildSitemap(routes))
}
console.log(`prerender: ${routes.length} pages written${failures ? `, sitemap kept (${failures} request(s) failed)` : ', sitemap.xml generated'}`)
