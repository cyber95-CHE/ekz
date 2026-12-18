const FAVORITES_KEY = 'shop:favorites';
const TOKEN_KEY = 'shop:token';

export function getFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(id) {
  const list = getFavorites();
  const next = list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
