import { useEffect } from 'react'

export const SITE_URL = 'https://www.kikacarvalho.com.br'
export const SITE_NAME = 'Kika Carvalho'
export const DEFAULT_DESCRIPTION = 'Site oficial da artista visual Kika Carvalho. Exposições, pinturas, textos, residências e novidades.'
export const DEFAULT_IMAGE = `${SITE_URL}/assets/preview.jpg`

export type SeoOptions = {
    // Page name; the site name is appended. Without it the title is only the site name.
    title?: string
    description?: string
    // Absolute URL of the preview image.
    image?: string
    // Keeps the page out of Google (login, admin, not found).
    noindex?: boolean
    // schema.org objects (see structuredData.ts), written as JSON-LD.
    jsonLd?: object[]
}

export type SeoTags = {
    title: string
    description: string
    image: string
    url: string
    robots: string | null
    jsonLd: string | null
}

// Markdown subset used by the rich text fields -> plain text, cut at a word boundary.
export function plainText(markdown: string, max = 160): string {
    const text = markdown
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\*+/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    if (text.length <= max) return text
    const cut = text.slice(0, max - 1)
    const lastSpace = cut.lastIndexOf(' ')
    return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–—-]+$/, '')}…`
}

// The canonical address never has a query string or a trailing slash (except the home page: "/").
export const canonicalUrl = (pathname: string) => {
    const path = pathname.replace(/\/+$/, '')
    return `${SITE_URL}${path || '/'}`
}

// "<" is escaped so that text such as "</script>" cannot end the script tag.
export const serializeJsonLd = (items: object[]) => JSON.stringify(items.length === 1 ? items[0] : items).replace(/</g, '\\u003c')

export function buildSeo(options: SeoOptions, pathname: string): SeoTags {
    return {
        title: options.title ? `${options.title} | ${SITE_NAME}` : SITE_NAME,
        description: options.description || DEFAULT_DESCRIPTION,
        image: options.image || DEFAULT_IMAGE,
        url: canonicalUrl(pathname),
        robots: options.noindex ? 'noindex, nofollow' : null,
        jsonLd: options.jsonLd?.length ? serializeJsonLd(options.jsonLd) : null,
    }
}

function setMeta(attribute: 'name' | 'property', key: string, content: string | null) {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
    if (content === null) {
        element?.remove()
        return
    }
    if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.appendChild(element)
    }
    element.setAttribute('content', content)
}

function setJsonLd(json: string | null) {
    let element = document.head.querySelector<HTMLScriptElement>('script#seo-jsonld')
    if (json === null) {
        element?.remove()
        return
    }
    if (!element) {
        element = document.createElement('script')
        element.setAttribute('type', 'application/ld+json')
        element.setAttribute('id', 'seo-jsonld')
        document.head.appendChild(element)
    }
    element.textContent = json
}

function setCanonical(href: string) {
    let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!element) {
        element = document.createElement('link')
        element.setAttribute('rel', 'canonical')
        document.head.appendChild(element)
    }
    element.setAttribute('href', href)
}

export function applySeo(tags: SeoTags) {
    document.title = tags.title
    setMeta('name', 'description', tags.description)
    setMeta('name', 'robots', tags.robots)
    setMeta('property', 'og:title', tags.title)
    setMeta('property', 'og:description', tags.description)
    setMeta('property', 'og:image', tags.image)
    setMeta('property', 'og:url', tags.url)
    setMeta('name', 'twitter:title', tags.title)
    setMeta('name', 'twitter:description', tags.description)
    setMeta('name', 'twitter:image', tags.image)
    setCanonical(tags.url)
    setJsonLd(tags.jsonLd)
}

// Sets the title, description, canonical address and social preview of the current page.
export function useSeo({ title, description, image, noindex, jsonLd }: SeoOptions = {}) {
    // The objects are new on every render, so the effect compares their text.
    const ld = jsonLd?.length ? serializeJsonLd(jsonLd) : null
    useEffect(() => {
        const tags = buildSeo({ title, description, image, noindex }, window.location.pathname)
        applySeo({ ...tags, jsonLd: ld })
    }, [title, description, image, noindex, ld])
}
