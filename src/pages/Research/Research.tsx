import BackButton from '../../components/backButton/BackButton';
import FormattedText from '../../components/formattedText/FormattedText';
import { ResearchProps } from '../../types/types';
import { useApiList } from '../../lib/useApiData';
import LoadError from '../../components/loadError/LoadError';
import './research.scss';
import { useSeo } from '../../lib/seo';

const Research = () => {
    useSeo({ title: 'Textos e pesquisas', description: 'Textos e pesquisas da artista visual Kika Carvalho.' });

  const { data, failed } = useApiList<ResearchProps>('/api/research');

  return (
    <div className="research">
      <BackButton />
      <div className="research__header">
        <h1>Textos, Pesquisas</h1>
      </div>
      {failed && <LoadError />}
      {data?.map((data, index) => (
        <div className="research__content" key={index}>
          <div className="research__content--header">
            <h1>{data.titulo}</h1>
            <p>{data.autora}</p>
          </div>
          <div className="research__content--text">
            <p>{data.data}</p>
            <FormattedText text={data.texto} />
          </div>
          <div className="research__content--image">
            <img src={data.imagem?.imageURL} alt={data.titulo} loading="lazy" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Research