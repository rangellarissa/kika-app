import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import ShowDetails from './ShowDetails'
import { apiError, mockFetch, mockFetchOffline } from '../../../__mocks__/mockFetch'

const show = (path = '/shows/gira') =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/shows/:slug" element={<ShowDetails />} />
                <Route path="/" element={<ShowDetails />} />
            </Routes>
        </MemoryRouter>,
    )

const gira = { id: 1, titulo: 'Gira', ano: '2024', local: 'Rio de Janeiro', texto: 'Sobre a **gira**.', slug: 'gira', images: ['http://x/1.webp', 'http://x/2.webp'] }

beforeEach(() => {
    document.title = ''
    document.head.innerHTML = '<meta name="description" content="">'
})

test('shows the exhibition found by its slug', async () => {
    const fetchMock = mockFetch(gira)

    show()

    expect(await screen.findByRole('heading', { name: 'Gira' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/exposicao/by-slug/gira')
    expect(screen.getByText('2024')).toBeInTheDocument()
    expect(screen.getByText('Rio de Janeiro')).toBeInTheDocument()
    expect(screen.getByText('gira').tagName).toBe('STRONG')
    expect(document.querySelectorAll('.imageCarousel img')).toHaveLength(2)
})

test('shows nothing until the exhibition arrives', async () => {
    mockFetch(gira)

    const { container } = show()
    expect(container).toBeEmptyDOMElement()

    await screen.findByRole('heading', { name: 'Gira' })
})

test('sets the page title and description', async () => {
    mockFetch(gira)

    show()

    await screen.findByRole('heading', { name: 'Gira' })
    expect(document.title).toBe('Gira | Kika Carvalho')
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
        'content',
        'Gira — exposição de Kika Carvalho. Rio de Janeiro. Sobre a gira.',
    )
})

test('has no carousel without images', async () => {
    mockFetch({ ...gira, images: [] })

    show()

    await screen.findByRole('heading', { name: 'Gira' })
    expect(document.querySelector('.imageCarousel')).not.toBeInTheDocument()
})

test('does not ask the API without a slug', () => {
    const fetchMock = mockFetch(gira)

    const { container } = show('/')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(container).toBeEmptyDOMElement()
})

describe('when it cannot be shown', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))
    afterEach(() => jest.restoreAllMocks())

    test('says the exhibition was not found for an unknown slug', async () => {
        mockFetch({ message: 'Não encontrado' }, 404)

        show('/shows/nada')

        expect(await screen.findByRole('heading', { level: 1, name: 'Exposição não encontrada' })).toBeInTheDocument()
        expect(document.title).toBe('Exposição não encontrada | Kika Carvalho')
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        // A missing page is expected, so it is not logged as an error.
        expect(console.error).not.toHaveBeenCalled()
    })

    test.each([
        ['answers with an error', () => mockFetch(apiError, 500)],
        ['cannot be reached', () => mockFetchOffline()],
    ])('shows a message when the API %s', async (_, fail) => {
        fail()

        show()

        expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o conteúdo. Tente novamente mais tarde.')
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })

    test('keeps a way back to the exhibitions', async () => {
        mockFetch({ message: 'Não encontrado' }, 404)

        show('/shows/nada')

        await screen.findByRole('heading', { level: 1 })
        expect(screen.getByRole('button')).toBeInTheDocument()
    })
})
