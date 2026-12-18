import * as api from './api.js';
import { prepareProduct, prepareCategory, debounce, validateProduct } from './data.js';
import { loadingHtml, messageHtml, modalMessageHtml, gridHtml, shellHtml, detailsHtml, userHtml, loginHtml, createHtml } from './render.js';
import { getFavorites, toggleFavorite, getToken, setToken, clearToken } from './storage.js';

const app = document.getElementById('app');
const modal = document.getElementById('modal');
const state = { view: 'list', products: [], created: [], categories: [], query: '', category: '', user: null, notice: '', next: 'list', ticket: 0 };

const errorText = (e) => (e.status ? e.message : 'Проверьте подключение к интернету');

const matches = (p) =>
  (!state.query || p.title.toLowerCase().includes(state.query.toLowerCase())) && (!state.category || p.categorySlug === state.category);

function paintFavCount(count) {
  document.getElementById('fav-count').textContent = count;
}

function paintUser() {
  document.getElementById('user').innerHTML = state.user ? userHtml(state.user) : '';
  document.getElementById('login-btn').hidden = Boolean(state.user);
  document.getElementById('logout-btn').hidden = !state.user;
}

function closeModal() {
  modal.hidden = true;
  modal.innerHTML = '';
}

function paintList() {
  const box = document.getElementById('results');
  if (!box) return;
  document.getElementById('count').textContent = `Показано: ${state.products.length}`;
  box.innerHTML = state.products.length ? gridHtml(state.products, getFavorites()) : messageHtml('Ничего не найдено');
}

async function loadList() {
  const ticket = ++state.ticket;
  const box = document.getElementById('results');
  if (!box) return;
  box.innerHTML = loadingHtml();
  try {
    const { query, category } = state;
    let data;
    if (query && category) data = await api.searchProducts(query, 0);
    else if (query) data = await api.searchProducts(query);
    else if (category) data = await api.getByCategory(category);
    else data = await api.getProducts();
    if (ticket !== state.ticket) return;
    let items = data.products.map(prepareProduct);
    if (category) items = items.filter((p) => p.categorySlug === category);
    state.products = [...state.created.filter(matches), ...items.slice(0, 30)];
    paintList();
  } catch (e) {
    if (ticket === state.ticket && document.getElementById('results')) {
      document.getElementById('results').innerHTML = messageHtml(`Не удалось загрузить данные. ${errorText(e)}`, 'error');
    }
  }
}

async function showList() {
  state.view = 'list';
  app.innerHTML = loadingHtml();
  if (!state.categories.length) {
    try {
      state.categories = (await api.getCategories()).map(prepareCategory);
    } catch {
      state.categories = [];
    }
  }
  if (state.view !== 'list') return;
  app.innerHTML = shellHtml(state.categories, state);
  loadList();
}

