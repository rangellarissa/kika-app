import './news.scss';

import { useEffect, useMemo } from "react";

import { Novidade } from '../../types/types';
import { useApiList } from '../../lib/useApiData';
import LoadError from '../../components/loadError/LoadError';
import BackButton from '../../components/backButton/BackButton';
import FormattedText from '../../components/formattedText/FormattedText';

// Each news has its own address, so a shared link opens that news and not just the page.
const newsAddress = (id: number) =>
  `${window.location.origin}${window.location.pathname}#novidade-${id}`;

const News = () => {

  const { data: news, failed } = useApiList<Novidade>('/api/novidade');

  useEffect(() => {
    document.title = 'Novidades | Kika Carvalho';
  }, []);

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

  // Opening /news#novidade-7 goes straight to that news, once the list is drawn. The images
  // above it load later and push it down, so it goes there again as each one loads, until
  // the visitor scrolls on their own.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || data.length === 0) {
      return;
    }

    const goToNews = () => document.getElementById(id)?.scrollIntoView?.();
    goToNews();

    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.news__content--image img'));
    const visitorActions = ['wheel', 'touchstart', 'keydown'];
    const stop = () => {
      images.forEach((image) => image.removeEventListener('load', goToNews));
      visitorActions.forEach((action) => window.removeEventListener(action, stop));
    };

    images.filter((image) => !image.complete).forEach((image) => image.addEventListener('load', goToNews));
    visitorActions.forEach((action) => window.addEventListener(action, stop, { once: true }));

    return stop;
  }, [data]);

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
        <div className="news__content" key={novidade.id} id={`novidade-${novidade.id}`}>
          <div className="news__content--header">
            <p>{novidade.data}</p>
            <h2>{novidade.titulo}</h2>
            <div className="news__share">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `${novidade.titulo} - ${newsAddress(novidade.id)}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Compartilhar no WhatsApp"
              >
                <img
                  src="/assets/icons/whatsapp.webp"
                  alt="WhatsApp"
                />
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  novidade.titulo
                )}&url=${encodeURIComponent(newsAddress(novidade.id))}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Compartilhar no X"
              >
                <img
                  src="/assets/icons/x.png"
                  alt="X"
                />
              </a>

              <button
                onClick={() =>
                  navigator.clipboard.writeText(newsAddress(novidade.id))
                }
                aria-label="Copiar link"
              >
                <img
                  src="/assets/icons/link.png"
                  alt="Copiar link"
                />
              </button>
            </div>
          </div>
          <div className="news__content--image">
            <img
              src={novidade.imagem.imageURL}
              alt={novidade.titulo}
              loading="lazy"
            />
            <p>{novidade.image_label}</p>
          </div>
          <div className="news__content--text">
            <FormattedText text={novidade.texto} />
          </div>
        </div>
      ))}

    </div>
  );
};

export default News