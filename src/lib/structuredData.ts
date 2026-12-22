import { Artist, Novidade, Obra, Show } from '../types/types'
import { newsPath } from '../pages/News/newsAddress'
import { toInputDate } from './date'
import { canonicalUrl, DEFAULT_DESCRIPTION, plainText, SITE_NAME, SITE_URL } from './seo'

// schema.org markup (JSON-LD) that Google reads to understand who the artist is and what each page is about.

// Public profiles of the artist (Instagram, etc.). They tie the site to her other pages in Google's knowledge of her.
// Add more full URLs here.
export const SOCIAL_PROFILES: string[] = ['https://www.instagram.com/kikacarvalhokika']

type JsonLd = Record<string, unknown>

const artistRef = { '@type': 'Person', name: SITE_NAME, url: SITE_URL }

export function personLd(artist?: Artist | null): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: SITE_NAME,
        jobTitle: 'Artista visual',
        url: SITE_URL,
        description: artist ? plainText(artist.description) : DEFAULT_DESCRIPTION,
        ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
    }
}

export function websiteLd(): JsonLd {
    return { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'pt-BR' }
}

export function breadcrumbLd(items: { name: string; path: string }[]): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Início', path: '/' }, ...items].map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: canonicalUrl(item.path),
        })),
    }
}

export function exhibitionLd(show: Show): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'ExhibitionEvent',
        name: show.titulo,
        description: plainText(show.texto),
        url: canonicalUrl(`/shows/${show.slug}`),
        ...(/^\d{4}$/.test(show.ano) ? { startDate: show.ano } : {}),
        location: { '@type': 'Place', name: show.local },
        ...(show.images?.length ? { image: show.images } : {}),
        performer: artistRef,
        organizer: artistRef,
    }
}

export function artworksLd(obras: Obra[]): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: obras.map((obra, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
                '@type': 'VisualArtwork',
                name: obra.titulo,
                creator: artistRef,
                ...(obra.ano ? { dateCreated: obra.ano } : {}),
                ...(obra.tecnica ? { artMedium: obra.tecnica } : {}),
                ...(obra.dimensoes ? { size: obra.dimensoes } : {}),
                ...(obra.imagem?.imageURL ? { image: obra.imagem.imageURL } : {}),
            },
        })),
    }
}

export function newsArticleLd(novidade: Novidade): JsonLd {
    const iso = toInputDate(novidade.data)
    return {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: novidade.titulo,
        description: plainText(novidade.texto),
        url: canonicalUrl(newsPath(novidade.titulo)),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? { datePublished: iso } : {}),
        ...(novidade.imagem?.imageURL ? { image: novidade.imagem.imageURL } : {}),
        author: artistRef,
        publisher: artistRef,
    }
}
