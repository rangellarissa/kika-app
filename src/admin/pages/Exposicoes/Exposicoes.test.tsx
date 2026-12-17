import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import Exposicoes from './Exposicoes'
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

const show = (id: number, titulo: string, ano: string, slug: string) => ({
  id, titulo, ano, slug, local: 'Vitória', texto: 'Texto', individual: false,
})

const data: Record<string, unknown> = {
  '/api/exposicao': [show(1, 'Gira', '2019', 'gira'), show(2, 'Ultramar', '2023', 'ultramar')],
  // Deliberately out of order; the gallery must sort by ordem.
  '/api/exposicao_imagens': [
    { id: 12, exposicao_id: 2, imagem_id: 32, ordem: 2 },
    { id: 11, exposicao_id: 2, imagem_id: 31, ordem: 1 },
  ],
  '/api/imagem': [
    { id: 31, imageURL: 'http://x/31.jpg' },
    { id: 32, imageURL: 'http://x/32.jpg' },
  ],
}

const respond = async (path: string, options?: RequestInit) => {
  if (!options?.method) return data[path]
  if (options.method !== 'POST') return {}
  return path === '/api/exposicao' ? [show(5, 'Gira', '2026', 'gira-2')] : [{ id: 90 }]
}

const writes = () =>
  api.mock.calls
    .filter(([, options]) => options?.method)
    .map(([path, options]) => [options.method, path, options.body && JSON.parse(options.body)])

beforeEach(() => {
  jest.resetAllMocks()
  ;(URL.createObjectURL as jest.Mock).mockReturnValue('blob:preview')
  api.mockImplementation(respond)
  upload.mockResolvedValue({ id: 40, imageURL: 'http://x/40.webp' })
})

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const addPhoto = () =>
  fireEvent.change(screen.getByLabelText('Adicionar imagens'), {
    target: { files: [new File(['x'], 'foto.webp', { type: 'image/webp' })] },
  })
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
const open = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }))

test('lists exposições grouped by year, newest first', async () => {
  render(<Exposicoes />)

  await screen.findByText('Ultramar')
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['2023', '2019'])
})

test('requires a title and a year', async () => {
  render(<Exposicoes />)
  await screen.findByText('Gira')
  await open('Nova exposição')

  save()

  expect(screen.getByRole('alert')).toHaveTextContent('Preencha o título e o ano')
  expect(writes()).toEqual([])
})

test('creates an exposição with a unique slug and links its photos', async () => {
  render(<Exposicoes />)
  await screen.findByText('Gira')
  await open('Nova exposição')

  type('Título', 'Gira')
  type('Ano', '2026')
  addPhoto()
  save()

  await screen.findByText('Exposição publicada.')
  expect(writes()).toEqual([
    ['POST', '/api/exposicao', { titulo: 'Gira', ano: '2026', local: '', texto: '', individual: false, slug: 'gira-2' }],
    ['POST', '/api/exposicao_imagens', { exposicao_id: 5, imagem_id: 40, ordem: 1 }],
  ])
})

test('adds and removes photos, keeping the slug', async () => {
  render(<Exposicoes />)
  await screen.findByText('Ultramar')
  await open('Editar Ultramar')

  expect(screen.getByAltText('Imagem 1')).toHaveAttribute('src', 'http://x/31.jpg')
  addPhoto()
  fireEvent.click(screen.getByRole('button', { name: 'Remover imagem 1' }))
  save()

  await screen.findByText('Exposição atualizada.')
  expect(writes()).toEqual([
    ['PUT', '/api/exposicao/2', { titulo: 'Ultramar', ano: '2023', local: 'Vitória', texto: 'Texto', individual: false }],
    ['DELETE', '/api/exposicao_imagens/11', undefined],
    ['PUT', '/api/exposicao_imagens/12', { ordem: 1 }],
    ['POST', '/api/exposicao_imagens', { exposicao_id: 2, imagem_id: 40, ordem: 2 }],
  ])
})

test('saves the new order of the photos', async () => {
  render(<Exposicoes />)
  await screen.findByText('Ultramar')
  await open('Editar Ultramar')

  fireEvent.click(screen.getByRole('button', { name: 'Mover imagem 2 para antes' }))
  save()

  await screen.findByText('Exposição atualizada.')
  expect(writes().slice(1)).toEqual([
    ['PUT', '/api/exposicao_imagens/12', { ordem: 1 }],
    ['PUT', '/api/exposicao_imagens/11', { ordem: 2 }],
  ])
})

test('saving again after an error does not create or upload twice', async () => {
  let fail = true
  api.mockImplementation(async (path: string, options?: RequestInit) => {
    if (fail && options?.method === 'POST' && path === '/api/exposicao_imagens') {
      fail = false
      throw new Error('Sem conexão')
    }
    return respond(path, options)
  })
  render(<Exposicoes />)
  await screen.findByText('Gira')
  await open('Nova exposição')
  type('Título', 'Gira')
  type('Ano', '2026')
  addPhoto()

  save()
  expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão')
  save()

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(upload).toHaveBeenCalledTimes(1)
  expect(writes().filter(([method, path]) => method === 'POST' && path === '/api/exposicao')).toHaveLength(1)
})

test('deletes after confirmation', async () => {
  render(<Exposicoes />)
  await open('Excluir Gira')

  expect(writes()).toEqual([])
  fireEvent.click(screen.getByRole('button', { name: /^(Excluir|Deletar|Confirmar)$/ }))

  await screen.findByText('Exposição excluída.')
  expect(writes()).toEqual([['DELETE', '/api/exposicao/1', undefined]])
})
