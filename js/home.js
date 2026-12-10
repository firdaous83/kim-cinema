import { getMovie, hasKey, setupKey } from './omdb.js';
import { movieCard } from './ui.js';
import { setupSearch } from './search-form.js';

const shelves = {
  all: {
    films: [
      'tt10364034',
      'tt6644200',
      'tt15340724',
      'tt1517268',
      'tt6718170',
      'tt6166392',
    ],
  },
  romance: {
    films: [
      'tt15340724',
      'tt10763618',
      'tt0293715',
      'tt0348568',
      'tt0414387',
      'tt0461770',
      'tt3846674',
      'tt0817177',
      'tt0093779',
    ],
    series: [
      'tt10850932',
      'tt14819828',
      'tt14518756',
      'tt6157148',
      'tt13274038',
      'tt10826102',
      'tt10638036',
      'tt5421602',
      'tt9145880',
    ],
  },
  comedy: {
    films: [
      'tt1517268',
      'tt6166392',
      'tt0099785',
      'tt0332379',
      'tt0477347',
      'tt4468740',
      'tt0107614',
      'tt0322330',
      'tt0247638',
    ],
    series: [
      'tt0386676',
      'tt1266020',
      'tt2467372',
      'tt14218830',
      'tt1442437',
      'tt4955642',
      'tt6226232',
      'tt1442464',
      'tt0972534',
    ],
  },
  horror: {
    films: [
      'tt6644200',
      'tt0327597',
      'tt0385880',
      'tt1623288',
      'tt1051904',
      'tt4589218',
      'tt0100944',
      'tt2119543',
      'tt0107120',
    ],
    series: [
      'tt4574334',
      'tt1131750',
      'tt13443470',
      'tt0103352',
      'tt12286434',
      'tt13444912',
      'tt7573024',
      'tt1765510',
      'tt0101088',
    ],
  },
  animation: {
    films: [
      'tt10364034',
      'tt6718170',
      'tt2380307',
      'tt2096673',
      'tt4633694',
      'tt7979580',
      'tt0097814',
      'tt0892769',
      'tt0382932',
    ],
    series: [
      'tt0417299',
      'tt2580046',
      'tt1865718',
      'tt8688814',
      'tt6385540',
      'tt3718778',
      'tt7678620',
      'tt5531466',
      'tt0168366',
    ],
  },
};

shelves.all.films = [...new Set(Object.values(shelves).flatMap(shelf => shelf.films))];

const results = document.querySelector('#results');
const seriesResults = document.querySelector('#series-results');
const filmHeading = document.querySelector('#film-shelf-title');
const seriesShelf = document.querySelector('#series-shelf');
const title = document.querySelector('#catalog-title');
const status = document.querySelector('#status');
const more = document.querySelector('#more');
const categories = document.querySelector('#categories');
const loaded = new Map();
let category = 'all';
let version = 0;

const batchSize = 3;
const visibleCounts = new Map();

function showFilms(visibleCount) {
  const { films, series = [] } = shelves[category];
  const visibleFilms = films.slice(0, visibleCount);
  const visibleSeries = series.slice(0, visibleCount);
  for (const [grid, ids] of [[results, visibleFilms], [seriesResults, visibleSeries]]) {
    grid.replaceChildren(...ids.filter(id => loaded.has(id)).map(id => movieCard(loaded.get(id))));
  }
  filmHeading.hidden = seriesShelf.hidden = category === 'all';
  return [...visibleFilms, ...visibleSeries].filter(id => !loaded.has(id));
}

async function loadShelf() {
  const requestVersion = ++version;
  const visibleCount = visibleCounts.get(category) ?? batchSize;
  const missing = showFilms(visibleCount);
  const { films, series = [] } = shelves[category];
  const canLoadMore = visibleCount < Math.max(films.length, series.length);
  more.disabled = true;
  more.textContent = category === 'all' ? 'Charger plus de films' : 'Charger plus de titres';
  if (!hasKey()) {
    more.hidden = true;
    status.textContent = 'Renseigne ta clé OMDb en bas de page pour afficher la sélection.';
    return;
  }
  status.textContent = missing.length ? 'Chargement de la sélection…' : '';

  const responses = await Promise.allSettled(missing.map(id => getMovie(id)));
  if (requestVersion !== version) return;
  responses.forEach((result, index) => {
    if (result.status === 'fulfilled') loaded.set(missing[index], result.value);
  });
  const failure = responses.find(result => result.status === 'rejected');
  showFilms(visibleCount);
  const shown = results.childElementCount + seriesResults.childElementCount;
  const total = films.length + series.length;
  status.textContent = failure ? failure.reason.message : `${shown} titres affichés sur ${total}.`;
  more.disabled = false;
  more.hidden = !failure && !canLoadMore;
  if (failure) more.textContent = 'Réessayer';
}

categories.addEventListener('click', event => {
  const button = event.target.closest('button[data-category]');
  if (!button || category === button.dataset.category) return;
  category = button.dataset.category;
  title.textContent = category === 'all' ? 'Films à découvrir' : button.textContent;
  for (const option of categories.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  loadShelf();
});

const restartSearch = setupSearch(document.querySelector('#home-catalog'));
more.addEventListener('click', () => {
  if (more.textContent !== 'Réessayer') {
    visibleCounts.set(category, (visibleCounts.get(category) ?? batchSize) + batchSize);
  }
  loadShelf();
});
setupKey(() => {
  loaded.clear();
  loadShelf();
  restartSearch(0);
});
restartSearch(0);
loadShelf();
