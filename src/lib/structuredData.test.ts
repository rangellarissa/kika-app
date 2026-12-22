import { artworksLd, breadcrumbLd, exhibitionLd, newsArticleLd, personLd, SOCIAL_PROFILES, websiteLd } from './structuredData'
import { Novidade, Obra, Show } from '../types/types'

const show: Show = { id: 1, titulo: 'Ultramar', ano: '2024', local: 'Casa Eva Klabin', texto: 'Texto **da** mostra', individual: true, slug: 'ultramar', images: ['https://img/1.webp'] }
const obra = (overrides: Partial<Obra> = {}): Obra => ({
    id: 1, titulo: 'Obra', ano: '2022', tecnica: 'Óleo', disponivel: true, imagem: { imageURL: 'https://img/o.webp', destaque: false }, dimensoes: '1 × 1cm', ordem: 1, ...overrides,
})
const novidade: Novidade = { id: 1, titulo: 'Nordeste Expandido', imagem: { imageURL: 'https://img/n.webp', destaque: false }, data: '04/07/2026', texto: 'Texto', image_label: '' }

describe('personLd', () => {
    it('describes the artist and links her public profiles', () => {
        const ld = personLd({ id: 1, name: 'Kika', description: 'Sua **prática**', date: '03/2026' })
        expect(ld).toMatchObject({ '@type': 'Person', name: 'Kika Carvalho', description: 'Sua prática' })
        expect(ld.sameAs).toEqual(SOCIAL_PROFILES)
        expect(SOCIAL_PROFILES).toContain('https://www.instagram.com/kikacarvalhokika')
    })

    it('uses the site description when there is no artist text yet', () => {
        expect(personLd().description).toContain('artista visual Kika Carvalho')
    })
})

describe('other builders', () => {
    it('websiteLd names the site', () => {
        expect(websiteLd()).toMatchObject({ '@type': 'WebSite', inLanguage: 'pt-BR' })
    })

    it('breadcrumbLd starts at the home page and numbers the items', () => {
        const ld = breadcrumbLd([{ name: 'Exposições', path: '/shows' }]) as { itemListElement: { position: number; item: string }[] }
        expect(ld.itemListElement.map((item) => [item.position, item.item])).toEqual([
            [1, 'https://www.kikacarvalho.com.br/'],
            [2, 'https://www.kikacarvalho.com.br/shows'],
        ])
    })

    it('exhibitionLd has place, year and images, and skips what is missing', () => {
        expect(exhibitionLd(show)).toMatchObject({ '@type': 'ExhibitionEvent', startDate: '2024', location: { name: 'Casa Eva Klabin' }, image: ['https://img/1.webp'] })
        const bare = exhibitionLd({ ...show, ano: 'sem ano', images: [] })
        expect(bare).not.toHaveProperty('startDate')
        expect(bare).not.toHaveProperty('image')
    })

    it('artworksLd lists each work and skips empty fields', () => {
        const ld = artworksLd([obra(), obra({ id: 2, tecnica: '', dimensoes: '', ano: '', imagem: { imageURL: '', destaque: false } })]) as { itemListElement: { item: object }[] }
        expect(ld.itemListElement[0].item).toMatchObject({ '@type': 'VisualArtwork', artMedium: 'Óleo', size: '1 × 1cm', dateCreated: '2022', image: 'https://img/o.webp' })
        expect(Object.keys(ld.itemListElement[1].item).sort()).toEqual(['@type', 'creator', 'name'])
    })

    it('newsArticleLd has an ISO date, or none when the date is not valid', () => {
        expect(newsArticleLd(novidade)).toMatchObject({ '@type': 'NewsArticle', datePublished: '2026-07-04', url: 'https://www.kikacarvalho.com.br/news/nordeste-expandido' })
        const bare = newsArticleLd({ ...novidade, data: 'x', imagem: undefined as never })
        expect(bare).not.toHaveProperty('datePublished')
        expect(bare).not.toHaveProperty('image')
    })
})
