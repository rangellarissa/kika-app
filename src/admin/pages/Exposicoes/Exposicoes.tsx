import { useCallback, useEffect, useState } from 'react'
import { FaPen, FaTrash } from 'react-icons/fa'

import { Exhibition, ExhibitionImage, Image } from '../../../types/types'
import ExposicaoForm, { ExposicaoValues } from './ExposicaoForm'
import { Photo } from '../../components/PhotoGallery'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast, { ToastState } from '../../components/Toast'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'
import { uniqueSlug } from '../../../lib/slug'

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.')

// Newest year first, then by title.
const byYear = (a: Exhibition, b: Exhibition) => Number(b.ano) - Number(a.ano) || a.titulo.localeCompare(b.titulo)

type Editing = { exposicao: Exhibition | null; photos: Photo[] }

const Exposicoes = () => {
    const [items, setItems] = useState<Exhibition[]>([])
    const [links, setLinks] = useState<ExhibitionImage[]>([])
    const [images, setImages] = useState<Image[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [editing, setEditing] = useState<Editing | null>(null)
    const [deleting, setDeleting] = useState<Exhibition | null>(null)
    const [deletingBusy, setDeletingBusy] = useState(false)
    const [toast, setToast] = useState<ToastState>(null)

    const load = useCallback(async () => {
        setLoadError(null)
        try {
            const fresh = { cache: 'no-store' } as const
            const [exhibitions, exhibitionImages, allImages] = await Promise.all([
                apiFetch<Exhibition[]>('/api/exposicao', fresh),
                apiFetch<ExhibitionImage[]>('/api/exposicao_imagens', fresh),
                apiFetch<Image[]>('/api/imagem', fresh),
            ])
            setItems([...exhibitions].sort(byYear))
            setLinks(exhibitionImages)
            setImages(allImages)
        } catch (e) {
            setLoadError(errorMessage(e))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
    }, [load])

    const photosOf = (exposicaoId: number): Photo[] =>
        links
            .filter((link) => link.exposicao_id === exposicaoId)
            .sort((a, b) => (a.ordem ?? Infinity) - (b.ordem ?? Infinity) || a.id - b.id)
            .map((link) => ({
                key: `link-${link.id}`,
                url: images.find((image) => image.id === link.imagem_id)?.imageURL ?? '',
                imageId: link.imagem_id,
                linkId: link.id,
                ordem: link.ordem,
            }))

    const handleSave = async ({ photos, ...fields }: ExposicaoValues) => {
        if (!editing) return
        let current = editing.exposicao

        // Upload first, so a failed upload leaves the exposição untouched.
        for (const photo of photos) {
            if (photo.file && !photo.imageId) {
                photo.imageId = (await uploadImage(photo.file, fields.titulo)).id
            }
        }

        if (current) {
            // The slug is kept, so links to the exposição keep working.
            await apiFetch(`/api/exposicao/${current.id}`, { method: 'PUT', body: JSON.stringify(fields) })
        } else {
            const slug = uniqueSlug(fields.titulo, items.map((item) => item.slug))
            const [created] = await apiFetch<Exhibition[]>('/api/exposicao', { method: 'POST', body: JSON.stringify({ ...fields, slug }) })
            current = created
            // Remember it, so saving again after an error updates instead of creating another.
            setEditing({ ...editing, exposicao: created })
        }

        // Links that were in the gallery and are not anymore. Deleting one twice is harmless.
        const kept = new Set(photos.map((photo) => photo.linkId))
        // Read them again: an earlier attempt that failed halfway may have added some.
        const saved = await apiFetch<ExhibitionImage[]>('/api/exposicao_imagens', { cache: 'no-store' })
        for (const link of saved) {
            if (link.exposicao_id === current.id && !kept.has(link.id)) {
                await apiFetch(`/api/exposicao_imagens/${link.id}`, { method: 'DELETE' })
            }
        }

        for (const [index, photo] of photos.entries()) {
            const ordem = index + 1
            if (!photo.linkId) {
                const [link] = await apiFetch<ExhibitionImage[]>('/api/exposicao_imagens', {
                    method: 'POST',
                    body: JSON.stringify({ exposicao_id: current.id, imagem_id: photo.imageId, ordem }),
                })
                photo.linkId = link.id
            } else if (photo.ordem !== ordem) {
                await apiFetch(`/api/exposicao_imagens/${photo.linkId}`, { method: 'PUT', body: JSON.stringify({ ordem }) })
            }
            photo.ordem = ordem
        }

        setToast({ message: editing.exposicao ? 'Exposição atualizada.' : 'Exposição publicada.', severity: 'success' })
        setEditing(null)
        await load()
    }

    const handleClose = () => {
        setEditing(null)
        // A save that failed halfway may have changed something.
        load()
    }

    const handleDelete = async () => {
        if (!deleting) return
        setDeletingBusy(true)
        try {
            await apiFetch(`/api/exposicao/${deleting.id}`, { method: 'DELETE' })
            setToast({ message: 'Exposição excluída.', severity: 'success' })
            setDeleting(null)
            await load()
        } catch (e) {
            setToast({ message: errorMessage(e), severity: 'error' })
        } finally {
            setDeletingBusy(false)
        }
    }

    const years = Array.from(new Set(items.map((item) => item.ano)))

    return (
        <section>
            <div className="admin__section-header">
                <h2>Exposições</h2>
                <button className="admin__button admin__button--save" disabled={loading || !!loadError} onClick={() => setEditing({ exposicao: null, photos: [] })}>
                    Nova exposição
                </button>
            </div>

            {loading && <p>Carregando...</p>}
            {loadError && (
                <p className="admin__error" role="alert">
                    {loadError} <button className="admin__button" onClick={load}>Tentar de novo</button>
                </p>
            )}
            {!loading && !loadError && items.length === 0 && <p>Nenhuma exposição ainda.</p>}

            {years.map((year) => (
                <div key={year}>
                    <h3 className="admin__year">{year}</h3>
                    <table className="admin__table admin__table--exposicoes">
                        <tbody>
                            {items.filter((item) => item.ano === year).map((item) => (
                                <tr key={item.id}>
                                    <td className="admin__cell-title">{item.titulo}</td>
                                    <td className="admin__table-actions">
                                        <button className="admin__button" aria-label={`Editar ${item.titulo}`} onClick={() => setEditing({ exposicao: item, photos: photosOf(item.id) })}>
                                            <FaPen className="admin__action-icon" aria-hidden />
                                            <span className="admin__action-label">Editar</span>
                                        </button>
                                        <button className="admin__button admin__button--delete" aria-label={`Excluir ${item.titulo}`} onClick={() => setDeleting(item)}>
                                            <FaTrash className="admin__action-icon" aria-hidden />
                                            <span className="admin__action-label">Excluir</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ))}

            {editing && (
                <ExposicaoForm exposicao={editing.exposicao} initialPhotos={editing.photos} onSubmit={handleSave} onClose={handleClose} />
            )}

            <ConfirmDialog
                open={!!deleting}
                title="Excluir exposição"
                message={`Excluir "${deleting?.titulo}"? Isso não pode ser desfeito.`}
                busy={deletingBusy}
                onConfirm={handleDelete}
                onCancel={() => setDeleting(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </section>
    )
}

export default Exposicoes
