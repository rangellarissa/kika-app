import { render } from '@testing-library/react'

import FormattedText, { parseInlineFormatting } from './FormattedText'

const html = (text?: string) => render(<FormattedText text={text} />).container.innerHTML

describe('parseInlineFormatting', () => {
    test.each([
        ['plain text', 'plain text'],
        ['**bold**', '<strong>bold</strong>'],
        ['*italic*', '<em>italic</em>'],
        ['***both***', '<strong><em>both</em></strong>'],
        ['**a** and *b*', '<strong>a</strong> and <em>b</em>'],
        ['a single * stays', 'a single * stays'],
    ])('turns %j into %j', (input, output) => {
        expect(parseInlineFormatting(input)).toBe(output)
    })

    test('opens links in a new tab', () => {
        expect(parseInlineFormatting('[site](https://example.com)')).toBe(
            '<a href="https://example.com" target="_blank" rel="noopener noreferrer">site</a>',
        )
    })
})

describe('FormattedText', () => {
    test.each([undefined, '', '  \n\n  '])('renders nothing for %j', (text) => {
        expect(html(text)).toBe('')
    })

    test('makes a paragraph at each blank line and a break at each newline', () => {
        expect(html('one\ntwo\n\nthree\n   \nfour')).toBe('<p>one<br>two</p><p>three</p><p>four</p>')
    })

    // Current behaviour: the text is not escaped. Only the admin can write it.
    test('keeps HTML written in the text', () => {
        expect(html('<b>x</b>')).toBe('<p><b>x</b></p>')
    })
})
