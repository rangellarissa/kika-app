import { act, fireEvent, render, screen } from '@testing-library/react'

import ImageCarousel from './ImageCarousel'

const three = ['a.webp', 'b.webp', 'c.webp']

const show = (images: string[], props: { autoPlay?: boolean; interval?: number } = {}) => {
    const view = render(<ImageCarousel images={images} {...props} />)
    // The images have an empty alt, so they have no role.
    const shown = () =>
        Array.from(view.container.querySelectorAll('img')).findIndex((img) => img.classList.contains('active'))
    const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    const previous = () => fireEvent.click(screen.getByRole('button', { name: 'Previous image' }))
    return { ...view, shown, next, previous }
}

afterEach(() => jest.useRealTimers())

test('renders nothing without images', () => {
    expect(show([]).container).toBeEmptyDOMElement()
})

test('a single image has no arrows or dots', () => {
    const { container, shown } = show(['a.webp'])

    expect(shown()).toBe(0)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(container.querySelector('.dot')).not.toBeInTheDocument()
})

test('shows the first image, with one dot per image', () => {
    const { container, shown } = show(three)

    expect(container.querySelectorAll('img')).toHaveLength(3)
    expect(shown()).toBe(0)
    expect(container.querySelectorAll('.dot')).toHaveLength(3)
})

test('the arrows move through the images and wrap around', () => {
    const { shown, next, previous } = show(three)

    previous()
    expect(shown()).toBe(2)

    next()
    expect(shown()).toBe(0)

    next()
    next()
    expect(shown()).toBe(2)
})

test('the dots are named and the active one is announced', () => {
    show(three)

    expect(screen.getByRole('button', { name: 'Ir para a imagem 1' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'Ir para a imagem 2' })).not.toHaveAttribute('aria-current')
})

test('a dot jumps to its image', () => {
    const { container, shown } = show(three)

    fireEvent.click(container.querySelectorAll('.dot')[1])

    expect(shown()).toBe(1)
    expect(container.querySelectorAll('.dot')[1]).toHaveClass('active')
})

test('goes back to the first image when the gallery changes', () => {
    const { rerender, shown, next } = show(three)
    next()
    expect(shown()).toBe(1)

    rerender(<ImageCarousel images={['x.webp', 'y.webp']} />)

    expect(shown()).toBe(0)
})

describe('autoplay', () => {
    beforeEach(() => jest.useFakeTimers())

    test('advances on its own and starts over after the last image', () => {
        const { shown } = show(three, { autoPlay: true, interval: 1000 })

        act(() => { jest.advanceTimersByTime(1000) })
        expect(shown()).toBe(1)

        act(() => { jest.advanceTimersByTime(2000) })
        expect(shown()).toBe(0)
    })

    test('uses 4 seconds by default', () => {
        const { shown } = show(three, { autoPlay: true })

        act(() => { jest.advanceTimersByTime(3999) })
        expect(shown()).toBe(0)

        act(() => { jest.advanceTimersByTime(1) })
        expect(shown()).toBe(1)
    })

    test.each([
        ['is off', three, {}],
        ['has a single image', ['a.webp'], { autoPlay: true }],
    ])('does not move when it %s', (_, images, props) => {
        const { shown } = show(images, props)

        act(() => { jest.advanceTimersByTime(60000) })

        expect(shown()).toBe(0)
    })

    test('stops its timer when removed', () => {
        const { unmount } = show(three, { autoPlay: true })

        unmount()

        expect(jest.getTimerCount()).toBe(0)
    })
})

test('numbers the alt text of each image when a description is given', () => {
    render(<ImageCarousel images={three} alt="Ultramar" />)
    expect(screen.getByAltText('Ultramar (1 de 3)')).toHaveAttribute('src', 'a.webp')
    expect(screen.getByAltText('Ultramar (3 de 3)')).toHaveAttribute('src', 'c.webp')
})
