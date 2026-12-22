import './home.scss'
import { useSeo } from '../../lib/seo'
import { personLd, websiteLd } from '../../lib/structuredData'

import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';

import { Image as ImageType } from '../../types/types';
import { useApiList } from '../../lib/useApiData';

const Home = () => {
    useSeo({ jsonLd: [personLd(), websiteLd()] })
    const { data: images, failed } = useApiList<ImageType>('/api/imagem');
    const data = images?.find((item) => item.destaque === true);
    const [loaded, setLoaded] = useState(false);

    const navigateTo = useNavigate()

    useEffect(() => {
        if (data?.imageURL) {
            const img = new Image();
            img.src = data.imageURL;
        }
    }, [data?.imageURL]);

    return (
        <div className="home">
            <div className="home__menu">
                <span onClick={() => navigateTo("/")}>KIKA CARVALHO</span>
                <ul>
                    <li><Link to="/works">1. Trabalhos / Works </Link></li>
                    <li><Link to="/shows">2. Exposições / Shows </Link></li>
                    <li><Link to="/research">3. Textos, pesquisas / Texts, research </Link></li>
                    <li><Link to="/residencies">4. Residências / Residencies </Link></li>
                    <li><Link to="/special-projects">5. Projetos especiais / Special projects </Link></li>
                    <li><Link to="/about">6. Sobre / About </Link></li>
                    <li><Link to="/news">7. Novidades / News </Link></li>
                    <li><Link to="/message">8. Contato / Contact </Link></li>
                </ul>
            </div>

            <div className="home__image">
                {/* Only while loading: with no featured image there is nothing to wait for. */}
                {!images && !failed && <div className="home__image-placeholder" />}

                {data && (
                <img
                    src={data.imageURL}
                    alt={data.legenda || 'Obra de Kika Carvalho'}
                    loading="eager"
                    onLoad={() => setLoaded(true)}
                    className={loaded ? 'loaded' : ''}
                />
                )}
            </div>
        </div>
    );
};

export default Home;