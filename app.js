const WA = 'https://wa.me/77774055805?text=';

// меню на телефоне: закрывается по кнопке, по пункту, тапом мимо и клавишей Esc
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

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

// страница преподавателей: одна кнопка на всех
const choose = document.querySelector('[data-choose]');
if (choose) {
  const chips = [...choose.querySelectorAll('[data-who]')];
  const link = choose.querySelector('[data-choose-btn]');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.setAttribute('aria-pressed', c === chip));
    const who = chip.dataset.who;
    link.href = WA + encodeURIComponent('Здравствуйте! Хочу записаться на бесплатный пробный урок китайского.' + (who ? ' Преподаватель: ' + who + '.' : ''));
  }));
}

// тоны: гудок, высота которого идёт как голос
const tones = document.querySelector('[data-tones]');
if (tones) {
  const contours = [[330, 330], [220, 330], [220, 165, 280], [350, 160]];
  let audio;
  tones.querySelectorAll('[data-tone]').forEach((btn) => btn.addEventListener('click', () => {
    btn.classList.remove('play'); void btn.offsetWidth; btn.classList.add('play');
    // на айфоне иначе молчит при включённом беззвучном режиме
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = audio || new Ctx();
    audio.resume();
    const curve = contours[btn.dataset.tone];
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(curve[0], t);
    curve.slice(1).forEach((f, i) => osc.frequency.linearRampToValueAtTime(f, t + 0.8 * (i + 1) / (curve.length - 1)));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
    gain.gain.setValueAtTime(0.25, t + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.9);
  }));
}
