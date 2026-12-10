import { hasKey, searchMovies } from './omdb.js';
import { movieCard } from './ui.js';
import { setupSearchHistory } from './search-history.js';

export function setupSearch(homeCatalog) {
  const form = document.querySelector('#search-form');
  const input = document.querySelector('#query');
  const catalog = document.querySelector('#search-catalog');
  const results = document.querySelector('#search-results');
  const status = document.querySelector('#search-status');
  const more = document.querySelector('#search-more');
  let timer;
  let historyTimer;
  let historyVersion = 0;
  let controller;
  let page = 0;
  let received = 0;
  const displayedIds = new Set();

  async function loadPage(title, nextPage, submitted = false) {
    const current = new AbortController();
    const version = historyVersion;
    controller = current;
    more.disabled = true;
    status.textContent = 'Recherche en cours…';
    try {
      const data = await searchMovies(title, nextPage, current.signal);
      if (current.signal.aborted) return;
      received += data.Search.length;
      for (const movie of data.Search) {
        if (displayedIds.has(movie.imdbID)) continue;
        displayedIds.add(movie.imdbID);
        results.append(movieCard(movie));
      }
      page = nextPage;
      if (page === 1 && historyVersion === version) {
        if (submitted) remember(title);
        else historyTimer = setTimeout(() => remember(title), 1000);
      }
      const displayed = results.childElementCount;
      const total = Number(data.totalResults);
      status.textContent = displayed ? `${displayed} titre(s) affiché(s) sur ${total}.` : 'Aucun titre trouvé.';
      more.textContent = 'Charger plus de résultats';
      more.hidden = !data.Search.length || received >= total || page >= 100;
    } catch (error) {
      if (current.signal.aborted) return;
      status.textContent = error.message;
      more.textContent = 'Réessayer';
      more.hidden = false;
    } finally {
      if (!current.signal.aborted) more.disabled = false;
    }
  }

  function restart(delay = 350, submitted = false) {
    clearTimeout(timer);
    clearTimeout(historyTimer);
    controller?.abort();
    results.replaceChildren();
    more.hidden = true;
    page = 0;
    received = 0;
    displayedIds.clear();
    status.textContent = '';
    const title = input.value.trim();

    if (homeCatalog) {
      homeCatalog.hidden = Boolean(title);
      catalog.hidden = !title;
    }
    if (!title) return;

    if (!hasKey()) {
      status.textContent = 'Renseigne ta clé OMDb en bas de page pour lancer une recherche.';
      return;
    }
    status.textContent = 'Recherche en cours…';
    timer = setTimeout(() => loadPage(title, 1, submitted), delay);
  }

  const remember = setupSearchHistory(title => {
    input.value = title;
    input.focus();
    restart(0, true);
  }, () => {
    clearTimeout(historyTimer);
    historyVersion += 1;
  });
  input.addEventListener('input', () => restart());
  form.addEventListener('submit', event => {
    event.preventDefault();
    restart(0, true);
  });
  results.addEventListener('click', event => {
    if (event.target.closest('.card-actions')) remember(input.value);
  });
  more.addEventListener('click', () => loadPage(input.value.trim(), page + 1));

  return restart;
}
