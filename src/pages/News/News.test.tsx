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
    // Each news has its own address, made of this page and its id.
    const addressOf = (id: number) => `${window.location.origin}${window.location.pathname}#novidade-${id}`

    test('link to WhatsApp and X with the title and the address of that news', async () => {
        mockFetch([news(7, 'Olá & tchau', '10/03/2025')])

        show()

        const whatsapp = await screen.findByRole('link', { name: 'Compartilhar no WhatsApp' })
        expect(whatsapp).toHaveAttribute('href', `https://wa.me/?text=${encodeURIComponent(`Olá & tchau - ${addressOf(7)}`)}`)
        expect(whatsapp).toHaveAttribute('target', '_blank')
        expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer')

        const x = screen.getByRole('link', { name: 'Compartilhar no X' })
        expect(x).toHaveAttribute('href', `https://twitter.com/intent/tweet?text=${encodeURIComponent('Olá & tchau')}&url=${encodeURIComponent(addressOf(7))}`)
    })

    test('each news shares its own address', async () => {
        mockFetch([news(1, 'Primeira', '10/03/2025'), news(2, 'Segunda', '11/03/2025')])

        show()

        await screen.findByRole('heading', { name: 'Primeira' })
        const hrefs = screen.getAllByRole('link', { name: 'Compartilhar no X' }).map((link) => link.getAttribute('href'))
        expect(hrefs[0]).toContain(encodeURIComponent(addressOf(2)))
        expect(hrefs[1]).toContain(encodeURIComponent(addressOf(1)))
    })

    test('copy the address of that news', async () => {
        const writeText = jest.fn()
        Object.assign(navigator, { clipboard: { writeText } })
        mockFetch([news(1, 'Meio', '10/03/2025')])

        show()
        fireEvent.click(await screen.findByRole('button', { name: 'Copiar link' }))

        expect(writeText).toHaveBeenCalledWith(addressOf(1))
    })
})

describe('opening the address of one news', () => {
    const scrollIntoView = jest.fn()

    beforeEach(() => {
        scrollIntoView.mockReset()
        window.HTMLElement.prototype.scrollIntoView = scrollIntoView
    })
    afterEach(() => window.history.replaceState({}, '', '/'))

    test('goes to that news once the list is drawn', async () => {
        window.history.replaceState({}, '', '/news#novidade-2')
        mockFetch([news(1, 'Primeira', '10/03/2025'), news(2, 'Segunda', '11/03/2025')])

        show()

        await screen.findByRole('heading', { name: 'Segunda' })
        expect(scrollIntoView).toHaveBeenCalledTimes(1)
        expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('novidade-2'))
    })

    test('goes there again as the images above it load, until the visitor scrolls', async () => {
        window.history.replaceState({}, '', '/news#novidade-1')
        mockFetch([news(1, 'Primeira', '10/03/2025'), news(2, 'Segunda', '11/03/2025')])

        show()

        await screen.findByRole('heading', { name: 'Primeira' })
        const [first, second] = Array.from(document.querySelectorAll('.news__content--image img'))
        expect(scrollIntoView).toHaveBeenCalledTimes(1)

        fireEvent.load(second)
        expect(scrollIntoView).toHaveBeenCalledTimes(2)
        expect(scrollIntoView.mock.contexts[1]).toBe(document.getElementById('novidade-1'))

        fireEvent.wheel(window)
        fireEvent.load(first)
        expect(scrollIntoView).toHaveBeenCalledTimes(2)
    })

    test.each([
        ['no address part', '/news'],
        ['a news that does not exist', '/news#novidade-99'],
    ])('does not scroll with %s', async (_, url) => {
        window.history.replaceState({}, '', url)
        mockFetch([news(1, 'Primeira', '10/03/2025')])

        show()

        await screen.findByRole('heading', { name: 'Primeira' })
        expect(scrollIntoView).not.toHaveBeenCalled()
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
