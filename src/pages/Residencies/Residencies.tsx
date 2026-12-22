import './residencies.scss';

import { Residency } from '../../types/types';
import { useApiList } from '../../lib/useApiData';
import LoadError from '../../components/loadError/LoadError';
import BackButton from '../../components/backButton/BackButton';
import FormattedText from '../../components/formattedText/FormattedText';

const Residencies = () => {

  const { data, failed } = useApiList<Residency>('/api/residencia');

  return (
    <div className="residencies">
      <BackButton />
      <div className="residencies__header">
        <h1>Residências</h1>
      </div>

      {failed && <LoadError />}

      {data?.map((residency, index) => (
        <div className="residencies__content" key={index}>
          <div className="residencies__content--header">
            <h2>{residency.titulo}</h2>
          </div>

          <div className="residencies__content--text">
            <p>{residency.ano}</p>
            <p>{residency.local}</p>
            <FormattedText text={residency.texto} />
          </div>
          <div className="residencies__content--image">
            {residency.imagens?.map((imagem, imgIndex) => (
              <img
                key={imgIndex}
                src={imagem.imageURL}
                alt={residency.titulo}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Residencies