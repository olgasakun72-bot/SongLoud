import { normalized } from './import-utils.mjs';
export function matchesGenre(track, genres, selectedId, query) {
  const genre = genres.find(g => g.id === track.genre_id) || genres.find(g => normalized(g.name) === normalized(track.genre) || (g.label_ru && normalized(g.label_ru) === normalized(track.genre)));
  const categoryMatch = !selectedId || genre?.id === selectedId || genre?.parent_id === selectedId;
  const text = normalized(query);
  const searchMatch = text.length < 2 || [genre?.name, genre?.label_ru, track.genre].some(value => normalized(value).includes(text));
  return !!categoryMatch && searchMatch;
}
