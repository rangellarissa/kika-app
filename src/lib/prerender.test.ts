import { buildRoutes, buildSitemap, escapeHtml, renderPage } from './prerender'
import { Novidade, Show } from '../types/types'

const show = (overrides: Partial<Show> = {}): Show => ({
    id: 1,
    titulo: 'Ultramar',
    ano: '2024',
    local: 'Casa Eva Klabin',
    texto: 'Texto **da** exposição.\n\nSegundo parágrafo.',
    individual: true,
    slug: 'ultramar',
    images: ['https://img/1.webp'],
    ...overrides,
})

const novidade = (overrides: Partial<Novidade> = {}): Novidade => ({
    id: 1,
    titulo: 'Nordeste Expandido',
    imagem: { imageURL: 'https://img/n.webp', destaque: false },
    data: '04/07/2026',
    texto: 'Texto da novidade',
    image_label: 'Legenda',
    ...overrides,
})

const template = `<html><head>
<title>Kika Carvalho</title>
<meta name="description" content="x" />
<link rel="canonical" href="https://www.kikacarvalho.com.br/" />
<meta property="og:title" content="x" />
<meta property="og:image" content="x" />
<meta property="og:site_name" content="Kika Carvalho" />
</head><body><div id="root"></div></body></html>`

describe('buildRoutes', () => {
    it('has the fixed pages even without data', () => {
        expect(buildRoutes({}).map((route) => route.path)).toEqual([
            '/', '/works', '/shows', '/research', '/residencies', '/special-projects', '/about', '/news', '/message',
        ])
    })

    it('adds a page per show and per news, newest show first in the list', () => {
        const routes = buildRoutes({
            shows: [show(), show({ id: 2, titulo: 'Gira', slug: 'gira', ano: '2025' })],
            novidades: [novidade()],
        })
        const paths = routes.map((route) => route.path)
        expect(paths).toContain('/shows/ultramar')
        expect(paths).toContain('/shows/gira')
        expect(paths).toContain('/news/nordeste-expandido')
        const list = routes.find((route) => route.path === '/shows')!
        expect(list.body.indexOf('Gira')).toBeLessThan(list.body.indexOf('Ultramar'))
        expect(list.seo.image).toBe('https://img/1.webp')
    })

    it('writes show text as plain paragraphs and uses the first image for the preview', () => {
        const route = buildRoutes({ shows: [show()] }).find((item) => item.path === '/shows/ultramar')!
        expect(route.body).toContain('<p>Texto da exposição.</p><p>Segundo parágrafo.</p>')
        expect(route.seo.image).toBe('https://img/1.webp')
        expect(route.seo.description).toContain('Ultramar — exposição de Kika Carvalho. Casa Eva Klabin.')
    })

    it('skips shows without slug and repeated news titles', () => {
        const routes = buildRoutes({
            shows: [show({ slug: '' })],
            novidades: [novidade(), novidade({ id: 2 }), novidade({ id: 3, titulo: '???' })],
        })
        const paths = routes.map((route) => route.path)
        expect(paths.filter((path) => path.startsWith('/shows/'))).toEqual([])
        expect(paths.filter((path) => path.startsWith('/news/'))).toEqual(['/news/nordeste-expandido'])
    })

    it('gives news pages a lastmod and ignores invalid dates', () => {
        const routes = buildRoutes({ novidades: [novidade(), novidade({ titulo: 'Outra', data: 'sem data' })] })
        expect(routes.find((route) => route.path === '/news/nordeste-expandido')?.lastmod).toBe('2026-07-04')
        expect(routes.find((route) => route.path === '/news/outra')?.lastmod).toBeUndefined()
    })

    it('puts the person data and the featured image preload on the home page', () => {
        const home = buildRoutes({ imagens: [{ imageURL: 'https://img/a.webp', destaque: false }, { imageURL: 'https://img/h.webp', destaque: true }] })[0]
        expect(home.preload).toBe('https://img/h.webp')
        expect(JSON.stringify(home.seo.jsonLd)).toContain('instagram.com/kikacarvalhokika')
    })

    it('adds exhibition, article and breadcrumb data to the detail pages', () => {
        const routes = buildRoutes({ shows: [show()], novidades: [novidade()] })
        expect(JSON.stringify(routes.find((route) => route.path === '/shows/ultramar')!.seo.jsonLd)).toContain('ExhibitionEvent')
        const news = JSON.stringify(routes.find((route) => route.path === '/news/nordeste-expandido')!.seo.jsonLd)
        expect(news).toContain('NewsArticle')
        expect(news).toContain('BreadcrumbList')
    })

    it('orders works, escapes text and describes the other lists', () => {
        const routes = buildRoutes({
            obras: [
                { id: 2, titulo: 'B <b>', ano: '2022', tecnica: 'Óleo', disponivel: true, imagem: { imageURL: 'https://img/b.webp', destaque: false }, dimensoes: '1 × 1cm', ordem: 2 },
                { id: 1, titulo: 'A', ano: '2021', tecnica: '', disponivel: true, imagem: { imageURL: 'https://img/a.webp', destaque: false }, dimensoes: '', ordem: 1 },
            ],
            research: [{ id: 1, data: '2023-12-11', texto: 'Texto', titulo: 'Ultramar', autora: 'Fulano' }],
            residencias: [{ id: 1, ano: '2025', local: 'ES', texto: 'Texto', titulo: 'Mosteiro', instituicao: '', slug: 'm' }],
            projetos: [{ id: 1, titulo: 'Projeto', descricao: 'Descrição', tecnica: '', imagens: [] }],
            artista: { id: 1, name: 'Kika', description: 'Sua **prática** artística', date: '03/2026' },
        })
        const works = routes.find((route) => route.path === '/works')!
        expect(works.seo.image).toBe('https://img/a.webp')
        expect(works.body.indexOf('>A<')).toBeLessThan(works.body.indexOf('B &lt;b&gt;'))
        expect(routes.find((route) => route.path === '/research')!.body).toContain('Fulano')
        expect(routes.find((route) => route.path === '/residencies')!.body).toContain('Mosteiro')
        expect(routes.find((route) => route.path === '/special-projects')!.body).toContain('Descrição')
        expect(routes.find((route) => route.path === '/about')!.seo.description).toBe('Sua prática artística')
    })
})

