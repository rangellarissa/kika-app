import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Research from './Research'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><Research /></MemoryRouter>)

const texts = [
    { id: 1, titulo: 'Sobre o barro', autora: 'Maria', data: '2025-03-10', texto: 'Um *texto*.', imagem: { id: 3, imageURL: 'http://x/3.webp' } },
    { id: 2, titulo: 'Sem imagem', autora: 'João', data: '2024-01-02', texto: 'Outro.', imagem: null },
]

test('lists each text with author, date, body and image', async () => {
    const fetchMock = mockFetch(texts)

    show()

    expect(await screen.findByRole('heading', { name: 'Sobre o barro' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/research')
    expect(screen.getByRole('heading', { name: 'Textos, Pesquisas' })).toBeInTheDocument()
    expect(screen.getByText('Maria')).toBeInTheDocument()
    expect(screen.getByText('2025-03-10')).toBeInTheDocument()
    expect(screen.getByText('texto').tagName).toBe('EM')
    expect(document.querySelector('img')).toHaveAttribute('src', 'http://x/3.webp')
})

test('keeps the order the API sends', async () => {
    mockFetch(texts)

    show()

    await screen.findByText('Sem imagem')
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([
        'Textos, Pesquisas',
        'Sobre o barro',
        'Sem imagem',
    ])
})

// Current behaviour: a text without image still draws an <img> with no address.
test('draws an image element without src for a text with no image', async () => {
    mockFetch([texts[1]])

    show()

    await screen.findByText('Sem imagem')
    expect(document.querySelector('img')).not.toHaveAttribute('src')
})

test('shows only the title when there are no texts', async () => {
    mockFetch([])

    show()

    expect(await screen.findByRole('heading', { name: 'Textos, Pesquisas' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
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
        expect(screen.getByRole('heading', { name: 'Textos, Pesquisas' })).toBeInTheDocument()
    })
})
