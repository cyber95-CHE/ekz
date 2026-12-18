import { esc } from './data.js';

export const loadingHtml = () => '<p class="state"><span class="spinner"></span> Загрузка...</p>';
export const messageHtml = (message, type = '') => `<p class="state ${type}">${esc(message)}</p>`;
export const modalMessageHtml = (message) =>
  `<div class="modal-box"><button data-close>← К списку</button>${messageHtml(message)}</div>`;

const photo = (p) => (p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.title)}" loading="lazy">` : '<div class="noimg">Нет фото</div>');

const favButton = (p, favs) => {
  const on = favs.includes(p.id);
  return `<button class="fav ${on ? 'active' : ''}" data-fav="${esc(p.id)}">${on ? '★ В избранном' : '☆ В избранное'}</button>`;
};

const cardHtml = (p, favs) => `<article class="card" data-id="${esc(p.id)}">
${photo(p)}
<h3>${esc(p.title)}</h3>
<p class="price">${esc(p.price)}</p>
<p>Рейтинг: ${esc(p.rating)}</p>
${favButton(p, favs)}
</article>`;

export const gridHtml = (items, favs) => `<div class="grid">${items.map((p) => cardHtml(p, favs)).join('')}</div>`;

export const shellHtml = (categories, state) => `<section class="controls">
<input type="search" id="search" placeholder="Поиск товаров" value="${esc(state.query)}">
<select id="category">
<option value="">Все категории</option>
${categories.map((c) => `<option value="${esc(c.slug)}" ${c.slug === state.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
</select>
<span id="count"></span>
</section>
<div id="results"></div>`;

export const detailsHtml = (p, favs) => `<div class="modal-box">
<button data-close>← К списку</button>
${photo(p)}
<h2>${esc(p.title)}</h2>
<p class="price">${esc(p.price)}</p>
<p>${esc(p.description)}</p>
<ul>
<li>Бренд: ${esc(p.brand)}</li>
<li>Категория: ${esc(p.category)}</li>
<li>Остаток: ${esc(p.stock)}</li>
</ul>
${favButton(p, favs)}
</div>`;

export const userHtml = (user) =>
  `${user.image ? `<img class="avatar" src="${esc(user.image)}" alt="">` : ''}<span>${esc(user.firstName ?? '')} ${esc(user.lastName ?? '')}</span>`;

export const loginHtml = (notice) => `<h2>Вход</h2>
${notice ? `<p class="state error">${esc(notice)}</p>` : ''}
<form class="form" id="login-form" novalidate>
<label for="username">Логин</label>
<input id="username" name="username" autocomplete="username" required>
<label for="password">Пароль</label>
<input id="password" name="password" type="password" autocomplete="current-password" required>
<p class="form-error"></p>
<button type="submit">Войти</button>
</form>`;

export const createHtml = () => `<h2>Новый товар</h2>
<form class="form" id="create-form" novalidate>
<label for="title">Название</label>
<input id="title" name="title">
<p class="field-error" data-error="title"></p>
<label for="price">Цена</label>
<input id="price" name="price" inputmode="decimal">
<p class="field-error" data-error="price"></p>
<label for="description">Описание</label>
<textarea id="description" name="description" rows="4"></textarea>
<p class="field-error" data-error="description"></p>
<p class="form-error"></p>
<button type="submit">Создать</button>
</form>`;
