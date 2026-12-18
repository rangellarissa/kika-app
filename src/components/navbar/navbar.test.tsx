import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'

import Navbar from './Navbar'

const Path = () => <p data-testid="path">{useLocation().pathname}</p>

const show = () =>
    render(
        <MemoryRouter initialEntries={['/works']}>
            <Navbar />
            <Path />
        </MemoryRouter>,
    )
const toggle = () => fireEvent.click(screen.getByRole('button', { name: 'menu' }))
const links = () => screen.getAllByRole('link').map((link) => link.getAttribute('href'))

const pages = ['/about', '/shows', '/works', '/news']

test('shows the artist name and the page links', () => {
    show()

    expect(screen.getByText('KIKA CARVALHO')).toBeInTheDocument()
    expect(links()).toEqual(pages)
})

test('opens and closes the mobile menu', () => {
    show()

    toggle()
    expect(links()).toEqual([...pages, ...pages])
    for (const name of ['Sobre', 'Exposições', 'Trabalhos', 'Novidades']) {
        expect(screen.getAllByRole('link', { name })).toHaveLength(2)
    }

    toggle()
    expect(links()).toEqual(pages)
})

test('goes home when the name is clicked', () => {
    show()

    fireEvent.click(screen.getByText('KIKA CARVALHO'))

    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/)
})
