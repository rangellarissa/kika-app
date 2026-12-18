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
