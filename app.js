const WA = 'https://wa.me/77774055805?text=';

// меню на телефоне
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

// кнопка внизу прячется, пока на экране есть такая же кнопка или подвал
const sticky = document.querySelector('.sticky');
if (sticky) {
  const seen = new Set();
  const io = new IntersectionObserver((list) => {
    list.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    sticky.classList.toggle('away', seen.size > 0);
  });
  document.querySelectorAll('.hero .actions, .band, footer').forEach((el) => io.observe(el));
}

// выбор направления на главной
const finder = document.querySelector('[data-finder]');
if (finder) {
  const tabs = [...finder.querySelectorAll('[role=tab]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
}

// расчёт пакета
const calc = document.querySelector('[data-calc]');
if (calc) {
  const data = {
    solo8: ['45 000 ₸', 'около 5 625 ₸ за занятие', 'индивидуально, 8 занятий'],
    solo12: ['65 000 ₸', 'около 5 420 ₸ за занятие', 'индивидуально, 12 занятий'],
    pair: ['35 000 ₸', 'с человека, около 4 375 ₸ за занятие', 'в паре, 8 занятий'],
  };
  const update = () => {
    const [sum, per, name] = data[new FormData(calc).get('f')];
    calc.querySelector('[data-sum]').textContent = sum;
    calc.querySelector('[data-per]').textContent = per;
    calc.querySelector('[data-send]').href = WA + encodeURIComponent(`Здравствуйте! Интересует формат: ${name}, ${sum}.`);
  };
  calc.addEventListener('change', update);
  update();
}

// запись на пробный урок
const signup = document.querySelector('[data-signup]');
if (signup) {
  signup.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(signup);
    const lines = ['Здравствуйте! Хочу записаться на бесплатный пробный урок китайского.'];
    if (f.get('name').trim()) lines.push(`Меня зовут ${f.get('name').trim()}.`);
    lines.push(`Учиться будет: ${f.get('who').toLowerCase()}.`);
    lines.push(`Направление: ${f.get('course')}.`);
    if (f.get('time').trim()) lines.push(`Удобное время: ${f.get('time').trim()}.`);
    location.href = WA + encodeURIComponent(lines.join('\n'));
  });
}

// страница курсов: одна кнопка, надпись меняется вместе с выбранным курсом
const pick = document.querySelector('[data-pick]');
if (pick) {
  const rows = [...pick.querySelectorAll('.course')];
  const dots = [...pick.querySelectorAll('.dots i')];
  const name = pick.querySelector('[data-pick-name]');
  const btn = pick.querySelector('[data-pick-btn]');
  let current = rows[0];
  const choose = (row) => {
    if (row === current) return;
    current = row;
    rows.forEach((r, i) => {
      const on = r === row;
      r.classList.toggle('on', on);
      r.querySelector('button').setAttribute('aria-pressed', on);
      dots[i].classList.toggle('on', on);
    });
    name.textContent = row.dataset.name;
    btn.textContent = row.dataset.btn;
    btn.href = row.dataset.href;
    [name, btn].forEach((el) => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
  };
  rows.forEach((r) => r.addEventListener('click', () => choose(r)));
  addEventListener('scroll', () => {
    const line = innerHeight * 0.55;
    const passed = rows.filter((r) => r.getBoundingClientRect().top < line);
    choose(passed[passed.length - 1] || rows[0]);
  }, { passive: true });
  const fromLink = rows.find((r) => '#' + r.id === location.hash);
  if (fromLink) setTimeout(() => choose(fromLink), 600);
}
