import { useCallback, useEffect, useState } from 'react'
import { FaPen, FaTrash } from 'react-icons/fa'

import { ProjectRow } from '../../../types/types'
import ProjetoForm, { ProjetoValues } from './ProjetoForm'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast, { ToastState } from '../../components/Toast'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.')

// Newest year first, then by title.
const byYear = (a: ProjectRow, b: ProjectRow) => b.ano.localeCompare(a.ano) || (a.titulo ?? '').localeCompare(b.titulo ?? '')

const Projetos = () => {
    const [items, setItems] = useState<ProjectRow[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [editing, setEditing] = useState<ProjectRow | 'new' | null>(null)
    const [deleting, setDeleting] = useState<ProjectRow | null>(null)
    const [deletingBusy, setDeletingBusy] = useState(false)
    const [toast, setToast] = useState<ToastState>(null)

    const load = useCallback(async () => {
        setLoadError(null)
        try {
            const data = await apiFetch<ProjectRow[]>('/api/project', { cache: 'no-store' })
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

    const handleSave = async ({ photos, ...fields }: ProjetoValues) => {
        const current = editing === 'new' ? null : editing

        for (const photo of photos) {
            if (photo.file && !photo.imageId) {
                photo.imageId = (await uploadImage(photo.file, fields.titulo)).id
            }
        }
        const body = { ...fields, imagens: photos.map((photo) => photo.imageId) }

        if (current) {
            await apiFetch(`/api/project/${current.id}`, { method: 'PUT', body: JSON.stringify(body) })
        } else {
            await apiFetch('/api/project', { method: 'POST', body: JSON.stringify(body) })
        }

        setEditing(null)
        setToast({ message: current ? 'Projeto atualizado.' : 'Projeto publicado.', severity: 'success' })
        await load()
    }

    const handleDelete = async () => {
        if (!deleting) return
        setDeletingBusy(true)
        try {
            await apiFetch(`/api/project/${deleting.id}`, { method: 'DELETE' })
            setToast({ message: 'Projeto excluído.', severity: 'success' })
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
                <h2>Projetos especiais</h2>
                <button className="admin__button admin__button--save" disabled={loading || !!loadError} onClick={() => setEditing('new')}>
                    Novo projeto
                </button>
            </div>

            {loading && <p>Carregando...</p>}
            {loadError && (
                <p className="admin__error" role="alert">
                    {loadError} <button className="admin__button" onClick={load}>Tentar de novo</button>
                </p>
            )}
            {!loading && !loadError && items.length === 0 && <p>Nenhum projeto ainda.</p>}

            {items.length > 0 && (
                <table className="admin__table admin__table--projetos">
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
                <ProjetoForm projeto={editing === 'new' ? null : editing} onSubmit={handleSave} onClose={() => setEditing(null)} />
            )}

            <ConfirmDialog
                open={!!deleting}
                title="Excluir projeto"
                message={`Excluir "${deleting?.titulo}"? Isso não pode ser desfeito.`}
                busy={deletingBusy}
                onConfirm={handleDelete}
                onCancel={() => setDeleting(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </section>
    )
}

export default Projetos
