import './shows.scss';
import { useSeo } from '../../lib/seo';

import { useMemo } from "react";
import { Link } from 'react-router-dom';

import { Show } from '../../types/types';
import { useApiList } from '../../lib/useApiData';
import LoadError from '../../components/loadError/LoadError';
import BackButton from '../../components/backButton/BackButton';

const Shows = () => {
    useSeo({ title: 'Exposições', description: 'Exposições individuais e coletivas da artista visual Kika Carvalho.' });

  const { data, failed } = useApiList<Show>('/api/exposicao');

  const sortedShows = useMemo(() => {
    return [...(data ?? [])].sort((a, b) => Number(b.ano) - Number(a.ano));
  }, [data]);

  const validShows = sortedShows.filter(
    (show) => show.images?.length
  );

  if (failed) {
    return (
      <div className="shows">
        <BackButton />
        <div className="shows__header">
          <h1>Exposições</h1>
        </div>
        <LoadError />
      </div>
    );
  }

  if (!data) {
    return <p>Loading...</p>;
  }

  return (
    <div className="shows">
      <BackButton />
      <div className="shows__header">
        <h1>Exposições</h1>
      </div>

      {validShows.length === 0 && <p>Em breve...</p>}

      <div className="shows__grid">
        {validShows.map((show) => (
            <Link
              key={show.id}
              to={`/shows/${show.slug}`}
              className="shows__card"
            >
              {show.images && 
                <img
                  src={show.images[0]}
                  alt={`exposição ${show.titulo} de Kika Carvalho`}
                  loading="lazy"
                />
              }
              <h2>{show.titulo}, {show.ano}</h2>
            </Link>
        ))}
      </div>
    </div>
  );
};

export default Shows;