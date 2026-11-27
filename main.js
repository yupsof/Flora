document.documentElement.classList.add('js');
const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

// Меню на телефоні
const menuBtn = $('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = $('nav').classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

// Кнопка «Вгору»
const up = $('.up');
addEventListener('scroll', () => { up.hidden = scrollY < 400; });
up.addEventListener('click', () => scrollTo({ top: 0 }));

// Лічильник відвідувань (лише в цьому браузері)
try {
  const n = Number(localStorage.getItem('flora-visits') || 0) + 1;
  localStorage.setItem('flora-visits', n);
  $('#visits').textContent = n;
} catch (e) { $('#counter').hidden = true; }

// Фільтр і пошук у каталозі
const filters = $('#filters');
if (filters) {
  const cards = [...document.querySelectorAll('.card')];
  const q = $('#q'), type = $('#type'), occasion = $('#occasion'), price = $('#price');
  q.value = params.get('q') || '';
  type.value = params.get('type') || '';

  const apply = () => {
    const text = q.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const d = card.dataset;
      const ok = (!type.value || d.type === type.value)
        && (!occasion.value || d.occasion.split(' ').includes(occasion.value))
        && (!price.value || Number(d.price) <= Number(price.value))
        && card.textContent.toLowerCase().includes(text);
      card.hidden = !ok;
      if (ok) shown++;
    });
    $('#count').textContent = shown ? `Знайдено: ${shown}` : 'Нічого не знайдено. Змініть пошук або фільтри.';
  };
  filters.addEventListener('input', apply);
  q.addEventListener('input', apply);
  filters.addEventListener('reset', () => setTimeout(() => { q.value = ''; apply(); }));
  filters.addEventListener('submit', (e) => e.preventDefault());
  $('.search').addEventListener('submit', (e) => { e.preventDefault(); apply(); });
  apply();
}

// Галерея: збільшення фото
const viewer = $('#viewer');
if (viewer) {
  document.querySelectorAll('.pic').forEach((b) => b.addEventListener('click', () => {
    const img = b.querySelector('img');
    viewer.querySelector('img').src = img.src;
    viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('p').textContent = img.alt;
    viewer.showModal();
  }));
}

// Перевірка форми замовлення
const form = $('#order');
if (form) {
  const products = { b1: 'Букет «Ніжність»', b2: 'Тюльпани «Весна»', b3: 'Червоні троянди', b4: 'Ромашкове поле', c1: 'Кошик «Персиковий сад»', c2: 'Коробка «Пудрова»', c3: 'Композиція «Лаванда»', p1: 'Орхідея фаленопсис', p2: 'Монстера', p3: 'Набір сукулентів' };
  const item = products[params.get('item')];
  if (item) form.message.value = `Хочу замовити: ${item}`;
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const min = today.toISOString().slice(0, 10);
  form.date.min = min;

  const rules = {
    name: (v) => v.trim().length >= 2 ? '' : 'Вкажіть ім’я (щонайменше 2 літери).',
    phone: (v) => /^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Введіть номер у форматі 0XX XXX XX XX.',
    date: (v) => v && v >= min ? '' : 'Оберіть сьогоднішню або пізнішу дату.',
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    for (const [id, rule] of Object.entries(rules)) {
      const field = form.elements[id];
      const message = rule(field.value);
      $(`#${id}-error`).textContent = message;
      field.setAttribute('aria-invalid', Boolean(message));
      if (message && !first) first = field;
    }
    $('#done').hidden = Boolean(first);
    if (first) first.focus();
  });
}
