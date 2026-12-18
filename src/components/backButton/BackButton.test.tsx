import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import BackButton from './BackButton'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
}))

// How many pages the browser tab has visited.
const historyLength = (length: number) => jest.spyOn(window.history, 'length', 'get').mockReturnValue(length)

const click = (fallback?: string) => {
    render(<MemoryRouter><BackButton fallback={fallback} /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button'))
}

beforeEach(() => jest.resetAllMocks())
afterEach(() => jest.restoreAllMocks())

test('goes back when there is a previous page', () => {
    historyLength(2)

    click('/shows')

    expect(mockNavigate).toHaveBeenCalledWith(-1)
})

test.each([
    [undefined, '/'],
    ['/shows', '/shows'],
])('opened directly, goes to the fallback (%s)', (fallback, path) => {
    historyLength(1)

    click(fallback)

    expect(mockNavigate).toHaveBeenCalledWith(path)
})
