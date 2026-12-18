import { useCallback, useEffect, useState } from 'react'
import { FaPen, FaTrash } from 'react-icons/fa'

import { ResidencyRow } from '../../../types/types'
import ResidenciaForm, { ResidenciaValues } from './ResidenciaForm'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast, { ToastState } from '../../components/Toast'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'
import { uniqueSlug } from '../../../lib/slug'

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.')

// Newest year first, then by title.
const byYear = (a: ResidencyRow, b: ResidencyRow) => b.ano.localeCompare(a.ano) || a.titulo.localeCompare(b.titulo)

const Residencias = () => {
    const [items, setItems] = useState<ResidencyRow[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [editing, setEditing] = useState<ResidencyRow | 'new' | null>(null)
    const [deleting, setDeleting] = useState<ResidencyRow | null>(null)
    const [deletingBusy, setDeletingBusy] = useState(false)
    const [toast, setToast] = useState<ToastState>(null)

    const load = useCallback(async () => {
        setLoadError(null)
        try {
            const data = await apiFetch<ResidencyRow[]>('/api/residencia', { cache: 'no-store' })
            setItems([...data].sort(byYear))
        } catch (e) {
            setLoadError(errorMessage(e))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
    }, [load])

    const handleSave = async ({ photos, ...fields }: ResidenciaValues) => {
        const current = editing === 'new' ? null : editing

        for (const photo of photos) {
            if (photo.file && !photo.imageId) {
                photo.imageId = (await uploadImage(photo.file, fields.titulo)).id
            }
        }
        const body = { ...fields, imagens: photos.map((photo) => photo.imageId) }

        if (current) {
            // The slug is kept, so links keep working.
            await apiFetch(`/api/residencia/${current.id}`, { method: 'PUT', body: JSON.stringify(body) })
        } else {
            const slug = uniqueSlug(fields.titulo, items.map((item) => item.slug ?? ''), 'residencia')
            await apiFetch('/api/residencia', { method: 'POST', body: JSON.stringify({ ...body, slug }) })
        }

        setEditing(null)
        setToast({ message: current ? 'Residência atualizada.' : 'Residência publicada.', severity: 'success' })
        await load()
    }

    const handleDelete = async () => {
        if (!deleting) return
        setDeletingBusy(true)
        try {
            await apiFetch(`/api/residencia/${deleting.id}`, { method: 'DELETE' })
            setToast({ message: 'Residência excluída.', severity: 'success' })
            setDeleting(null)
            await load()
        } catch (e) {
            setToast({ message: errorMessage(e), severity: 'error' })
        } finally {
            setDeletingBusy(false)
        }
    }

    return (
        <section>
            <div className="admin__section-header">
                <h2>Residências</h2>
                <button className="admin__button admin__button--save" disabled={loading || !!loadError} onClick={() => setEditing('new')}>
                    Nova residência
                </button>
            </div>

            {loading && <p>Carregando...</p>}
            {loadError && (
                <p className="admin__error" role="alert">
                    {loadError} <button className="admin__button" onClick={load}>Tentar de novo</button>
                </p>
            )}
            {!loading && !loadError && items.length === 0 && <p>Nenhuma residência ainda.</p>}

            {items.length > 0 && (
                <table className="admin__table admin__table--residencias">
                    <thead>
                        <tr>
                            <th>Ano</th>
                            <th>Título</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.id}>
                                <td>{item.ano}</td>
                                <td className="admin__cell-title">{item.titulo}</td>
                                <td className="admin__table-actions">
                                    <button className="admin__button" aria-label={`Editar ${item.titulo}`} onClick={() => setEditing(item)}>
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
            )}

            {editing && (
                <ResidenciaForm residencia={editing === 'new' ? null : editing} onSubmit={handleSave} onClose={() => setEditing(null)} />
            )}

            <ConfirmDialog
                open={!!deleting}
                title="Excluir residência"
                message={`Excluir "${deleting?.titulo}"? Isso não pode ser desfeito.`}
                busy={deletingBusy}
                onConfirm={handleDelete}
                onCancel={() => setDeleting(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </section>
    )
}

export default Residencias
