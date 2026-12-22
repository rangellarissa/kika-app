import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import Inicio from './Inicio'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'

jest.mock('../../../lib/api', () => ({ apiFetch: jest.fn() }))
jest.mock('../../../lib/upload', () => ({
  ...jest.requireActual('../../../lib/upload'),
  uploadImage: jest.fn(),
}))

// jsdom does not implement these; ImageField uses them for the preview.
URL.createObjectURL = jest.fn(() => 'blob:preview')
URL.revokeObjectURL = jest.fn()

const api = apiFetch as jest.Mock
const upload = uploadImage as jest.Mock

const images = [
  { id: 1, imageURL: 'http://x/1.jpg', destaque: false },
  { id: 3, imageURL: 'http://x/3.jpg', destaque: true },
]

const puts = () =>
  api.mock.calls
    .filter(([, options]) => options?.method === 'PUT')
    .map(([path, options]) => [path, JSON.parse(options.body)])

beforeEach(() => {
  jest.resetAllMocks()
  ;(URL.createObjectURL as jest.Mock).mockReturnValue('blob:preview')
  api.mockImplementation(async (path: string, options?: RequestInit) => (options?.method ? {} : images))
  upload.mockResolvedValue({ id: 9, imageURL: 'http://x/9.webp' })
})

const pickImage = (type = 'image/webp') =>
  fireEvent.change(screen.getByLabelText(/Alterar imagem/), {
    target: { files: [new File(['x'], 'foto', { type })] },
  })

const save = () => screen.getByRole('button', { name: 'Salvar' })

test('shows the featured image and waits for a new file before saving', async () => {
  render(<Inicio />)

  expect(await screen.findByAltText('Pré-visualização')).toHaveAttribute('src', 'http://x/3.jpg')
  expect(save()).toBeDisabled()
  expect(api).toHaveBeenCalledWith('/api/imagem', { cache: 'no-store' })
})

test('marks the new image before unmarking the old one', async () => {
  render(<Inicio />)
  await screen.findByAltText('Pré-visualização')

  pickImage()
  fireEvent.click(save())

  await screen.findByText('Imagem do início atualizada.')
  expect(puts()).toEqual([
    ['/api/imagem/9', { destaque: true }],
    ['/api/imagem/3', { destaque: false }],
  ])
})

test('rejects a file that is not an accepted image', async () => {
  render(<Inicio />)
  await screen.findByAltText('Pré-visualização')

  pickImage('application/pdf')

  expect(screen.getByRole('alert')).toHaveTextContent('Use uma imagem JPG, PNG ou WebP.')
  expect(save()).toBeDisabled()
})

test('keeps the old image and shows the error when the upload fails', async () => {
  upload.mockRejectedValue(new Error('Falha no envio'))
  render(<Inicio />)
  await screen.findByAltText('Pré-visualização')

  pickImage()
  fireEvent.click(save())

  expect(await screen.findByRole('alert')).toHaveTextContent('Falha no envio')
  await waitFor(() => expect(save()).toBeEnabled())
  expect(puts()).toEqual([])
})

test('shows an error and lets the user retry when loading fails', async () => {
  api.mockRejectedValueOnce(new Error('Sem conexão'))
  render(<Inicio />)

  expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão')
  expect(screen.queryByLabelText(/Alterar imagem/)).not.toBeInTheDocument()

  fireEvent.click(screen.getByText('Tentar de novo'))

  expect(await screen.findByLabelText(/Alterar imagem/)).toBeInTheDocument()
})
