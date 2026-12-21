import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import ShowDetails from './ShowDetails'
import { mockFetch } from '../../../__mocks__/mockFetch'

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
        'Gira — exposição de Kika Carvalho. Rio de Janeiro',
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

test('stays empty and logs when the request fails', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch

    const { container } = show()

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(container).toBeEmptyDOMElement()
    expect(error).toHaveBeenCalledWith(new Error('offline'))
    error.mockRestore()
})

// Current behaviour, a known problem: a slug that doesn't exist makes the API answer
// { message: "Não encontrado" }, which is drawn as if it were an exhibition.
test('draws an empty page titled "undefined" for an unknown slug', async () => {
    mockFetch({ message: 'Não encontrado' })

    show('/shows/nada')

    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('heading', { level: 1 })).toBeEmptyDOMElement()
    expect(document.title).toBe('undefined | Kika Carvalho')
})
