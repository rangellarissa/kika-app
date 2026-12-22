import '../news.scss';

import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { Novidade } from '../../../types/types';
import { useApiList } from '../../../lib/useApiData';
import LoadError from '../../../components/loadError/LoadError';
import BackButton from '../../../components/backButton/BackButton';
import NewsItem from '../NewsItem';
import { findNews } from '../newsAddress';

// One news, at /news/<title-as-slug>. There is no endpoint per news, so it is found in the list.
const NewsDetails = () => {

  const { slug } = useParams();

  const { data: news, failed } = useApiList<Novidade>('/api/novidade');
  const novidade = slug && news ? findNews(news, slug) : undefined;
  const notFound = !!news && !novidade;

  useEffect(() => {
    if (novidade) {
      document.title = `${novidade.titulo} | Kika Carvalho`;
    } else if (notFound) {
      document.title = 'Novidade não encontrada | Kika Carvalho';
    }
  }, [novidade, notFound]);

  if (!failed && !news) {
    return null;
  }

  return (
    <div className="news">
      <BackButton fallback="/news" />
      <div className="news__header">
        <h1>{notFound ? 'Novidade não encontrada' : 'Novidades'}</h1>
      </div>

      {failed && <LoadError />}
      {novidade && <NewsItem novidade={novidade} />}
    </div>
  );
};

export default NewsDetails;
