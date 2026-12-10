import { readList, saveList } from './local-list.js';

export const favoritesKey = 'kim-cinema-favorites';

export function favoriteMovies() {
  return readList(favoritesKey).filter(movie => movie?.imdbID && movie.Title);
}

export function toggleFavorite(movie) {
  const { imdbID, Title, Year, Poster } = movie;
  const movies = favoriteMovies();
  const isNew = !movies.some(item => item.imdbID === imdbID);
  const updated = isNew
    ? [{ imdbID, Title, Year, Poster }, ...movies]
    : movies.filter(item => item.imdbID !== imdbID);
  saveList(favoritesKey, updated);
  return isNew;
}
