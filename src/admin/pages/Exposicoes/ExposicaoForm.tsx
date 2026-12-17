import { Dialog, DialogActions, DialogContent, DialogTitle, useMediaQuery } from '@mui/material'
import { ChangeEvent, FormEvent, useState } from 'react'
import { FaArrowLeft, FaArrowRight, FaTrash } from 'react-icons/fa'

import { Exhibition } from '../../../types/types'
import RichTextEditor from '../../components/RichTextEditor'
import { IMAGE_TYPES, validateImage } from '../../../lib/upload'

// One gallery photo. The page fills imageId and linkId as each one is saved, so that
// saving again after an error does not upload or link the same photo twice.
export type Photo = {
    key: string
    url: string
    file?: File
    imageId?: number
    linkId?: number
    ordem?: number | null
}

export type ExposicaoValues = {
    titulo: string
    ano: string
    local: string
    texto: string
    individual: boolean
    photos: Photo[]
}

type ExposicaoFormProps = {
    exposicao: Exhibition | null
    initialPhotos: Photo[]
    onSubmit: (values: ExposicaoValues) => Promise<void>
    onClose: () => void
}

const ExposicaoForm = ({ exposicao, initialPhotos, onSubmit, onClose }: ExposicaoFormProps) => {
    const fullScreen = useMediaQuery('(max-width:768px)')
    const [titulo, setTitulo] = useState(exposicao?.titulo ?? '')
    const [ano, setAno] = useState(exposicao?.ano ?? '')
    const [local, setLocal] = useState(exposicao?.local ?? '')
    const [texto, setTexto] = useState(exposicao?.texto ?? '')
    const [individual, setIndividual] = useState(exposicao?.individual ?? false)
    const [photos, setPhotos] = useState(initialPhotos)
    const [error, setError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)

    const addPhotos = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ''
        setError(files.map(validateImage).find(Boolean) ?? null)
        const added = files
            .filter((file) => !validateImage(file))
            .map((file, index) => ({ key: `new-${Date.now()}-${index}`, url: URL.createObjectURL(file), file }))
        setPhotos((current) => [...current, ...added])
    }

    const move = (from: number, to: number) => {
        const moved = [...photos]
        moved.splice(to, 0, ...moved.splice(from, 1))
        setPhotos(moved)
    }

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()

        if (!titulo.trim() || !/^\d{4}$/.test(ano.trim())) {
            setError('Preencha o título e o ano (4 dígitos).')
            return
        }

        setError(null)
        setSaving(true)
        try {
            await onSubmit({ titulo: titulo.trim(), ano: ano.trim(), local: local.trim(), texto, individual, photos })
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Não foi possível salvar.')
            setSaving(false)
        }
    }

    return (
        <Dialog
            open
            fullScreen={fullScreen}
            onClose={saving ? undefined : onClose}
            fullWidth
            maxWidth="md"
            aria-label={exposicao ? 'Editar exposição' : 'Nova exposição'}
        >
            {!exposicao && <DialogTitle className="admin__dialog-title">Nova exposição</DialogTitle>}
            <form className="admin__dialog-form" onSubmit={handleSubmit} noValidate>
                <DialogContent className="admin__form">
                    <label htmlFor="ano">Ano</label>
                    <input id="ano" inputMode="numeric" maxLength={4} value={ano} onChange={(e) => setAno(e.target.value)} />

                    <label htmlFor="titulo">Título</label>
                    <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />

                    <label htmlFor="local">Local</label>
                    <input id="local" value={local} onChange={(e) => setLocal(e.target.value)} />

                    <label>
                        <input type="checkbox" checked={individual} onChange={(e) => setIndividual(e.target.checked)} /> Exposição individual
                    </label>

                    {photos.length > 0 ? (
                        <ul className="admin__gallery">
                            {photos.map((photo, index) => (
                                <li key={photo.key}>
                                    <img src={photo.url} alt={`Imagem ${index + 1}`} loading="lazy" />
                                    <div>
                                        <button type="button" className="admin__button admin__icon-button" aria-label={`Mover imagem ${index + 1} para antes`} disabled={saving || index === 0} onClick={() => move(index, index - 1)}>
                                            <FaArrowLeft aria-hidden />
                                        </button>
                                        <button type="button" className="admin__button admin__icon-button" aria-label={`Mover imagem ${index + 1} para depois`} disabled={saving || index === photos.length - 1} onClick={() => move(index, index + 1)}>
                                            <FaArrowRight aria-hidden />
                                        </button>
                                        <button type="button" className="admin__button admin__button--delete admin__icon-button" aria-label={`Remover imagem ${index + 1}`} disabled={saving} onClick={() => setPhotos(photos.filter((other) => other !== photo))}>
                                            <FaTrash aria-hidden />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>Sem imagens, a exposição não aparece na página de exposições do site.</p>
                    )}

                    <label htmlFor="photos">Adicionar imagens</label>
                    <input id="photos" type="file" multiple accept={IMAGE_TYPES.join(',')} onChange={addPhotos} disabled={saving} />

                    <RichTextEditor label="Texto" initialValue={exposicao?.texto ?? ''} onChange={setTexto} />

                    {error && <p className="admin__error" role="alert">{error}</p>}
                </DialogContent>
                <DialogActions>
                    <button type="button" className="admin__button" onClick={onClose} disabled={saving}>Cancelar</button>
                    <button type="submit" className="admin__button admin__button--save" disabled={saving}>
                        {saving ? 'Salvando...' : 'Salvar'}
                    </button>
                </DialogActions>
            </form>
        </Dialog>
    )
}

export default ExposicaoForm
