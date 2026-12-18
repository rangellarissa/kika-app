import { fireEvent, render } from '@testing-library/react'

import DotNavigation from './DotNavigation'

// The dots have no role or label yet, so they are found by class.
const show = (numDots: number, activeIndex = 0) => {
    const onDotClick = jest.fn()
    const { container } = render(<DotNavigation numDots={numDots} activeIndex={activeIndex} onDotClick={onDotClick} />)
    return { dots: Array.from(container.querySelectorAll('.dot')), onDotClick }
}

test.each([0, 1, 4])('draws %i dots', (numDots) => {
    expect(show(numDots).dots).toHaveLength(numDots)
})

test('marks only the active dot', () => {
    const { dots } = show(3, 1)

    expect(dots.map((dot) => dot.classList.contains('active'))).toEqual([false, true, false])
})

test('tells which dot was clicked', () => {
    const { dots, onDotClick } = show(3)

    fireEvent.click(dots[2])

    expect(onDotClick).toHaveBeenCalledWith(2)
})
