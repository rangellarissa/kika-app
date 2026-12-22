import { findNews, newsPath } from './newsAddress'
import { Novidade } from '../../types/types'

// The six titles the site had when this was written.
test.each([
    ['Novo álbum d’Os Garotin vira exposição de arte no Rio de Janeiro com obra de Kika Carvalho', '/news/novo-album-d-os-garotin-vira-exposicao-de-arte-no-rio-de-janeiro-com-obra-de-kika-carvalho'],
    ['Kika Carvalho abre nova exposição individual "O Tempo da Cor"', '/news/kika-carvalho-abre-nova-exposicao-individual-o-tempo-da-cor'],
    ['"Dignidade e luta - Laudelina de Campos Mello" no IMS Paulista', '/news/dignidade-e-luta-laudelina-de-campos-mello-no-ims-paulista'],
    ['Nordeste Expandido no Paço Imperial', '/news/nordeste-expandido-no-paco-imperial'],
    ['A Cor: exposição no Museu Inimá de Paula em BH', '/news/a-cor-exposicao-no-museu-inima-de-paula-em-bh'],
    ['Pluralidades Insulares - Museu de Arte do Rio recebe acervo do BID', '/news/pluralidades-insulares-museu-de-arte-do-rio-recebe-acervo-do-bid'],
])('%s', (titulo, path) => {
    expect(newsPath(titulo)).toBe(path)
})

const novidade = (id: number, titulo: string) => ({ id, titulo }) as Novidade

describe('findNews', () => {
    test('finds the news whose title makes the slug', () => {
        const list = [novidade(1, 'Primeira'), novidade(2, 'Nordeste Expandido!')]

        expect(findNews(list, 'nordeste-expandido')?.id).toBe(2)
    })

    test('finds nothing for an unknown slug', () => {
        expect(findNews([novidade(1, 'Primeira')], 'nada')).toBeUndefined()
    })

    // Known limit of building the address from the title: equal titles share it.
    test('with two equal titles the first one wins', () => {
        expect(findNews([novidade(5, 'Igual'), novidade(6, 'Igual')], 'igual')?.id).toBe(5)
    })
})
