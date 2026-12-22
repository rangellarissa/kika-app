import { Link } from 'react-router-dom';

import { Novidade } from '../../types/types';
import FormattedText from '../../components/formattedText/FormattedText';
import { newsPath } from './newsAddress';

type NewsItemProps = {
  novidade: Novidade;
  // In the list the title opens the page of that news; on that page it is plain text.
  linkTitle?: boolean;
};

const NewsItem = ({ novidade, linkTitle = false }: NewsItemProps) => {
  const address = `${window.location.origin}${newsPath(novidade.titulo)}`;

  return (
    <div className="news__content">
      <div className="news__content--header">
        <p>{novidade.data}</p>
        <h2>{linkTitle ? <Link to={newsPath(novidade.titulo)}>{novidade.titulo}</Link> : novidade.titulo}</h2>
        <div className="news__share">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `${novidade.titulo} - ${address}`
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
            )}&url=${encodeURIComponent(address)}`}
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
              navigator.clipboard.writeText(address)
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
  );
};

export default NewsItem;
