import { Dialog, DialogActions, DialogContent, DialogTitle, useMediaQuery } from '@mui/material'
import { FormEvent, useState } from 'react'

import { Exhibition } from '../../../types/types'
import RichTextEditor from '../../components/RichTextEditor'
import PhotoGallery, { Photo } from '../../components/PhotoGallery'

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

                    <PhotoGallery photos={photos} onChange={setPhotos} onError={setError} disabled={saving} emptyText="Sem imagens, a exposição não aparece na página de exposições do site." />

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
