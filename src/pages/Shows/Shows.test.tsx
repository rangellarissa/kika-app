import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Shows from './Shows'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><Shows /></MemoryRouter>)

const exhibition = (id: number, titulo: string, ano: string, images?: string[]) => ({
    id, titulo, ano, slug: titulo.toLowerCase(), local: 'Rio', texto: '', individual: false, images,
})

test('lists the exhibitions with a photo, newest year first, each linking to its page', async () => {
    const fetchMock = mockFetch([
        exhibition(1, 'Antiga', '2019', ['http://x/a.webp', 'http://x/a2.webp']),
        exhibition(2, 'Recente', '2025', ['http://x/r.webp']),
    ])

    show()

    expect(await screen.findByRole('heading', { name: 'Exposições' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/exposicao')
    const cards = screen.getAllByRole('link')
    expect(cards.map((card) => card.getAttribute('href'))).toEqual(['/shows/recente', '/shows/antiga'])
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Recente, 2025', 'Antiga, 2019'])
    expect(screen.getByRole('img', { name: 'exposição Antiga de Kika Carvalho' })).toHaveAttribute('src', 'http://x/a.webp')
})

test('hides exhibitions that have no photos', async () => {
    mockFetch([exhibition(1, 'Com foto', '2024', ['http://x/a.webp']), exhibition(2, 'Sem foto', '2025', []), exhibition(3, 'Sem lista', '2023')])

    show()

    await screen.findByRole('heading', { name: 'Exposições' })
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Com foto, 2024'])
})

test('shows a loading text while there is nothing to list', async () => {
    mockFetch([])

    show()

    expect(await screen.findByText('Loading...')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Exposições' })).not.toBeInTheDocument()
})

// Current behaviour: with exhibitions but none with photos, the page is just the title.
test('shows only the title when no exhibition has photos', async () => {
    mockFetch([exhibition(1, 'Sem foto', '2025', [])])

    show()

    expect(await screen.findByRole('heading', { name: 'Exposições' })).toBeInTheDocument()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
})

describe('when the API fails', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))
    afterEach(() => jest.restoreAllMocks())

    test.each([
        ['answers with an error', () => mockFetch(apiError, 500)],
        ['cannot be reached', () => mockFetchOffline()],
    ])('shows a message when the API %s', async (_, fail) => {
        fail()

        show()

        expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o conteúdo. Tente novamente mais tarde.')
        expect(screen.getByRole('heading', { name: 'Exposições' })).toBeInTheDocument()
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
})
