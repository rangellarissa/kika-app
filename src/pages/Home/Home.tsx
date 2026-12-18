import './home.scss'

import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';

import { Image as ImageType } from '../../types/types';

const Home = () => {
    const [data, setData] = useState<ImageType | null>(null);
    const [loaded, setLoaded] = useState(false);

    const navigateTo = useNavigate()

    useEffect(() => {
        async function fetchData() {
            const response = await fetch('https://kika-api.vercel.app/api/imagem');
            const jsonData = await response.json();
            const destaque = jsonData.find((item: ImageType) => item.destaque === true);

            setData(destaque);

            if (destaque?.imageURL) {
                const img = new Image();
                img.src = destaque.imageURL;
            }
        }

        fetchData();
    }, []);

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
                {!data && <div className="home__image-placeholder" />}

                {data && (
                <img
                    src={data.imageURL}
                    alt=""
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