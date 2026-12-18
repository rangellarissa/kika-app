import { toMarkdown } from './richText'
import { byOrder } from './order'

test('toMarkdown copes with empty documents and nodes', () => {
    expect(toMarkdown({})).toBe('')
    expect(toMarkdown({ content: [{ type: 'paragraph' }] })).toBe('')
    expect(toMarkdown({ content: [{ type: 'paragraph', content: [{ type: 'text' }, { type: 'text', text: 'a' }] }] })).toBe('a')
})

test('toMarkdown keeps a text made only of spaces and a link without address', () => {
    const content = [
        { type: 'text', text: 'a' },
        { type: 'text', text: ' ', marks: [{ type: 'bold' }] },
        { type: 'text', text: 'b', marks: [{ type: 'link' }] },
    ]

    expect(toMarkdown({ content: [{ type: 'paragraph', content }] })).toBe('a b')
})

test('byOrder keeps two rows without ordem in id order', () => {
    expect([{ id: 2, ordem: null }, { id: 1, ordem: null }].sort(byOrder).map((row) => row.id)).toEqual([1, 2])
})
