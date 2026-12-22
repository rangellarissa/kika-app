import "./works.scss";
import { useSeo } from "../../lib/seo";
import { artworksLd } from "../../lib/structuredData";

import { ImageList, ImageListItem } from "@mui/material";
import { useEffect, useState, useMemo } from "react";

import ImageModal from "../../components/modal/ImageModal";
import { Obra } from "../../types/types";
import { useApiList } from "../../lib/useApiData";
import LoadError from "../../components/loadError/LoadError";
import BackButton from "../../components/backButton/BackButton";

const Works: React.FC = () => {
    const { data: obra, failed } = useApiList<Obra>('/api/obra');
    const [currentObra, setCurrentObra] = useState<Obra>();
    const [open, setOpen] = useState(false);
    const [loadedImages, setLoadedImages] = useState<number[]>([]);
    const [width, setWidth] = useState<number>(window.innerWidth);

    function handleWindowSizeChange() {
        setWidth(window.innerWidth);
    }

    useEffect(() => {
        window.addEventListener('resize', handleWindowSizeChange);
        return () => window.removeEventListener('resize', handleWindowSizeChange);
    }, []);

    const isMobile = width <= 768;

    // 🔥 pré-carrega primeiras imagens
    useEffect(() => {
        obra?.slice(0, 6).forEach((item) => {
            const img = new window.Image();
            img.src = item.imagem.imageURL;
        });
    }, [obra]);

    const sortedObras = useMemo(() => {
        return [...(obra ?? [])].sort((a, b) => a.ordem - b.ordem);
    }, [obra]);

    useSeo({
        title: 'Trabalhos',
        description: 'Pinturas e obras da artista visual Kika Carvalho.',
        image: sortedObras[0]?.imagem?.imageURL,
        jsonLd: sortedObras.length ? [artworksLd(sortedObras)] : undefined,
    });

    function handleClick(item: Obra) {
        setCurrentObra(item); // evita fetch extra
        setOpen(true);

        // pré-carrega imagem grande
        const img = new window.Image();
        img.src = item.imagem.imageURL;
    }

    function handleClose() {
        setOpen(false);
        setCurrentObra(undefined);
    }

    return (
        <div className="works">
            <BackButton/>

            <div className="works__header">
                <h1>Trabalhos</h1>
            </div>

            {failed && <LoadError />}

            <div className="works__content">
                <ImageList variant="masonry" cols={isMobile ? 2 : 3} gap={20}>
                    {sortedObras.map((item) => (
                        <ImageListItem key={item.id} onClick={() => handleClick(item)}>
                            <img
                                src={item.imagem.imageURL}
                                loading="lazy"
                                alt={item.titulo}
                                onLoad={() =>
                                    setLoadedImages(prev => [...prev, item.id])
                                }
                                className={loadedImages.includes(item.id) ? 'loaded' : ''}
                            />
                        </ImageListItem>
                    ))}
                </ImageList>
            </div>

            {currentObra &&
                <ImageModal
                    titulo={currentObra.titulo}
                    ano={currentObra.ano}
                    tecnica={currentObra.tecnica}
                    disponivel={currentObra.disponivel}
                    dimensoes={currentObra.dimensoes}
                    imageURL={currentObra.imagem.imageURL}
                    open={open}
                    onClose={handleClose}
                />
            }
        </div>
    );
};

export default Works;