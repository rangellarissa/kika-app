import { FormEvent, useCallback, useEffect, useState } from 'react'

import { Image } from '../../../types/types'
import ImageField from '../../components/ImageField'
import Toast, { ToastState } from '../../components/Toast'
import { apiFetch } from '../../../lib/api'
import { uploadImage } from '../../../lib/upload'

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.')

const setFeatured = (id: number, destaque: boolean) =>
    apiFetch(`/api/imagem/${id}`, { method: 'PUT', body: JSON.stringify({ destaque }) })

// The public home page shows the single imagem row with destaque = true.
const Inicio = () => {
    const [featured, setFeaturedRows] = useState<Image[]>([])
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [toast, setToast] = useState<ToastState>(null)

    const load = useCallback(async () => {
        setLoadError(null)
        try {
            const images = await apiFetch<Image[]>('/api/imagem', { cache: 'no-store' })
            setFeaturedRows(images.filter((image) => image.destaque))
        } catch (e) {
            setLoadError(errorMessage(e))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
    }, [load])

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()
        if (!file) return

        setError(null)
        setSaving(true)
        try {
            const created = await uploadImage(file)
            // Mark the new image before unmarking the old one, so the home page is never left without one.
            await setFeatured(created.id, true)
            for (const image of featured) {
                await setFeatured(image.id as number, false)
            }
            setFile(null)
            await load()
            setToast({ message: 'Imagem do início atualizada.', severity: 'success' })
        } catch (e) {
            setError(errorMessage(e))
            // Some writes may have gone through; reload so a retry unmarks the right rows.
            await load()
        } finally {
            setSaving(false)
        }
    }

    return (
        <section>
            <div className="admin__section-header">
                <h2>Início</h2>
            </div>

            {loading && <p>Carregando...</p>}
            {loadError && (
                <p className="admin__error" role="alert">
                    {loadError} <button className="admin__button" onClick={load}>Tentar de novo</button>
                </p>
            )}

            {!loading && !loadError && (
                <form className="admin__form admin__form--page" onSubmit={handleSubmit} noValidate>
                    <p>Imagem exibida na página inicial do site. A troca pode levar até 1 hora para aparecer.</p>

                    {/* The key clears the file input after saving. */}
                    <ImageField key={featured[0]?.id} currentUrl={featured[0]?.imageURL} file={file} onChange={setFile} onError={setError} />

                    {error && <p className="admin__error" role="alert">{error}</p>}

                    <div className="admin__form-actions">
                        <button type="submit" className="admin__button admin__button--save" disabled={saving || !file}>
                            {saving ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            )}

            <Toast toast={toast} onClose={() => setToast(null)} />
        </section>
    )
}

export default Inicio
