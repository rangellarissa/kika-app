import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Works from './Works'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><Works /></MemoryRouter>)

const work = (id: number, titulo: string, ordem: number) => ({
    id, titulo, ordem, ano: '2022', tecnica: 'Óleo', dimensoes: '10 x 10cm', disponivel: false, imagem: { imageURL: `http://x/${id}.webp` },
})

const resizeTo = (width: number) => {
    act(() => {
        window.innerWidth = width
        window.dispatchEvent(new Event('resize'))
    })
}

afterEach(() => {
    window.innerWidth = 1024
    jest.restoreAllMocks()
})

test('lists the artworks by ordem', async () => {
    const fetchMock = mockFetch([work(1, 'Terceira', 3), work(2, 'Primeira', 1), work(3, 'Segunda', 2)])

    show()

    await screen.findByRole('img', { name: 'Primeira' })
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/obra')
    expect(screen.getByRole('heading', { name: 'Trabalhos' })).toBeInTheDocument()
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual(['Primeira', 'Segunda', 'Terceira'])
})

test('opens the artwork details on click and closes them', async () => {
    mockFetch([work(1, 'Primeira', 1)])
    show()

    fireEvent.click(await screen.findByRole('img', { name: 'Primeira' }))

    expect(await screen.findByText('Primeira, 2022')).toBeInTheDocument()
    expect(screen.getByText('Óleo')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'delete' }))

    expect(screen.queryByText('Primeira, 2022')).not.toBeInTheDocument()
})

test('marks an image as loaded once it loads', async () => {
    mockFetch([work(1, 'Primeira', 1)])
    show()

    const image = await screen.findByRole('img', { name: 'Primeira' })
    expect(image).not.toHaveClass('loaded')

    fireEvent.load(image)

    expect(image).toHaveClass('loaded')
})

test('preloads the first six images, and the big one of a clicked artwork', async () => {
    const preloaded: string[] = []
    jest.spyOn(window, 'Image').mockImplementation(() => {
        const image = {} as HTMLImageElement
        Object.defineProperty(image, 'src', { set: (value: string) => { preloaded.push(value) } })
        return image
    })
    mockFetch(Array.from({ length: 8 }, (_, i) => work(i + 1, `Obra ${i + 1}`, i + 1)))
    show()

    fireEvent.click(await screen.findByRole('img', { name: 'Obra 8' }))

    expect(preloaded).toEqual([1, 2, 3, 4, 5, 6, 8].map((id) => `http://x/${id}.webp`))
})

test('uses three columns on a wide screen and two on a phone', async () => {
    mockFetch([work(1, 'Primeira', 1)])
    const { container } = show()
    await screen.findByRole('img', { name: 'Primeira' })
    const columns = () => (container.querySelector('.MuiImageList-root') as HTMLElement).style.columnCount

    expect(columns()).toBe('3')

    resizeTo(500)
    expect(columns()).toBe('2')

    resizeTo(1024)
    expect(columns()).toBe('3')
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
        expect(screen.getByRole('heading', { name: 'Trabalhos' })).toBeInTheDocument()
        expect(screen.queryAllByRole('img')).toHaveLength(0)
    })
})
