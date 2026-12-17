import { slugify, uniqueSlug } from './slug'

test('removes accents, spaces and punctuation', () => {
  expect(slugify(' Atenção para o Refrão! ')).toBe('atencao-para-o-refrao')
})

test('adds a number when the slug is taken', () => {
  expect(uniqueSlug('Gira', ['gira', 'gira-2'])).toBe('gira-3')
  expect(uniqueSlug('???', [])).toBe('exposicao')
})
