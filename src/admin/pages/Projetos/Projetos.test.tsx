import { fireEvent, render, screen } from '@testing-library/react'

import Projetos from './Projetos'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'

jest.mock('../../../lib/api', () => ({ apiFetch: jest.fn() }))
jest.mock('../../../lib/upload', () => ({
  ...jest.requireActual('../../../lib/upload'),
  uploadImage: jest.fn(),
}))
jest.mock('../../components/RichTextEditor')

// jsdom does not implement this; the gallery uses it for previews.
URL.createObjectURL = jest.fn(() => 'blob:preview')

const api = apiFetch as jest.Mock
const upload = uploadImage as jest.Mock

const list = [
  {
    id: 1, titulo: 'Mosteiro', ano: '2025', tecnica: null, local: 'Ibiraçu', descricao: 'Texto',
    imagens: [{ id: 31, imageURL: 'http://x/31.jpg' }, { id: 32, imageURL: 'http://x/32.jpg' }],
  },
]

const writes = () =>
  api.mock.calls
    .filter(([, options]) => options?.method)
    .map(([path, options]) => [options.method, path, options.body && JSON.parse(options.body)])

beforeEach(() => {
  jest.resetAllMocks()
  ;(URL.createObjectURL as jest.Mock).mockReturnValue('blob:preview')
  api.mockImplementation(async (path: string, options?: RequestInit) => (options?.method ? {} : list))
  upload.mockResolvedValue({ id: 40, imageURL: 'http://x/40.webp' })
})

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const addPhoto = () =>
  fireEvent.change(screen.getByLabelText('Adicionar imagens'), {
    target: { files: [new File(['x'], 'foto.webp', { type: 'image/webp' })] },
  })
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
const open = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }))

test('requires title, year and description', async () => {
  render(<Projetos />)
  await screen.findByText('Mosteiro')
  await open('Novo projeto')

  save()

  expect(screen.getByRole('alert')).toHaveTextContent('Preencha título, ano e descrição.')
  expect(writes()).toEqual([])
})

test('creates a project with the uploaded photo', async () => {
  render(<Projetos />)
  await screen.findByText('Mosteiro')
  await open('Novo projeto')

  type('Título', 'Mosteiro')
  type('Ano', '2026')
  type('Técnica', 'Instalação')
  type('Descrição', 'Sobre')
  addPhoto()
  save()

  await screen.findByText('Projeto publicado.')
  expect(writes()).toEqual([
    ['POST', '/api/project', { titulo: 'Mosteiro', ano: '2026', tecnica: 'Instalação', local: '', descricao: 'Sobre', imagens: [40] }],
  ])
})

test('saves the new order of the photos', async () => {
  render(<Projetos />)
  await open('Editar Mosteiro')

  fireEvent.click(screen.getByRole('button', { name: 'Mover imagem 2 para antes' }))
  save()

  await screen.findByText('Projeto atualizado.')
  expect(writes()).toEqual([
    ['PUT', '/api/project/1', { titulo: 'Mosteiro', ano: '2025', tecnica: '', local: 'Ibiraçu', descricao: 'Texto', imagens: [32, 31] }],
  ])
  expect(upload).not.toHaveBeenCalled()
})

test('deletes after confirmation', async () => {
  render(<Projetos />)
  await open('Excluir Mosteiro')

  expect(writes()).toEqual([])
  fireEvent.click(screen.getByRole('button', { name: /^(Excluir|Deletar|Confirmar)$/ }))

  await screen.findByText('Projeto excluído.')
  expect(writes()).toEqual([['DELETE', '/api/project/1', undefined]])
})

const row = (id: number, titulo: string, ano: string) => ({ ...list[0], id, titulo, ano })

test('lists the newest year first', async () => {
  api.mockImplementation(async () => [row(1, 'Antigo', '2019'), row(2, 'Novo', '2025'), row(3, 'Médio', '2023')])
  render(<Projetos />)

  await screen.findByText('Novo')

  const titles = screen.getAllByRole('row').slice(1).map((r) => r.textContent)
  expect(titles.map((t) => t?.match(/Novo|Médio|Antigo/)?.[0])).toEqual(['Novo', 'Médio', 'Antigo'])
})

test('says so when there is nothing yet', async () => {
  api.mockImplementation(async () => [])
  render(<Projetos />)

  expect(await screen.findByText('Nenhum projeto ainda.')).toBeInTheDocument()
})

test('shows an error and lets the user retry when loading fails', async () => {
  api.mockRejectedValueOnce(new Error('Sem conexão'))
  render(<Projetos />)

  expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão')
  expect(screen.getByRole('button', { name: 'Novo projeto' })).toBeDisabled()

  fireEvent.click(screen.getByText('Tentar de novo'))

  expect(await screen.findByText('Mosteiro')).toBeInTheDocument()
})

test('opens the form with the saved values', async () => {
  render(<Projetos />)

  await open('Editar Mosteiro')

  expect(screen.getByLabelText('Título')).toHaveValue('Mosteiro')
  expect(screen.getByLabelText('Ano')).toHaveValue('2025')
  expect(screen.getByLabelText('Técnica')).toHaveValue('')
  expect(screen.getByLabelText('Local')).toHaveValue('Ibiraçu')
  expect(screen.getAllByRole('img')).toHaveLength(2)
})

test('cancel closes the form without saving', async () => {
  render(<Projetos />)
  await open('Editar Mosteiro')

  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

  expect(screen.queryByRole('button', { name: 'Salvar' })).not.toBeInTheDocument()
  expect(writes()).toEqual([])
})

test('removes a photo from the gallery', async () => {
  render(<Projetos />)
  await open('Editar Mosteiro')

  fireEvent.click(screen.getByRole('button', { name: 'Remover imagem 1' }))
  save()

  await screen.findByText('Projeto atualizado.')
  expect(writes()).toEqual([['PUT', '/api/project/1', expect.objectContaining({ imagens: [32] })]])
})

test('shows the API error inside the form and lets the user try again', async () => {
  api.mockImplementation(async (path: string, options?: RequestInit) => {
    if (options?.method) throw new Error('Sem permissão')
    return list
  })
  render(<Projetos />)
  await open('Editar Mosteiro')

  save()

  expect(await screen.findByRole('alert')).toHaveTextContent('Sem permissão')
  expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
})

test('keeps the item and shows the error when deleting fails', async () => {
  api.mockImplementation(async (path: string, options?: RequestInit) => {
    if (options?.method === 'DELETE') throw new Error('Sem permissão')
    return list
  })
  render(<Projetos />)
  await open('Excluir Mosteiro')

  fireEvent.click(screen.getByRole('button', { name: /^(Excluir|Deletar|Confirmar)$/ }))

  expect(await screen.findByText('Sem permissão')).toBeInTheDocument()
  expect(screen.getByText('Mosteiro')).toBeInTheDocument()
})
