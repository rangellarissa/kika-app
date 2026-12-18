import { Dialog, DialogActions, DialogContent, DialogTitle, useMediaQuery } from '@mui/material'
import { FormEvent, useState } from 'react'

import { ResidencyRow } from '../../../types/types'
import PhotoGallery, { Photo } from '../../components/PhotoGallery'
import RichTextEditor from '../../components/RichTextEditor'

export type ResidenciaValues = {
    titulo: string
    ano: string
    local: string
    instituicao: string
    texto: string
    photos: Photo[]
}

type ResidenciaFormProps = {
    residencia: ResidencyRow | null
    onSubmit: (values: ResidenciaValues) => Promise<void>
    onClose: () => void
}

const ResidenciaForm = ({ residencia, onSubmit, onClose }: ResidenciaFormProps) => {
    const fullScreen = useMediaQuery('(max-width:768px)')
    const [titulo, setTitulo] = useState(residencia?.titulo ?? '')
    const [ano, setAno] = useState(residencia?.ano ?? '')
    const [local, setLocal] = useState(residencia?.local ?? '')
    const [instituicao, setInstituicao] = useState(residencia?.instituicao ?? '')
    const [texto, setTexto] = useState(residencia?.texto ?? '')
    const [photos, setPhotos] = useState<Photo[]>(
        () => residencia?.imagens.map((image) => ({ key: `image-${image.id}`, url: image.imageURL, imageId: image.id })) ?? [],
    )
    const [error, setError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()

        if (!titulo.trim() || !ano.trim() || !local.trim() || !texto.trim()) {
            setError('Preencha título, ano, local e texto.')
            return
        }

        setError(null)
        setSaving(true)
        try {
            await onSubmit({ titulo: titulo.trim(), ano: ano.trim(), local: local.trim(), instituicao: instituicao.trim(), texto, photos })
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
            aria-label={residencia ? 'Editar residência' : 'Nova residência'}
        >
            {!residencia && <DialogTitle className="admin__dialog-title">Nova residência</DialogTitle>}
            <form className="admin__dialog-form" onSubmit={handleSubmit} noValidate>
                <DialogContent className="admin__form">
                    <label htmlFor="ano">Ano</label>
                    <input id="ano" value={ano} onChange={(e) => setAno(e.target.value)} />

                    <label htmlFor="titulo">Título</label>
                    <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />

                    <label htmlFor="local">Local</label>
                    <input id="local" value={local} onChange={(e) => setLocal(e.target.value)} />

                    <label htmlFor="instituicao">Instituição</label>
                    <input id="instituicao" value={instituicao} onChange={(e) => setInstituicao(e.target.value)} />

                    <PhotoGallery photos={photos} onChange={setPhotos} onError={setError} disabled={saving} emptyText="Nenhuma imagem." />

                    <RichTextEditor label="Texto" initialValue={residencia?.texto ?? ''} onChange={setTexto} />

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

export default ResidenciaForm
