import './show-details.scss';

import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import BackButton from '../../../components/backButton/BackButton';
import FormattedText from '../../../components/formattedText/FormattedText';
import ImageCarousel from '../../../components/carousel/imageCarousel/ImageCarousel';
import LoadError from '../../../components/loadError/LoadError';
import { useApiRecord } from '../../../lib/useApiData';

import { Show } from '../../../types/types';

const ShowDetails = () => {

  const { slug } = useParams();

  const { data: show, failed, notFound } = useApiRecord<Show>(slug ? `/api/exposicao/by-slug/${slug}` : null);

  useEffect(() => {
    if (notFound) {
      document.title = 'Exposição não encontrada | Kika Carvalho';
    }

    if (!show) {
      return;
    }

    document.title = `${show.titulo} | Kika Carvalho`;

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        `${show.titulo} — exposição de Kika Carvalho. ${show.local}`
      );
    }
  }, [show, notFound]);

  if (failed) {
    return (
      <div className="show-details">
        <BackButton fallback="/shows" />
        {notFound ? (
          <div className="show-details__header">
            <h1>Exposição não encontrada</h1>
          </div>
        ) : (
          <LoadError />
        )}
      </div>
    );
  }

  if (!show) {
    return null;
  }

  return (
    <div className="show-details">

      <BackButton fallback="/shows" />

      <div className="show-details__header">
        <h1>{show.titulo}</h1>
      </div>

      <div className="show-details__content">
        {!!show.images?.length && (
          <ImageCarousel
            images={show.images}
          />
        )}
        <div className="show-details__content--text">
          <p>{show.ano}</p>
          <p>{show.local}</p>
          <FormattedText text={show.texto} />
        </div>

      </div>

    </div>
  );
};

export default ShowDetails;
