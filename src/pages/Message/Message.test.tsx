import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import emailjs from '@emailjs/browser'

import Message from './Message'

jest.mock('@emailjs/browser', () => ({ __esModule: true, default: { send: jest.fn() } }))

const send = emailjs.send as jest.Mock

const success = 'Email enviado com sucesso!'
const failure = 'Não foi possível enviar sua mensagem. Tente novamente.'

const fill = () => {
    render(<MemoryRouter><Message /></MemoryRouter>)
    const type = (placeholder: string, value: string) =>
        fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })
    type('Digite seu email', 'maria@example.com')
    type('Digite seu nome completo', 'Maria')
    type('Digite aqui sua mensagem', 'Olá')
}
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
const field = () => screen.getByPlaceholderText('Digite aqui sua mensagem')

beforeEach(() => {
    jest.resetAllMocks()
    jest.spyOn(console, 'error').mockImplementation(() => {})
})

test('waits for the answer before saying it was sent, and then clears the form', async () => {
    let answer = () => {}
    send.mockReturnValue(new Promise<void>((resolve) => { answer = resolve }))
    fill()

    submit()

    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
    expect(screen.queryByText(success)).not.toBeInTheDocument()

    answer()

    expect(await screen.findByText(success)).toBeInTheDocument()
    expect(field()).toHaveValue('')
    expect(send.mock.calls[0][2]).toMatchObject({ from_name: 'Maria', email: 'maria@example.com', message: 'Olá' })
})

test('shows an error and keeps the message when sending fails', async () => {
    send.mockRejectedValue({ status: 400 })
    fill()

    submit()

    expect(await screen.findByText(failure)).toBeInTheDocument()
    expect(screen.queryByText(success)).not.toBeInTheDocument()
    expect(field()).toHaveValue('Olá')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeEnabled()
})

test('shows no image when opened from the menu', () => {
    fill()

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
})

describe('validation', () => {
    const alertMock = () => jest.spyOn(window, 'alert').mockImplementation(() => {})
    const type = (placeholder: string, value: string) =>
        fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })

    test.each([
        ['email', 'Digite seu email'],
        ['name', 'Digite seu nome completo'],
        ['message', 'Digite aqui sua mensagem'],
    ])('asks for every required field (%s missing)', (_, missing) => {
        const alert = alertMock()
        fill()
        type(missing, '')

        submit()

        expect(alert).toHaveBeenCalledWith('Preencha todos os campos')
        expect(send).not.toHaveBeenCalled()
    })

    test('refuses an invalid email and clears it', () => {
        const alert = alertMock()
        fill()
        type('Digite seu email', 'maria@')

        submit()

        expect(alert).toHaveBeenCalledWith('Preencha um email válido')
        expect(screen.getByPlaceholderText('Digite seu email')).toHaveValue('')
        expect(send).not.toHaveBeenCalled()
    })

    test('sends the phone when it was typed', async () => {
        send.mockResolvedValue({ status: 200 })
        fill()
        fireEvent.change(screen.getByLabelText('Telefone'), { target: { value: '27999998888' } })

        submit()

        await screen.findByText(success)
        expect(send.mock.calls[0][2]).toMatchObject({ from_number: '27999998888' })
    })

    test('sends nothing twice while a send is in progress', async () => {
        send.mockReturnValue(new Promise(() => {}))
        fill()

        submit()
        fireEvent.submit(screen.getByRole('button', { name: 'Enviando...' }).closest('form') as HTMLFormElement)

        expect(send).toHaveBeenCalledTimes(1)
    })
})
