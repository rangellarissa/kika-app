import { Novidade } from '../../types/types';
import { slugify } from '../../lib/slug';

// A news has no address of its own in the database, so it comes from the title:
// "Nordeste Expandido no Paço Imperial" -> /news/nordeste-expandido-no-paco-imperial
export const newsPath = (titulo: string) => `/news/${slugify(titulo)}`;

// The news whose title makes this slug. With two equal titles the first one wins.
export const findNews = (list: Novidade[], slug: string) =>
  list.find((novidade) => slugify(novidade.titulo) === slug);