async function loadOne(id) {
  const local = state.created.find((p) => p.id === id);
  if (local) return local;
  try {
    return prepareProduct(await api.getProduct(id));
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

async function showFavorites() {
  state.view = 'favorites';
  const ids = getFavorites();
  const title = '<h2>Избранное</h2>';
  if (!ids.length) {
    app.innerHTML = title + messageHtml('В избранном пусто');
    return;
  }
  app.innerHTML = loadingHtml();
  try {
    const items = (await Promise.all(ids.map(loadOne))).filter(Boolean);
    if (state.view !== 'favorites') return;
    app.innerHTML = title + (items.length ? gridHtml(items, ids) : messageHtml('В избранном пусто'));
  } catch (e) {
    app.innerHTML = title + messageHtml(`Не удалось загрузить данные. ${errorText(e)}`, 'error');
  }
}

async function openDetails(id) {
  modal.hidden = false;
  modal.innerHTML = `<div class="modal-box">${loadingHtml()}</div>`;
  try {
    const product = await loadOne(id);
    modal.innerHTML = product ? detailsHtml(product, getFavorites()) : modalMessageHtml('Товар не найден');
  } catch (e) {
    modal.innerHTML = modalMessageHtml(`Не удалось загрузить товар. ${errorText(e)}`);
  }
}

function onFavorite(id) {
  const favs = toggleFavorite(id);
  const on = favs.includes(id);
  document.querySelectorAll('[data-fav]').forEach((button) => {
    if (button.dataset.fav !== id) return;
    button.classList.toggle('active', on);
    button.textContent = on ? '★ В избранном' : '☆ В избранное';
  });
  paintFavCount(favs.length);
  if (state.view === 'favorites') showFavorites();
}

function show(view) {
  closeModal();
  if (view === 'create' && !state.user) {
    state.next = 'create';
    state.notice = 'Чтобы добавить товар, войдите в аккаунт';
    view = 'login';
  }
  state.view = view;
  if (view === 'list') return showList();
  if (view === 'favorites') return showFavorites();
  if (view === 'login') {
    app.innerHTML = loginHtml(state.notice);
    state.notice = '';
    return undefined;
  }
  app.innerHTML = createHtml();
  return undefined;
}

async function restoreUser() {
  const token = getToken();
  if (token) {
    try {
      state.user = await api.getMe(token);
    } catch (e) {
      if (e.status) clearToken();
    }
  }
  paintUser();
}

function logout() {
  clearToken();
  state.user = null;
  state.next = 'list';
  paintUser();
  show('list');
}

async function submitLogin(form) {
  const button = form.querySelector('button[type="submit"]');
  const error = form.querySelector('.form-error');
  button.disabled = true;
  error.textContent = '';
  try {
    const data = await api.login(form.elements.username.value.trim(), form.elements.password.value);
    setToken(data.accessToken);
    state.user = await api.getMe(data.accessToken);
    paintUser();
    const next = state.next;
    state.next = 'list';
    show(next);
  } catch (e) {
    error.textContent = e.status === 400 ? 'Неверный логин или пароль' : `Не удалось войти. ${errorText(e)}`;
    button.disabled = false;
  }
}

async function submitCreate(form) {
  const values = {
    title: form.elements.title.value,
    price: form.elements.price.value,
    description: form.elements.description.value
  };
  const errors = validateProduct(values);
  form.querySelectorAll('[data-error]').forEach((el) => {
    el.textContent = errors[el.dataset.error] || '';
  });
  if (Object.keys(errors).length) return;
  const button = form.querySelector('button[type="submit"]');
  const error = form.querySelector('.form-error');
  button.disabled = true;
  button.textContent = 'Отправка...';
  error.textContent = '';
  try {
    const result = await api.addProduct({
      title: values.title.trim(),
      price: Number(values.price),
      description: values.description.trim()
    });
    state.created.unshift(prepareProduct({ ...result, id: `local-${Date.now()}` }));
    state.query = '';
    state.category = '';
    await showList();
  } catch (e) {
    error.textContent = `Не удалось сохранить. ${errorText(e)}`;
    button.disabled = false;
    button.textContent = 'Создать';
  }
}

document.addEventListener('click', (event) => {
  const target = event.target;
  const nav = target.closest('[data-nav]');
  if (nav) return show(nav.dataset.nav);
  const fav = target.closest('[data-fav]');
  if (fav) return onFavorite(fav.dataset.fav);
  if (target.closest('[data-close]') || target === modal) return closeModal();
  if (target.closest('#logout-btn')) return logout();
  const card = target.closest('.card');
  if (card) openDetails(card.dataset.id);
  return undefined;
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id === 'login-form') submitLogin(event.target);
  if (event.target.id === 'create-form') submitCreate(event.target);
});

const onSearch = debounce((value) => {
  state.query = value.trim();
  loadList();
}, 400);

document.addEventListener('input', (event) => {
  if (event.target.id === 'search') onSearch(event.target.value);
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'category') {
    state.category = event.target.value;
    loadList();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

paintFavCount(getFavorites().length);
show('list');
restoreUser();
