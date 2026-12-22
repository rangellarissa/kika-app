import { Artist, Image, Novidade, Obra, Projects, ResearchProps, Residency, Show } from '../types/types'
import { newsPath } from '../pages/News/newsAddress'
import { buildSeo, canonicalUrl, DEFAULT_DESCRIPTION, plainText, SeoOptions, SITE_URL } from './seo'
import { toInputDate } from './date'
import { artworksLd, breadcrumbLd, exhibitionLd, newsArticleLd, personLd, websiteLd } from './structuredData'

// Used at build time by scripts/prerender.mjs: every public page becomes a static HTML file, so Google and
// social networks get the title, description and text without running JavaScript. React replaces the content
// of #root when it starts, so visitors still get the normal app.

export type PrerenderData = {
    obras?: Obra[]
    shows?: Show[]
    novidades?: Novidade[]
    research?: ResearchProps[]
    residencias?: Residency[]
    projetos?: Projects[]
    artista?: Artist | null
    imagens?: Image[]
}

export type PrerenderRoute = {
    path: string
    seo: SeoOptions
    // Markup that goes inside #root.
    body: string
    // yyyy-mm-dd, only when the page has a real date.
    lastmod?: string
    // Image that is the first thing on screen; the browser starts loading it before the app runs.
    preload?: string
}

export const escapeHtml = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const paragraphs = (markdown?: string) =>
    (markdown ?? '')
        .split(/\n\s*\n/)
        .map((part) => plainText(part, Infinity))
        .filter(Boolean)
        .map((part) => `<p>${escapeHtml(part)}</p>`)
        .join('')

const image = (url: string | undefined, alt: string) =>
    url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy">` : ''

const page = (heading: string, content: string) => `<main><h1>${escapeHtml(heading)}</h1>${content}</main>`

const link = (path: string, label: string) => `<a href="${path}">${escapeHtml(label)}</a>`

const isoDate = (display: string) => {
    const iso = toInputDate(display)
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : undefined
}

export function buildRoutes(data: PrerenderData): PrerenderRoute[] {
    const routes: PrerenderRoute[] = []

    const menu = [
        ['/works', 'Trabalhos'],
        ['/shows', 'Exposições'],
        ['/research', 'Textos e pesquisas'],
        ['/residencies', 'Residências'],
        ['/special-projects', 'Projetos especiais'],
        ['/about', 'Sobre'],
        ['/news', 'Novidades'],
        ['/message', 'Contato'],
    ]
    routes.push({
        path: '/',
        seo: { jsonLd: [personLd(data.artista), websiteLd()] },
        preload: data.imagens?.find((item) => item.destaque)?.imageURL,
        body: `<main><h1>Kika Carvalho</h1><p>${escapeHtml(DEFAULT_DESCRIPTION)}</p><nav>${menu
            .map(([path, label]) => link(path, label))
            .join(' ')}</nav></main>`,
    })

    const obras = [...(data.obras ?? [])].sort((a, b) => a.ordem - b.ordem)
    routes.push({
        path: '/works',
        seo: {
            title: 'Trabalhos',
            description: 'Pinturas e obras da artista visual Kika Carvalho.',
            image: obras[0]?.imagem?.imageURL,
            jsonLd: [artworksLd(obras)],
        },
        body: page(
            'Trabalhos',
            obras
                .map(
                    (obra) =>
                        `<article><h2>${escapeHtml(obra.titulo)}</h2>${image(obra.imagem?.imageURL, `${obra.titulo}, ${obra.ano}`)}<p>${escapeHtml(
                            [obra.ano, obra.tecnica, obra.dimensoes].filter(Boolean).join(' · '),
                        )}</p></article>`,
                )
                .join(''),
        ),
    })

    const shows = [...(data.shows ?? [])].sort((a, b) => Number(b.ano) - Number(a.ano))
    routes.push({
        path: '/shows',
        seo: {
            title: 'Exposições',
            description: 'Exposições individuais e coletivas da artista visual Kika Carvalho.',
            image: shows.find((show) => show.images?.length)?.images?.[0],
        },
        body: page(
            'Exposições',
            `<ul>${shows.map((show) => `<li>${link(`/shows/${show.slug}`, `${show.titulo}, ${show.ano}`)}</li>`).join('')}</ul>`,
        ),
    })
    for (const show of shows.filter((item) => item.slug)) {
        routes.push({
            path: `/shows/${show.slug}`,
            seo: {
                title: show.titulo,
                description: `${show.titulo} — exposição de Kika Carvalho. ${show.local}. ${plainText(show.texto, 100)}`,
                image: show.images?.[0],
                jsonLd: [
                    exhibitionLd(show),
                    breadcrumbLd([
                        { name: 'Exposições', path: '/shows' },
                        { name: show.titulo, path: `/shows/${show.slug}` },
                    ]),
                ],
            },
            body: page(
                show.titulo,
                `<p>${escapeHtml(show.ano)}</p><p>${escapeHtml(show.local)}</p>${paragraphs(show.texto)}${(show.images ?? [])
                    .map((url) => image(url, `${show.titulo}, exposição de Kika Carvalho`))
                    .join('')}`,
            ),
        })
    }

    routes.push({
        path: '/research',
        seo: { title: 'Textos e pesquisas', description: 'Textos e pesquisas da artista visual Kika Carvalho.' },
        body: page(
            'Textos, Pesquisas',
            (data.research ?? [])
                .map((item) => `<article><h2>${escapeHtml(item.titulo)}</h2><p>${escapeHtml(item.autora)}</p>${paragraphs(item.texto)}</article>`)
                .join(''),
        ),
    })

    routes.push({
        path: '/residencies',
        seo: { title: 'Residências', description: 'Residências artísticas de Kika Carvalho.' },
        body: page(
            'Residências',
            (data.residencias ?? [])
                .map(
                    (item) =>
                        `<article><h2>${escapeHtml(item.titulo)}</h2><p>${escapeHtml(item.ano)}</p><p>${escapeHtml(item.local)}</p>${paragraphs(item.texto)}</article>`,
                )
                .join(''),
        ),
    })

    routes.push({
        path: '/special-projects',
        seo: { title: 'Projetos especiais', description: 'Projetos especiais da artista visual Kika Carvalho.' },
        body: page(
            'Projetos especiais',
            (data.projetos ?? []).map((item) => `<article><h2>${escapeHtml(item.titulo)}</h2>${paragraphs(item.descricao)}</article>`).join(''),
        ),
    })

    routes.push({
        path: '/about',
        seo: {
            title: 'Sobre',
            description: data.artista ? plainText(data.artista.description) : undefined,
            jsonLd: [personLd(data.artista)],
        },
        body: page('Sobre', paragraphs(data.artista?.description)),
    })

    routes.push({
        path: '/news',
        seo: { title: 'Novidades', description: 'Novidades da artista visual Kika Carvalho: exposições, projetos e notícias.' },
        body: page(
            'Novidades',
            `<ul>${(data.novidades ?? []).map((item) => `<li>${link(newsPath(item.titulo), item.titulo)}</li>`).join('')}</ul>`,
        ),
    })
    // Two news with the same title share one address; the app shows the first, so only the first gets a page.
    const seen = new Set<string>()
    for (const item of data.novidades ?? []) {
        const path = newsPath(item.titulo)
        if (path === '/news/' || seen.has(path)) continue
        seen.add(path)
        routes.push({
            path,
            seo: {
                title: item.titulo,
                description: plainText(item.texto),
                image: item.imagem?.imageURL,
                jsonLd: [newsArticleLd(item), breadcrumbLd([{ name: 'Novidades', path: '/news' }, { name: item.titulo, path }])],
            },
            body: page(item.titulo, `<p>${escapeHtml(item.data)}</p>${paragraphs(item.texto)}${image(item.imagem?.imageURL, item.image_label || item.titulo)}`),
            lastmod: isoDate(item.data),
        })
    }

    routes.push({
        path: '/message',
        seo: { title: 'Contato', description: 'Entre em contato com a artista visual Kika Carvalho.' },
        body: page('Contato', ''),
    })

    return routes
}

