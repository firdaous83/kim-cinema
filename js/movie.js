import { getMovie, setupKey } from './omdb.js';
import { element, favoriteButton, poster } from './ui.js';

const id = new URLSearchParams(location.search).get('id');
const status = document.querySelector('#status');
const title = document.querySelector('#movie-title');
const details = document.querySelector('#details');
let version = 0;

function dvdDate(value) {
  const parts = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(value ?? '');
  if (!parts) return '';
  const [, day, month, year] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthNumber = months.indexOf(month) + 1;
  if (!monthNumber || Number(day) < 1 || Number(day) > 31) return '';
  return [day.padStart(2, '0'), String(monthNumber).padStart(2, '0'), year].join('/');
}

function showMovie(movie) {
  title.textContent = movie.Title;
  document.title = movie.Title + ' · KIM cinema';
  const layout = element('div', '', 'detail');
  const content = element('div');
  const fields = element('dl');
  const ratings = movie.Ratings?.map(note => note.Source + ' ' + note.Value).join(' · ');
  for (const [label, value] of [
    ['Genre', movie.Genre], ['Acteurs', movie.Actors],
    ['Notes', ratings], ['Sortie DVD', dvdDate(movie.DVD)],
  ]) {
    fields.append(element('dt', label), element('dd', value && value !== 'N/A' ? value : 'Non renseigné'));
  }
  const plot = movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Résumé indisponible.';
  content.append(element('h2', 'Résumé'), element('p', plot), fields, favoriteButton(movie));
  layout.append(poster(movie.Poster, movie.Title), content);
  details.replaceChildren(layout);
}

async function loadMovie() {
  const requestVersion = ++version;
  if (!/^tt\d{7,}$/.test(id ?? '')) {
    status.textContent = 'Choisis un film depuis l’accueil ou la recherche.';
    return;
  }
  status.textContent = 'Chargement de la fiche…';
  try {
    const movie = await getMovie(id, 'full');
    if (requestVersion !== version) return;
    showMovie(movie);
    status.textContent = '';
  } catch (error) {
    if (requestVersion === version) status.textContent = error.message;
  }
}

setupKey(loadMovie);
loadMovie();
