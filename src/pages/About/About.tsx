import './about.scss'

import { plainText, useSeo } from '../../lib/seo';
import { personLd } from '../../lib/structuredData';

import { Artist } from '../../types/types';
import { useApiRecord } from '../../lib/useApiData';
import LoadError from '../../components/loadError/LoadError';
import BackButton from '../../components/backButton/BackButton';
import FormattedText from '../../components/formattedText/FormattedText';

const About = () => {

    const { data, failed } = useApiRecord<Artist>('/api/artista/1');

    useSeo({ title: 'Sobre', description: data ? plainText(data.description) : undefined, jsonLd: [personLd(data)] });

    if (failed) {
        return (
            <div className="aboutPage">
                <div className="aboutPage__content">
                    <BackButton />
                    <LoadError />
                </div>
            </div>
        );
    }

    if(!data){
    return null;
    };

    return (
        <div className="aboutPage">
                <div className="aboutPage__content" >
                    <BackButton />
                    <div className="aboutPage__content--header">
                        <h1>{data.name}</h1>
                        <p>Vitória - ES, Brasil, 1992</p>
                        <p>Vive e trabalha no Rio de Janeiro, RJ, Brasil</p>                        
                    </div>
                    <div className="aboutPage__content--text">
                    <FormattedText text={data.description} />
                    <p>{data.date}</p>
                    </div>  
                </div>
        </div>
    );
};

export default About