const HEAD_TAGS_TO_REPLACE = [
    /<title>[\s\S]*?<\/title>/g,
    /<link\s+rel="canonical"[^>]*>/g,
    /<meta\s+(?:name|property)="(?:description|robots|og:title|og:description|og:image|og:url|twitter:title|twitter:description|twitter:image)"[^>]*>/g,
]

// The built index.html with this page's head tags and content.
export function renderPage(template: string, route: PrerenderRoute): string {
    const tags = buildSeo(route.seo, route.path)
    let html = template
    for (const pattern of HEAD_TAGS_TO_REPLACE) html = html.replace(pattern, '')
    const head = [
        `<title>${escapeHtml(tags.title)}</title>`,
        `<meta name="description" content="${escapeHtml(tags.description)}" />`,
        `<link rel="canonical" href="${tags.url}" />`,
        `<meta property="og:title" content="${escapeHtml(tags.title)}" />`,
        `<meta property="og:description" content="${escapeHtml(tags.description)}" />`,
        `<meta property="og:image" content="${escapeHtml(tags.image)}" />`,
        `<meta property="og:url" content="${tags.url}" />`,
        `<meta name="twitter:title" content="${escapeHtml(tags.title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(tags.description)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(tags.image)}" />`,
    ].join('\n    ')
    const extra = [
        tags.jsonLd ? `<script type="application/ld+json" id="seo-jsonld">${tags.jsonLd}</script>` : '',
        route.preload ? `<link rel="preload" as="image" href="${escapeHtml(route.preload)}" />` : '',
    ].filter(Boolean)
    html = html.replace('</head>', () => `    ${[head, ...extra].join('\n    ')}\n  </head>`)
    return html.replace('<div id="root"></div>', () => `<div id="root">${route.body}</div>`)
}

export function buildSitemap(routes: PrerenderRoute[]): string {
    const urls = routes
        .map((route) => {
            const lastmod = route.lastmod ? `\n    <lastmod>${route.lastmod}</lastmod>` : ''
            return `  <url>\n    <loc>${canonicalUrl(route.path)}</loc>${lastmod}\n  </url>`
        })
        .join('\n\n')
    return `<?xml version="1.0" encoding="UTF-8"?>\n\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\n${urls}\n\n</urlset>\n`
}

export { SITE_URL }
