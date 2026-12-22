import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import About from './About'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><About /></MemoryRouter>)

test('shows the artist from the API', async () => {
    const fetchMock = mockFetch({ id: 1, name: 'Kika Carvalho', description: 'Primeiro.\n\nSegundo **forte**.', date: '01/2026' })

    show()

    expect(await screen.findByRole('heading', { name: 'Kika Carvalho' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/artista/1')
    expect(screen.getByText('Vitória - ES, Brasil, 1992')).toBeInTheDocument()
    expect(screen.getByText('Primeiro.')).toBeInTheDocument()
    expect(screen.getByText('forte').tagName).toBe('STRONG')
    expect(screen.getByText('01/2026')).toBeInTheDocument()
})

test('shows nothing until the data arrives', async () => {
    mockFetch({ id: 1, name: 'Kika Carvalho', description: '', date: '' })

    const { container } = show()
    expect(container).toBeEmptyDOMElement()

    await screen.findByRole('heading', { name: 'Kika Carvalho' })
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
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })
})
