// Turns a title into a URL slug: "Atenção para o Refrão" -> "atencao-para-o-refrao".
export const slugify = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')

// Adds -2, -3... until the slug is not taken (the column is unique).
export function uniqueSlug(title: string, taken: string[], fallback = 'exposicao'): string {
    const base = slugify(title) || fallback
    let slug = base
    for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`
    return slug
}
