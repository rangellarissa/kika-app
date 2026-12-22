import { render, screen } from '@testing-library/react'

import AdminPlaceholder from './AdminPlaceholder'

test('shows the tab title and that it is under construction', () => {
    render(<AdminPlaceholder title="projetos" />)

    expect(screen.getByRole('heading', { name: 'projetos' })).toBeInTheDocument()
    expect(screen.getByText('Em construção.')).toBeInTheDocument()
})
