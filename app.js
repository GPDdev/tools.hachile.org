import { uniGun } from './unigun.js?v=languages1';
const messages = JSON.parse(document.getElementById('messages').textContent);

const search = document.querySelector('.search');
const searchInput = search.elements.q;
const searchStatus = document.getElementById('search-status');
const sections = [...document.querySelectorAll('main .section')];
const onlySaved = document.getElementById('only-saved');
const cards = [...document.querySelectorAll('.link-card')];
const urls = new Set(cards.map(card => card.href));
let saved = new Set();
let favoritesOnly = false;
function filterTools() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let matches = 0;
  sections.forEach((section, index) => {
    if (index === 0) {
      section.hidden = Boolean(query) || favoritesOnly;
      return;
    }
    const cards = [...section.querySelectorAll('.link-card')];
    cards.forEach(card => {
      card.hidden = (favoritesOnly && !saved.has(card.href)) ||
        (Boolean(query) && ![card.textContent, card.href, card.dataset.keywords].join(' ').toLocaleLowerCase().includes(query));
      card.parentElement.hidden = card.hidden;
      if (!card.hidden) matches++;
    });
    section.hidden = cards.every(card => card.hidden);
  });
  searchStatus.hidden = !query && (!favoritesOnly || matches > 0);
  searchStatus.textContent = query ? messages.matches.replace('{n}', matches) : messages.empty;
}
onlySaved.onclick = () => {
  favoritesOnly = !favoritesOnly;
  onlySaved.setAttribute('aria-pressed', String(favoritesOnly));
  filterTools();
};
const stars = cards.map(card => {
  const box = document.createElement('div');
  box.className = 'tool-card';
  const star = document.createElement('button');
  star.type = 'button';
  star.className = 'save-star';
  star.onclick = async () => {
    star.disabled = true;
    try { await account.toggle(card.href); }
    finally { star.disabled = false; }
  };
  card.replaceWith(box);
  box.append(card, star);
  return { card, star };
});
const account = uniGun({
  site: 'tools', labels: messages.account,
  localKey: 'hachile-tools-favorites-v1', valid: url => urls.has(url),
  changed(items) {
    saved = items;
    onlySaved.textContent = messages.saved + ' ' + items.size;
    for (const { card, star } of stars) {
      const active = items.has(card.href);
      star.textContent = active ? '★' : '☆';
      star.setAttribute('aria-pressed', String(active));
      star.setAttribute('aria-label', (active ? messages.remove : messages.add) + ' ' + card.querySelector('strong').textContent);
    }
    filterTools();
  }
});
search.addEventListener('submit', event => { event.preventDefault(); filterTools(); });
searchInput.addEventListener('input', filterTools);

const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;
function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  themeToggle.title = dark ? messages.light : messages.dark;
  themeToggle.setAttribute('aria-label', themeToggle.title);
  document.querySelector('meta[name="theme-color"]').content = dark ? '#212121' : '#fafafa';
}
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('tools-theme', root.dataset.theme); } catch {}
  updateTheme();
});
updateTheme();

const languages = document.getElementById('languages');
const toggle = document.getElementById('category-toggle');
const categories = document.getElementById('categories');
function closeMenus(event) {
  if (!languages.contains(event.target)) languages.open = false;
  if (!toggle.contains(event.target) && !categories.contains(event.target)) toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
categories.addEventListener('click', event => {
  if (event.target.closest('a')) toggle.setAttribute('aria-expanded', 'false');
});
document.addEventListener('click', closeMenus);
document.addEventListener('focusin', closeMenus);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
  if (toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});

function updateNavigation() {
  const links = [...categories.querySelectorAll('a')];
  const current = links.find(link => link.hash === location.hash) || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  for (const link of languages.querySelectorAll('a')) {
    link.setAttribute('href', link.pathname + (current === links[0] ? '' : current.hash));
  }
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();
