import { readList, saveList } from './local-list.js';
import { element } from './ui.js';

const historyKey = 'kim-cinema-search-history';
const maxEntries = 8;

export function setupSearchHistory(onSelect, onClear) {
  const history = document.querySelector('#search-history');
  const list = document.querySelector('#history-list');
  const clear = document.querySelector('#history-clear');
  const status = document.querySelector('#history-status');

  function entries() {
    return readList(historyKey).filter(title => typeof title === 'string' && title.trim());
  }

  function render() {
    const searches = entries();
    list.replaceChildren(...searches.map(title => {
      const item = element('li');
      const button = element('button', title, 'history-term');
      button.type = 'button';
      button.addEventListener('click', () => onSelect(title));
      item.append(button);
      return item;
    }));
    history.hidden = searches.length === 0;
  }

  clear.addEventListener('click', () => {
    onClear();
    saveList(historyKey, []);
    render();
    status.textContent = 'Historique effacé.';
    document.querySelector('#query').focus();
  });
  window.addEventListener('pageshow', render);
  window.addEventListener('storage', event => {
    if (!event.key || event.key === historyKey) render();
  });
  render();

  return function remember(rawTitle) {
    const title = rawTitle.trim().replace(/\s+/g, ' ');
    if (!title) return;
    const searches = entries();
    if (searches[0] === title) return;
    const rest = searches.filter(item => item.toLowerCase() !== title.toLowerCase());
    saveList(historyKey, [title, ...rest].slice(0, maxEntries));
    status.textContent = '';
    render();
  };
}