describe('renderPage', () => {
    const route = { path: '/shows/ultramar', seo: { title: 'Ultramar', description: 'Uma "mostra" <b>' }, body: '<main>Oi</main>' }

    it('replaces the head tags and fills #root', () => {
        const html = renderPage(template, route)
        expect(html).toContain('<title>Ultramar | Kika Carvalho</title>')
        expect(html).not.toContain('<title>Kika Carvalho</title>')
        expect(html).toContain('<link rel="canonical" href="https://www.kikacarvalho.com.br/shows/ultramar" />')
        expect(html).toContain('content="Uma &quot;mostra&quot; &lt;b&gt;"')
        expect(html).toContain('<div id="root"><main>Oi</main></div>')
        expect(html.match(/<link rel="canonical"/g)).toHaveLength(1)
        expect(html.match(/property="og:title"/g)).toHaveLength(1)
        expect(html).toContain('property="og:site_name"')
    })

    it('adds JSON-LD and the image preload to the head', () => {
        const html = renderPage(template, { ...route, seo: { title: 'X', jsonLd: [{ '@type': 'Person' }] }, preload: 'https://img/h.webp' })
        expect(html).toContain('<script type="application/ld+json" id="seo-jsonld">{"@type":"Person"}</script>')
        expect(html).toContain('<link rel="preload" as="image" href="https://img/h.webp" />')
        expect(renderPage(template, route)).not.toContain('ld+json')
    })

    it('does not treat $ in the content as a replacement pattern', () => {
        expect(renderPage(template, { ...route, body: '<p>R$&amp; $1</p>' })).toContain('<p>R$&amp; $1</p>')
    })
})

describe('buildSitemap', () => {
    it('lists each route and its lastmod when it has one', () => {
        const xml = buildSitemap([
            { path: '/', seo: {}, body: '' },
            { path: '/news/a', seo: {}, body: '', lastmod: '2026-07-04' },
        ])
        expect(xml).toContain('<loc>https://www.kikacarvalho.com.br/</loc>')
        expect(xml).toContain('<loc>https://www.kikacarvalho.com.br/news/a</loc>\n    <lastmod>2026-07-04</lastmod>')
    })
})

describe('escapeHtml', () => {
    it('escapes the characters that matter in text and attributes', () => {
        expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;')
    })
})
