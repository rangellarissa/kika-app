import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'

import ImageModal, { ImageModalProps } from './ImageModal'

const Where = () => {
    const { pathname, state } = useLocation()
    return <p data-testid="where">{pathname} {JSON.stringify(state)}</p>
}

const base: ImageModalProps = {
    titulo: 'Sem Título',
    ano: '2022',
    tecnica: 'Óleo sobre tela',
    disponivel: false,
    dimensoes: '153 x 310cm',
    imageURL: 'http://x/obra.webp',
    open: true,
    onClose: jest.fn(),
}

const show = (props: Partial<ImageModalProps> = {}) =>
    render(
        <MemoryRouter>
            <ImageModal {...base} {...props} />
            <Where />
        </MemoryRouter>,
    )

beforeEach(() => jest.resetAllMocks())

test('shows the artwork details and image', () => {
    show()

    expect(screen.getByText('Sem Título, 2022')).toBeInTheDocument()
    expect(screen.getByText('Óleo sobre tela')).toBeInTheDocument()
    expect(screen.getByText('153 x 310cm')).toBeInTheDocument()
    expect(document.querySelector('img')).toHaveAttribute('src', 'http://x/obra.webp')
})

test('shows nothing while closed', () => {
    show({ open: false })

    expect(screen.queryByText('Sem Título, 2022')).not.toBeInTheDocument()
})

test('closes with the X button', () => {
    const onClose = jest.fn()
    show({ onClose })

    fireEvent.click(screen.getByRole('button', { name: 'delete' }))

    expect(onClose).toHaveBeenCalledTimes(1)
})

test('has no contact button when the artwork is not available', () => {
    show()

    expect(screen.queryByText('disponível')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'falar com a galeria' })).not.toBeInTheDocument()
})

test('opens the contact page with the artwork when it is available', () => {
    show({ disponivel: true })

    fireEvent.click(screen.getByRole('button', { name: 'falar com a galeria' }))

    expect(screen.getByTestId('where')).toHaveTextContent('/message {"currentImage":"http://x/obra.webp","workName":"Sem Título"}')
})
