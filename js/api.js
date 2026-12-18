const BASE = 'https://dummyjson.com';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(path, options) {
  const response = await fetch(BASE + path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Ошибка запроса (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const getProducts = (limit = 30) => request(`/products?limit=${limit}`);
export const searchProducts = (q, limit = 30) => request(`/products/search?q=${encodeURIComponent(q)}&limit=${limit}`);
export const getCategories = () => request('/products/categories');
export const getByCategory = (slug, limit = 30) => request(`/products/category/${encodeURIComponent(slug)}?limit=${limit}`);
export const getProduct = (id) => request(`/products/${encodeURIComponent(id)}`);
export const login = (username, password) =>
  request('/auth/login', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ username, password }) });
export const getMe = (token) => request('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
export const addProduct = (product) =>
  request('/products/add', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(product) });
