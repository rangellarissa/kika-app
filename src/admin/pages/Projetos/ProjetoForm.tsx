import { Dialog, DialogActions, DialogContent, DialogTitle, useMediaQuery } from '@mui/material'
import { FormEvent, useState } from 'react'

import { ProjectRow } from '../../../types/types'
import PhotoGallery, { Photo } from '../../components/PhotoGallery'
import RichTextEditor from '../../components/RichTextEditor'

export type ProjetoValues = {
    titulo: string
    ano: string
    tecnica: string
    local: string
    descricao: string
    photos: Photo[]
}

type ProjetoFormProps = {
    projeto: ProjectRow | null
    onSubmit: (values: ProjetoValues) => Promise<void>
    onClose: () => void
}

const ProjetoForm = ({ projeto, onSubmit, onClose }: ProjetoFormProps) => {
    const fullScreen = useMediaQuery('(max-width:768px)')
    const [titulo, setTitulo] = useState(projeto?.titulo ?? '')
    const [ano, setAno] = useState(projeto?.ano ?? '')
    const [tecnica, setTecnica] = useState(projeto?.tecnica ?? '')
    const [local, setLocal] = useState(projeto?.local ?? '')
    const [descricao, setDescricao] = useState(projeto?.descricao ?? '')
    const [photos, setPhotos] = useState<Photo[]>(
        () => projeto?.imagens.map((image) => ({ key: `image-${image.id}`, url: image.imageURL, imageId: image.id })) ?? [],
    )
    const [error, setError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()

        if (!titulo.trim() || !ano.trim() || !descricao.trim()) {
            setError('Preencha título, ano e descrição.')
            return
        }

        setError(null)
        setSaving(true)
        try {
            await onSubmit({ titulo: titulo.trim(), ano: ano.trim(), tecnica: tecnica.trim(), local: local.trim(), descricao, photos })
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
            aria-label={projeto ? 'Editar projeto' : 'Novo projeto'}
        >
            {!projeto && <DialogTitle className="admin__dialog-title">Novo projeto</DialogTitle>}
            <form className="admin__dialog-form" onSubmit={handleSubmit} noValidate>
                <DialogContent className="admin__form">
                    <label htmlFor="ano">Ano</label>
                    <input id="ano" value={ano} onChange={(e) => setAno(e.target.value)} />

                    <label htmlFor="titulo">Título</label>
                    <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />

                    <label htmlFor="tecnica">Técnica</label>
                    <input id="tecnica" value={tecnica} onChange={(e) => setTecnica(e.target.value)} />

                    <label htmlFor="local">Local</label>
                    <input id="local" value={local} onChange={(e) => setLocal(e.target.value)} />

                    <PhotoGallery photos={photos} onChange={setPhotos} onError={setError} disabled={saving} emptyText="Nenhuma imagem." />

                    <RichTextEditor label="Descrição" initialValue={projeto?.descricao ?? ''} onChange={setDescricao} />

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

export default ProjetoForm
