import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import NewsDetails from './NewsDetails'
import { apiError, mockFetch, mockFetchOffline } from '../../../__mocks__/mockFetch'

const show = (path = '/news/nordeste-expandido') =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/news/:slug" element={<NewsDetails />} />
                <Route path="/" element={<NewsDetails />} />
            </Routes>
        </MemoryRouter>,
    )

const news = (id: number, titulo: string) => ({
    id, titulo, data: '04/07/2026', texto: `Texto de ${titulo}`, image_label: `Legenda de ${titulo}`, imagem: { imageURL: `http://x/${id}.webp` },
})

const list = [news(1, 'Primeira'), news(2, 'Nordeste Expandido')]

beforeEach(() => {
    document.title = ''
})

test('shows only the news named in the address', async () => {
    const fetchMock = mockFetch(list)

    show()

    expect(await screen.findByRole('heading', { name: 'Nordeste Expandido' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/novidade')
    expect(screen.queryByText('Primeira')).not.toBeInTheDocument()
    expect(screen.getByText('04/07/2026')).toBeInTheDocument()
    expect(screen.getByText('Texto de Nordeste Expandido')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Nordeste Expandido' })).toHaveAttribute('src', 'http://x/2.webp')
    expect(screen.getByText('Legenda de Nordeste Expandido')).toBeInTheDocument()
})

test('the title is plain text here, and it has the share buttons', async () => {
    mockFetch(list)

    show()

    await screen.findByRole('heading', { name: 'Nordeste Expandido' })
    expect(screen.queryByRole('link', { name: 'Nordeste Expandido' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Compartilhar no WhatsApp' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeInTheDocument()
})

test('sets the page title', async () => {
    mockFetch(list)

    show()

    await screen.findByRole('heading', { name: 'Nordeste Expandido' })
    expect(document.title).toBe('Nordeste Expandido | Kika Carvalho')
})

test('shows nothing until the list arrives', async () => {
    mockFetch(list)

    const { container } = show()
    expect(container).toBeEmptyDOMElement()

    await screen.findByRole('heading', { name: 'Nordeste Expandido' })
})

test('says the news was not found for an unknown address', async () => {
    mockFetch(list)

    show('/news/nada')

    expect(await screen.findByRole('heading', { level: 1, name: 'Novidade não encontrada' })).toBeInTheDocument()
    expect(document.title).toBe('Novidade não encontrada | Kika Carvalho')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
})

test('says the news was not found when the list is empty', async () => {
    mockFetch([])

    show()

    expect(await screen.findByRole('heading', { name: 'Novidade não encontrada' })).toBeInTheDocument()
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
        expect(screen.queryByRole('heading', { name: 'Novidade não encontrada' })).not.toBeInTheDocument()
    })
})
