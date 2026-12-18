import { ChangeEvent } from 'react'
import { FaArrowLeft, FaArrowRight, FaTrash } from 'react-icons/fa'

import { IMAGE_TYPES, validateImage } from '../../lib/upload'

// One gallery photo. Pages fill imageId (and linkId) as each one is saved, so that saving
// again after an error does not upload or link the same photo twice.
export type Photo = {
    key: string
    url: string
    file?: File
    imageId?: number
    linkId?: number
    ordem?: number | null
}

type PhotoGalleryProps = {
    photos: Photo[]
    onChange: (photos: Photo[]) => void
    onError: (message: string | null) => void
    disabled: boolean
    emptyText: string
}

// Adds, removes and reorders photos; the upload happens when the parent form is saved.
const PhotoGallery = ({ photos, onChange, onError, disabled, emptyText }: PhotoGalleryProps) => {
    const addPhotos = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ''
        onError(files.map(validateImage).find(Boolean) ?? null)
        const added = files
            .filter((file) => !validateImage(file))
            .map((file, index) => ({ key: `new-${Date.now()}-${index}`, url: URL.createObjectURL(file), file }))
        onChange([...photos, ...added])
    }

    const move = (from: number, to: number) => {
        const moved = [...photos]
        moved.splice(to, 0, ...moved.splice(from, 1))
        onChange(moved)
    }

    return (
        <>
            {photos.length > 0 ? (
                <ul className="admin__gallery">
                    {photos.map((photo, index) => (
                        <li key={photo.key}>
                            <img src={photo.url} alt={`Imagem ${index + 1}`} loading="lazy" />
                            <div>
                                <button type="button" className="admin__button admin__icon-button" aria-label={`Mover imagem ${index + 1} para antes`} disabled={disabled || index === 0} onClick={() => move(index, index - 1)}>
                                    <FaArrowLeft aria-hidden />
                                </button>
                                <button type="button" className="admin__button admin__icon-button" aria-label={`Mover imagem ${index + 1} para depois`} disabled={disabled || index === photos.length - 1} onClick={() => move(index, index + 1)}>
                                    <FaArrowRight aria-hidden />
                                </button>
                                <button type="button" className="admin__button admin__button--delete admin__icon-button" aria-label={`Remover imagem ${index + 1}`} disabled={disabled} onClick={() => onChange(photos.filter((other) => other !== photo))}>
                                    <FaTrash aria-hidden />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>{emptyText}</p>
            )}

            <label htmlFor="photos">Adicionar imagens</label>
            <input id="photos" type="file" multiple accept={IMAGE_TYPES.join(',')} onChange={addPhotos} disabled={disabled} />
        </>
    )
}

export default PhotoGallery
