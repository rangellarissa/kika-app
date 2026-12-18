import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Home from './Home'

test('links to the contact page from the menu', async () => {
    global.fetch = jest.fn().mockResolvedValue({ json: async () => [] }) as jest.Mock

    render(<MemoryRouter><Home /></MemoryRouter>)

    expect(await screen.findByRole('link', { name: /Contato \/ Contact/ })).toHaveAttribute('href', '/message')
})
