import { renderHook } from '@testing-library/react'

import { applySeo, buildSeo, canonicalUrl, serializeJsonLd, DEFAULT_DESCRIPTION, DEFAULT_IMAGE, plainText, useSeo } from './seo'

const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute('content')

describe('plainText', () => {
    it('removes markdown and collapses whitespace', () => {
        expect(plainText('**Bold** and *italic*\n\nsee [the site](https://a.com)')).toBe('Bold and italic see the site')
    })

    it('cuts long text at a word and adds an ellipsis', () => {
        const result = plainText('palavra '.repeat(40), 50)
        expect(result.length).toBeLessThanOrEqual(50)
        expect(result.endsWith('palavra…')).toBe(true)
    })

    it('cuts in the middle of a word when there is no space to cut at', () => {
        expect(plainText('a'.repeat(100), 20)).toBe(`${'a'.repeat(19)}…`)
    })
})

describe('canonicalUrl', () => {
    it('uses the www domain and drops a trailing slash', () => {
        expect(canonicalUrl('/')).toBe('https://www.kikacarvalho.com.br/')
        expect(canonicalUrl('/shows/ultramar/')).toBe('https://www.kikacarvalho.com.br/shows/ultramar')
    })
})

describe('buildSeo', () => {
    it('falls back to the site defaults', () => {
        expect(buildSeo({}, '/')).toEqual({
            title: 'Kika Carvalho',
            description: DEFAULT_DESCRIPTION,
            image: DEFAULT_IMAGE,
            url: 'https://www.kikacarvalho.com.br/',
            robots: null,
            jsonLd: null,
        })
    })

    it('appends the site name and flags noindex', () => {
        const tags = buildSeo({ title: 'Login', noindex: true }, '/login')
        expect(tags.title).toBe('Login | Kika Carvalho')
        expect(tags.robots).toBe('noindex, nofollow')
    })
})

describe('serializeJsonLd', () => {
    it('writes one object alone and several as a list, escaping "<"', () => {
        expect(serializeJsonLd([{ a: 1 }])).toBe('{"a":1}')
        expect(serializeJsonLd([{ a: 1 }, { b: '</script>' }])).toBe('[{"a":1},{"b":"\\u003c/script>"}]')
    })
})

describe('useSeo', () => {
    afterEach(() => {
        document.head.querySelectorAll('meta, link[rel="canonical"]').forEach((element) => element.remove())
    })

    it('writes title, description, canonical and social tags', () => {
        renderHook(() => useSeo({ title: 'Trabalhos', description: 'Obras da artista', image: 'https://x.com/a.jpg' }))
        expect(document.title).toBe('Trabalhos | Kika Carvalho')
        expect(meta('meta[name="description"]')).toBe('Obras da artista')
        expect(meta('meta[property="og:title"]')).toBe('Trabalhos | Kika Carvalho')
        expect(meta('meta[property="og:image"]')).toBe('https://x.com/a.jpg')
        expect(meta('meta[name="twitter:description"]')).toBe('Obras da artista')
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://www.kikacarvalho.com.br/')
        expect(document.head.querySelector('meta[name="robots"]')).toBeNull()
    })

    it('adds robots for noindex pages and removes it for the next page', () => {
        const { unmount } = renderHook(() => useSeo({ title: 'Login', noindex: true }))
        expect(meta('meta[name="robots"]')).toBe('noindex, nofollow')
        unmount()
        applySeo(buildSeo({ title: 'Home' }, '/'))
        expect(document.head.querySelector('meta[name="robots"]')).toBeNull()
    })

    it('writes JSON-LD and removes it on a page without it', () => {
        const { rerender } = renderHook(({ ld }) => useSeo({ title: 'A', jsonLd: ld }), { initialProps: { ld: [{ '@type': 'Person' }] as object[] | undefined } })
        expect(document.head.querySelector('script#seo-jsonld')?.textContent).toBe('{"@type":"Person"}')
        rerender({ ld: [{ '@type': 'Person' }] })
        expect(document.head.querySelectorAll('script#seo-jsonld')).toHaveLength(1)
        rerender({ ld: undefined })
        expect(document.head.querySelector('script#seo-jsonld')).toBeNull()
    })

    it('reuses the existing tags instead of duplicating them', () => {
        applySeo(buildSeo({ title: 'A' }, '/a'))
        applySeo(buildSeo({ title: 'B' }, '/b'))
        expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
        expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
    })
})
