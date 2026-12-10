import { setupKey } from './omdb.js';
import { setupSearch } from './search-form.js';

const restartSearch = setupSearch();
setupKey(() => restartSearch(0));
restartSearch(0);
