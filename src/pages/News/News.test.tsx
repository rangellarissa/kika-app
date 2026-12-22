import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import News from './News'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><News /></MemoryRouter>)

const news = (id: number, titulo: string, data: string) => ({
    id, titulo, data, texto: `Texto de ${titulo}`, image_label: `Legenda de ${titulo}`, imagem: { imageURL: `http://x/${id}.webp` },
})

test('lists the news newest first, by their dd/mm/yyyy date', async () => {
    const fetchMock = mockFetch([
        news(1, 'Meio', '10/03/2025'),
        news(2, 'Antiga', '02/01/2024'),
        news(3, 'Nova', '15/12/2025'),
    ])

    show()

    await screen.findByRole('heading', { name: 'Nova' })
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/novidade')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Nova', 'Meio', 'Antiga'])
})

test('shows the date, text, image and caption of each news', async () => {
    mockFetch([news(1, 'Meio', '10/03/2025')])

    show()

    await screen.findByRole('heading', { name: 'Meio' })
    expect(screen.getByText('10/03/2025')).toBeInTheDocument()
    expect(screen.getByText('Texto de Meio')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Meio' })).toHaveAttribute('src', 'http://x/1.webp')
    expect(screen.getByText('Legenda de Meio')).toBeInTheDocument()
})

test('sets the page title', async () => {
    mockFetch([])

    show()

    await screen.findByText('Em breve...')
    expect(document.title).toBe('Novidades | Kika Carvalho')
})

test('does not say "Em breve..." while the list is still loading', async () => {
    mockFetch([news(1, 'Meio', '10/03/2025')])

    show()

    expect(screen.getByRole('heading', { name: 'Novidades' })).toBeInTheDocument()
    expect(screen.queryByText('Em breve...')).not.toBeInTheDocument()

    await screen.findByRole('heading', { name: 'Meio' })
})

test('says "Em breve..." when there is no news', async () => {
    mockFetch([])

    show()

    expect(await screen.findByText('Em breve...')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Novidades' })).toBeInTheDocument()
})

describe('share buttons', () => {
    const href = () => window.location.href

    test('link to WhatsApp and X with the title and this page', async () => {
        mockFetch([news(1, 'Olá & tchau', '10/03/2025')])

        show()

        const whatsapp = await screen.findByRole('link', { name: 'Compartilhar no WhatsApp' })
        expect(whatsapp).toHaveAttribute('href', `https://wa.me/?text=${encodeURIComponent(`Olá & tchau - ${href()}`)}`)
        expect(whatsapp).toHaveAttribute('target', '_blank')
        expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer')

        const x = screen.getByRole('link', { name: 'Compartilhar no X' })
        expect(x).toHaveAttribute('href', `https://twitter.com/intent/tweet?text=${encodeURIComponent('Olá & tchau')}&url=${encodeURIComponent(href())}`)
    })

    test('copy the page link', async () => {
        const writeText = jest.fn()
        Object.assign(navigator, { clipboard: { writeText } })
        mockFetch([news(1, 'Meio', '10/03/2025')])

        show()
        fireEvent.click(await screen.findByRole('button', { name: 'Copiar link' }))

        expect(writeText).toHaveBeenCalledWith(href())
    })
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
        expect(screen.getByRole('heading', { name: 'Novidades' })).toBeInTheDocument()
        expect(screen.queryByText('Em breve...')).not.toBeInTheDocument()
    })
})
