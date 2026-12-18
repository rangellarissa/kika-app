import { fireEvent, render, screen } from '@testing-library/react'

import Residencias from './Residencias'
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
    id: 1, titulo: 'Mosteiro', ano: '2025', local: 'Ibiraçu', instituicao: null, texto: 'Texto', slug: 'mosteiro',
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

test('requires title, year, place and text', async () => {
  render(<Residencias />)
  await screen.findByText('Mosteiro')
  await open('Nova residência')

  save()

  expect(screen.getByRole('alert')).toHaveTextContent('Preencha título, ano, local e texto.')
  expect(writes()).toEqual([])
})

test('creates a residência with a slug and the uploaded photo', async () => {
  render(<Residencias />)
  await screen.findByText('Mosteiro')
  await open('Nova residência')

  type('Título', 'Mosteiro')
  type('Ano', '2026')
  type('Local', 'Vitória')
  type('Texto', 'Sobre')
  addPhoto()
  save()

  await screen.findByText('Residência publicada.')
  expect(writes()).toEqual([
    ['POST', '/api/residencia', { titulo: 'Mosteiro', ano: '2026', local: 'Vitória', instituicao: '', texto: 'Sobre', imagens: [40], slug: 'mosteiro-2' }],
  ])
})

test('saves the new order of the photos and keeps the slug', async () => {
  render(<Residencias />)
  await open('Editar Mosteiro')

  fireEvent.click(screen.getByRole('button', { name: 'Mover imagem 2 para antes' }))
  save()

  await screen.findByText('Residência atualizada.')
  expect(writes()).toEqual([
    ['PUT', '/api/residencia/1', { titulo: 'Mosteiro', ano: '2025', local: 'Ibiraçu', instituicao: '', texto: 'Texto', imagens: [32, 31] }],
  ])
  expect(upload).not.toHaveBeenCalled()
})

test('deletes after confirmation', async () => {
  render(<Residencias />)
  await open('Excluir Mosteiro')

  expect(writes()).toEqual([])
  fireEvent.click(screen.getByRole('button', { name: /^(Excluir|Deletar|Confirmar)$/ }))

  await screen.findByText('Residência excluída.')
  expect(writes()).toEqual([['DELETE', '/api/residencia/1', undefined]])
})
