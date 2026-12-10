import { favoriteMovies, favoritesKey, toggleFavorite } from './favorites-store.js';

export function element(tag, value = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = className;
  return node;
}

export function poster(url, title) {
  const frame = element('div', 'Affiche indisponible', 'poster');
  if (url?.startsWith('https://')) {
    const img = element('img');
    img.alt = 'Affiche de ' + title;
    img.loading = 'lazy';
    img.addEventListener('error', () => { frame.textContent = 'Affiche indisponible'; });
    img.src = url;
    frame.replaceChildren(img);
  }
  return frame;
}

function updateFavoriteButton(button, liked) {
  button.setAttribute('aria-pressed', String(liked));
  button.firstElementChild.textContent = liked ? '♥' : '♡';
}

function syncFavoriteButtons() {
  const ids = new Set(favoriteMovies().map(movie => movie.imdbID));
  for (const button of document.querySelectorAll('.favorite-button')) {
    updateFavoriteButton(button, ids.has(button.dataset.movieId));
  }
}

export function favoriteButton(movie, onToggle) {
  const button = element('button', '', 'favorite-button');
  const icon = element('span', '', 'favorite-icon');
  icon.setAttribute('aria-hidden', 'true');
  button.append(icon, document.createTextNode(' J’aime'));
  button.type = 'button';
  button.dataset.movieId = movie.imdbID;
  button.setAttribute('aria-label', 'J’aime ' + movie.Title);
  updateFavoriteButton(button, favoriteMovies().some(item => item.imdbID === movie.imdbID));
  button.addEventListener('click', () => {
    toggleFavorite(movie);
    syncFavoriteButtons();
    onToggle?.();
  });
  return button;
}

window.addEventListener('pageshow', syncFavoriteButtons);
window.addEventListener('storage', event => {
  if (!event.key || event.key === favoritesKey) syncFavoriteButtons();
});

export function movieCard(movie, onFavoriteToggle) {
  const card = element('article', '', 'card');
  const body = element('div', '', 'card-body');
  const title = element('h2', movie.Title);
  const link = element('a', 'En savoir plus');
  link.href = 'movie.html?' + new URLSearchParams({ id: movie.imdbID });
  link.setAttribute('aria-label', 'En savoir plus sur ' + movie.Title);
  body.append(title, element('p', movie.Year));
  if (movie.Plot && movie.Plot !== 'N/A') body.append(element('p', movie.Plot));
  const actions = element('div', '', 'card-actions');
  actions.append(link, favoriteButton(movie, onFavoriteToggle));
  body.append(actions);
  card.append(poster(movie.Poster, movie.Title), body);
  return card;
}
