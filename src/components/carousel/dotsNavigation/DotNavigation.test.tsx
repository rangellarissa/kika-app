import { fireEvent, render, screen } from '@testing-library/react'

import DotNavigation from './DotNavigation'

const show = (numDots: number, activeIndex = 0) => {
    const onDotClick = jest.fn()
    render(<DotNavigation numDots={numDots} activeIndex={activeIndex} onDotClick={onDotClick} />)
    return { dots: screen.queryAllByRole('button'), onDotClick }
}

test.each([0, 1, 4])('draws %i dots', (numDots) => {
    expect(show(numDots).dots).toHaveLength(numDots)
})

test('each dot is a button named after its image', () => {
    const { dots } = show(3)

    expect(dots.map((dot) => dot.getAttribute('aria-label'))).toEqual(['Ir para a imagem 1', 'Ir para a imagem 2', 'Ir para a imagem 3'])
    expect(screen.getByRole('group', { name: 'Escolher imagem' })).toBeInTheDocument()
})

test('marks only the active dot, for the eye and for screen readers', () => {
    const { dots } = show(3, 1)

    expect(dots.map((dot) => dot.classList.contains('active'))).toEqual([false, true, false])
    expect(dots.map((dot) => dot.getAttribute('aria-current'))).toEqual([null, 'true', null])
})

test('tells which dot was clicked', () => {
    const { onDotClick } = show(3)

    fireEvent.click(screen.getByRole('button', { name: 'Ir para a imagem 3' }))

    expect(onDotClick).toHaveBeenCalledWith(2)
})

test('can be reached with the keyboard and does not submit a form around it', () => {
    const submit = jest.fn((event) => event.preventDefault())
    render(
        <form onSubmit={submit}>
            <DotNavigation numDots={2} activeIndex={0} onDotClick={jest.fn()} />
        </form>,
    )
    const dot = screen.getByRole('button', { name: 'Ir para a imagem 2' })

    dot.focus()
    fireEvent.click(dot)

    expect(dot).toHaveFocus()
    expect(dot).toHaveAttribute('type', 'button')
    expect(submit).not.toHaveBeenCalled()
})
