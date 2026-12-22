import './news.scss';

import { useMemo } from "react";

import { Novidade } from '../../types/types';
import { useApiList } from '../../lib/useApiData';
import { useSeo } from '../../lib/seo';
import LoadError from '../../components/loadError/LoadError';
import BackButton from '../../components/backButton/BackButton';
import NewsItem from './NewsItem';

const News = () => {

  const { data: news, failed } = useApiList<Novidade>('/api/novidade');

  useSeo({ title: 'Novidades', description: 'Novidades da artista visual Kika Carvalho: exposições, projetos e notícias.' });

  const data = useMemo(
    () =>
      [...(news ?? [])].sort((a, b) => {
        const [dayA, monthA, yearA] = a.data.split('/');
        const [dayB, monthB, yearB] = b.data.split('/');

        const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
        const dateB = new Date(`${yearB}-${monthB}-${dayB}`);

        return dateB.getTime() - dateA.getTime();
      }),
    [news]
  );

  if (failed) {
    return (
      <div className="news">
        <BackButton />
        <div className="news__header">
          <h1>Novidades</h1>
        </div>

        <LoadError />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="news">
        <BackButton />
        <div className="news__header">
          <h1>Novidades</h1>
        </div>

        {/* "Em breve..." only once the list has arrived and is really empty. */}
        {news && <p>Em breve...</p>}
      </div>
    );
  }

  return (
    <div className="news">
      <BackButton />
      <div className="news__header">
        <h1>Novidades</h1>
      </div>

      {data.map((novidade) => (
        <NewsItem key={novidade.id} novidade={novidade} linkTitle />
      ))}

    </div>
  );
};

export default News