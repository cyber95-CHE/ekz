export const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const text = (value, fallback) => (value === null || value === undefined || value === '' ? fallback : String(value));

export function prepareProduct(p) {
  return {
    id: String(p.id),
    title: text(p.title, 'Без названия'),
    thumbnail: text(p.thumbnail, ''),
    price: typeof p.price === 'number' ? `$${p.price.toFixed(2)}` : 'Цена не указана',
    rating: typeof p.rating === 'number' ? p.rating.toFixed(1) : '—',
    description: text(p.description, 'Описание отсутствует'),
    brand: text(p.brand, 'Не указан'),
    category: text(p.category, 'Без категории'),
    categorySlug: text(p.category, ''),
    stock: typeof p.stock === 'number' ? p.stock : 'Нет данных'
  };
}

export const prepareCategory = (c) => (typeof c === 'string' ? { slug: c, name: c } : { slug: c.slug, name: text(c.name, c.slug) });

export const debounce = (fn, ms = 400) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

export function validateProduct({ title, price, description }) {
  const errors = {};
  const name = title.trim();
  const value = Number(price);
  if (name.length < 3 || name.length > 60) errors.title = 'Название: от 3 до 60 символов';
  if (price.trim() === '' || !Number.isFinite(value) || value <= 0) errors.price = 'Цена: число больше 0';
  if (description.trim().length < 20) errors.description = 'Описание: не короче 20 символов';
  return errors;
}
