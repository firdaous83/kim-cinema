import { favoriteMovies, favoritesKey } from './favorites-store.js';
import { movieCard } from './ui.js';

const results = document.querySelector('#favorite-results');
const status = document.querySelector('#favorite-empty');

function renderFavorites(focusIndex) {
  const movies = favoriteMovies();
  const cards = movies.map((movie, index) => movieCard(movie, () => renderFavorites(index)));
  results.replaceChildren(...cards);
  status.textContent = cards.length
    ? (cards.length === 1 ? '1 film favori' : `${cards.length} films favoris`)
    : 'Aucun favori pour le moment. Utilise le bouton « J’aime » sur un film pour le retrouver ici.';

  if (Number.isInteger(focusIndex)) {
    const nextCard = cards[Math.min(focusIndex, cards.length - 1)];
    if (nextCard) nextCard.querySelector('.favorite-button').focus();
    else {
      status.tabIndex = -1;
      status.focus();
    }
  }
}

window.addEventListener('pageshow', () => renderFavorites());
window.addEventListener('storage', event => {
  if (!event.key || event.key === favoritesKey) renderFavorites();
});
renderFavorites();
