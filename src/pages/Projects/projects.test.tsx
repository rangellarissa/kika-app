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

test('shows technique, place and every image of a project', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ json: async () => [
        { id: 1, titulo: 'Casa', ano: '2025', tecnica: 'Instalação', local: 'Vitória', descricao: 'Sobre a **casa**.', imagens: [{ id: 1, imageURL: 'http://x/1.webp' }, { id: 2, imageURL: 'http://x/2.webp' }] },
    ] })
    global.fetch = fetchMock as jest.Mock
    show()

    await screen.findByText('Projetos especiais')
    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/project')
    expect(screen.getByText('Instalação')).toBeInTheDocument()
    expect(screen.getByText('Vitória')).toBeInTheDocument()
    expect(screen.getByText('casa').tagName).toBe('STRONG')
    expect(screen.getAllByRole('img', { name: 'Casa' })).toHaveLength(2)
})

test('leaves out the technique and place when they are empty', async () => {
    respond([{ id: 1, titulo: 'Casa', ano: '2025', tecnica: null, local: '', descricao: 'Texto', imagens: [] }])
    show()

    await screen.findByText('Projetos especiais')
    expect(Array.from(document.querySelectorAll('.projects__content--text p')).map((p) => p.textContent)).toEqual(['2025', 'Texto'])
})

test.each([
    ['an error answer', { message: 'Erro interno. Tente novamente.' }],
    ['a failed request', undefined],
])('shows "Em Construção" after %s', async (_, body) => {
    if (body === undefined) {
        global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as jest.Mock
    } else {
        respond(body)
    }

    show()

    expect(await screen.findByText('Em Construção')).toBeInTheDocument()
})
