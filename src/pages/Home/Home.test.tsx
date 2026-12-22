import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'

import Home from './Home'
import { apiError, mockFetch, mockFetchOffline } from '../../__mocks__/mockFetch'

// Lets the faked request finish before the checks, so no state update lands outside the test.
const settle = () => act(async () => {})

const Path = () => <p data-testid="path">{useLocation().pathname}</p>

const show = async (body: unknown = [], status = 200) => {
    const fetchMock = mockFetch(body, status)
    const view = render(<MemoryRouter initialEntries={['/x']}><Home /><Path /></MemoryRouter>)
    await settle()
    // The featured image has an empty alt, so it has no role to search by.
    const featured = () => view.container.querySelector('.home__image img') as HTMLImageElement | null
    const placeholder = () => view.container.querySelector('.home__image-placeholder')
    return { fetchMock, featured, placeholder }
}

const images = [
    { id: 1, imageURL: 'http://x/1.webp', destaque: false },
    { id: 2, imageURL: 'http://x/2.webp', destaque: true },
]

test('links to every section, in order, ending with the contact page', async () => {
    await show()

    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(['/works', '/shows', '/research', '/residencies', '/special-projects', '/about', '/news', '/message'])
    expect(screen.getByRole('link', { name: /Contato \/ Contact/ })).toHaveAttribute('href', '/message')
})

test('goes home when the name is clicked', async () => {
    await show()

    fireEvent.click(screen.getByText('KIKA CARVALHO'))

    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/)
})

test('shows the featured image, faded in once it has loaded', async () => {
    const { fetchMock, featured, placeholder } = await show(images)

    expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/imagem')
    expect(featured()).toHaveAttribute('src', 'http://x/2.webp')
    expect(placeholder()).not.toBeInTheDocument()
    expect(featured()).not.toHaveClass('loaded')

    fireEvent.load(featured() as HTMLImageElement)

    expect(featured()).toHaveClass('loaded')
})

test('shows the placeholder only while the images are loading', async () => {
    mockFetch(images)

    const view = render(<MemoryRouter><Home /></MemoryRouter>)
    const placeholder = () => view.container.querySelector('.home__image-placeholder')

    expect(placeholder()).toBeInTheDocument()

    await settle()

    expect(placeholder()).not.toBeInTheDocument()
})

test('drops the placeholder when no image is featured', async () => {
    const { featured, placeholder } = await show([{ id: 1, imageURL: 'http://x/1.webp', destaque: false }])

    expect(placeholder()).not.toBeInTheDocument()
    expect(featured()).not.toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(8)
})

test('drops the placeholder when there are no images at all', async () => {
    const { placeholder } = await show([])

    expect(placeholder()).not.toBeInTheDocument()
})

describe('when the API fails', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))
    afterEach(() => jest.restoreAllMocks())

    // The menu is the page; without the image there is nothing to wait for.
    test('keeps the menu and drops the loading placeholder after an error answer', async () => {
        const { featured, placeholder } = await show(apiError, 500)

        expect(screen.getAllByRole('link')).toHaveLength(8)
        expect(placeholder()).not.toBeInTheDocument()
        expect(featured()).not.toBeInTheDocument()
    })

    test('does the same when the API cannot be reached', async () => {
        mockFetchOffline()
        const view = render(<MemoryRouter><Home /></MemoryRouter>)
        await settle()

        expect(screen.getAllByRole('link')).toHaveLength(8)
        expect(view.container.querySelector('.home__image-placeholder')).not.toBeInTheDocument()
    })
})
