import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Projects from './projects'

const respond = (body: unknown) => {
    global.fetch = jest.fn().mockResolvedValue({ json: async () => body }) as jest.Mock
}
const show = () => render(<MemoryRouter><Projects /></MemoryRouter>)

test('shows "Em Construção" while there are no projects', async () => {
    respond([])
    show()

    expect(await screen.findByText('Em Construção')).toBeInTheDocument()
})

test('lists the projects, newest first', async () => {
    respond([
        { id: 1, titulo: 'Antigo', ano: '2023', descricao: 'A', imagens: [] },
        { id: 2, titulo: 'Novo', ano: '2025', descricao: 'B', imagens: [{ id: 9, imageURL: 'http://x/9.webp' }] },
    ])
    show()

    await screen.findByText('Projetos especiais')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Novo', 'Antigo'])
    expect(screen.getByRole('img', { name: 'Novo' })).toHaveAttribute('src', 'http://x/9.webp')
})
