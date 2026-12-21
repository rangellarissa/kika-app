import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Residencies from './Residencies'
import { CRASHED, CrashCatcher } from '../../__mocks__/CrashCatcher'
import { mockFetch } from '../../__mocks__/mockFetch'

const show = () => render(<MemoryRouter><Residencies /></MemoryRouter>)

const residencies = [
    {
        id: 1, titulo: 'Mosteiro', ano: '2025', local: 'Ibiraçu', texto: 'Sobre **o lugar**.', instituicao: null, slug: 'mosteiro',
        imagens: [{ id: 5, imageURL: 'http://x/5.webp' }, { id: 6, imageURL: 'http://x/6.webp' }],
    },
    { id: 2, titulo: 'Sem fotos', ano: '2024', local: 'Vitória', texto: 'Texto', instituicao: null, slug: 'sem-fotos' },
]

test('lists each residency with its details and images', async () => {
    const fetchMock = mockFetch(residencies)

    show()

    expect(await screen.findByRole('heading', { name: 'Mosteiro' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/residencia')
    expect(screen.getByRole('heading', { name: 'Residências' })).toBeInTheDocument()
    expect(screen.getByText('2025')).toBeInTheDocument()
    expect(screen.getByText('Ibiraçu')).toBeInTheDocument()
    expect(screen.getByText('o lugar').tagName).toBe('STRONG')
    expect(screen.getAllByRole('img', { name: 'Mosteiro' }).map((img) => img.getAttribute('src'))).toEqual([
        'http://x/5.webp',
        'http://x/6.webp',
    ])
})

test('a residency without images still shows its text', async () => {
    mockFetch(residencies)

    show()

    expect(await screen.findByRole('heading', { name: 'Sem fotos' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Sem fotos' })).not.toBeInTheDocument()
})

test('shows only the title when there are no residencies', async () => {
    mockFetch([])

    show()

    expect(await screen.findByRole('heading', { name: 'Residências' })).toBeInTheDocument()
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0)
})

// Current behaviour, a known problem: an error answer is not a list, so the page breaks.
test('breaks when the API answers with an error', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    mockFetch({ message: 'Erro interno. Tente novamente.' })

    render(<MemoryRouter><CrashCatcher><Residencies /></CrashCatcher></MemoryRouter>)

    expect(await screen.findByText(CRASHED)).toBeInTheDocument()
    jest.restoreAllMocks()
})
