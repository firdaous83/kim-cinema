const keyName = 'cine-village-omdb';

function savedKey() {
  return localStorage.getItem(keyName) ?? sessionStorage.getItem(keyName);
}

export function hasKey() {
  return Boolean(savedKey());
}

export function setupKey(onSave) {
  const settings = document.querySelector('#settings');
  settings.open = !hasKey();
  document.querySelector('#key-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector('#api-key');
    const key = input.value.trim();
    if (!key) return;
    localStorage.setItem(keyName, key);
    input.value = '';
    settings.open = false;
    onSave();
  });
}

async function request(params, signal) {
  const apikey = savedKey();
  if (!apikey) throw new Error('Renseigne ta clé OMDb en bas de page.');
  const url = new URL('https://www.omdbapi.com/');
  url.search = new URLSearchParams({ apikey, ...params });
  const response = await fetch(url, { signal });
  if (response.status === 401) throw new Error('Vérifie ta clé OMDb et son activation.');
  if (!response.ok) throw new Error('OMDb est indisponible. Réessaie dans un instant.');
  const data = await response.json();
  if (data.Response === 'False') {
    if (params.s && /movie not found/i.test(data.Error)) return { Search: [], totalResults: 0 };
    throw new Error('OMDb indique : ' + (data.Error || 'Erreur inconnue.'));
  }
  return data;
}

export function getMovie(id, plot = 'short') {
  return request({ i: id, plot });
}

export function searchMovies(title, page, signal) {
  return request({ s: title, page, type: 'movie' }, signal);
}
