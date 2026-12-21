import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import About from './About'
import { mockFetch } from '../../__mocks__/mockFetch'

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

// Current behaviour: an error answer from the API has no name, and the page is drawn with an empty title.
test('draws an empty title when the API answers with an error', async () => {
    mockFetch({ message: 'Erro interno. Tente novamente.' })

    show()

    expect(await screen.findByText('Vitória - ES, Brasil, 1992')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toBeEmptyDOMElement()
})
