export function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}
