// First-party UniGun client. The browser handles the HttpOnly session cookie.
const strings = {
  zh: ['使用 UniGun 登录', '退出本站', '导入本机收藏', '收藏已与 UniGun 账号同步。', '未能同步。请检查网络或重新登录。', '收藏保存在当前浏览器中。', '正在同步'],
  en: ['Sign in with UniGun', 'Sign out here', 'Import local favorites', 'Favorites sync with your UniGun account.', 'Sync failed. Check your connection or sign in again.', 'Favorites are stored in this browser.', 'Syncing'],
  ja: ['UniGun でログイン', 'このサイトからログアウト', '端末のお気に入りを追加', 'お気に入りは UniGun と同期されます。', '同期できません。接続を確認するか、再度ログインしてください。', 'お気に入りはこのブラウザに保存されます。', '同期中'],
  de: ['Mit UniGun anmelden', 'Hier abmelden', 'Lokale Favoriten übernehmen', 'Favoriten werden mit UniGun synchronisiert.', 'Synchronisierung fehlgeschlagen. Verbindung prüfen oder erneut anmelden.', 'Favoriten werden in diesem Browser gespeichert.', 'Synchronisierung läuft']
};

export function uniGun({ site, localKey, valid, changed, language = () => 'zh' }) {
  const local = location.origin === (site === 'events' ? 'http://localhost:18790' : 'http://localhost:18791');
  const portal = local ? 'http://localhost:18787' : 'https://unigun.hachile.org';
  const supported = local || location.origin === 'https://' + site + '.hachile.org';
  const bar = document.getElementById('unigun');
  const note = document.querySelector('[data-i18n="savedNote"]');
  const returnKey = 'unigun-return';
  const url = new URL(location.href);
  if (url.searchParams.get('unigun') === 'connected') {
    url.searchParams.delete('unigun');
    try {
      const last = JSON.parse(sessionStorage.getItem(returnKey));
      sessionStorage.removeItem(returnKey);
      if (last && Date.now() - last.at < 900000) {
        url.search = last.search;
        url.hash = last.hash;
      }
    } catch { /* Storage can be disabled. */ }
    history.replaceState(null, '', url);
  }

  function readLocal() {
    try {
      const data = JSON.parse(localStorage.getItem(localKey));
      if (Array.isArray(data)) return new Set(data.filter(valid));
    } catch { /* Private browsing. */ }
    return new Set();
  }
  let guest = readLocal();
  let user = null;
  let items = guest;
  let busy = false;
  let failed = false;
  let version = 0;

  async function api(path, data = {}) {
    const host = local ? portal : 'https://unigun-api.hachile.org';
    const response = await fetch(host + '/api/' + path, {
      method: 'POST', credentials: 'include', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('UniGun ' + response.status);
    return response.json();
  }

  function draw() {
    const [login, logout, merge, cloud, error, localText, pending] = strings[language()] || strings.zh;
    if (note) note.textContent = user ? cloud : localText;
    bar.replaceChildren();
    if (!supported) return;
    function control(label, handler) {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = busy;
      button.textContent = label;
      button.onclick = handler;
      bar.append(button);
    }
    if (!user) {
      control(login, () => {
        try {
          sessionStorage.setItem(returnKey, JSON.stringify({ search: location.search, hash: location.hash, at: Date.now() }));
        } catch { /* Returning to the home page still works. */ }
        location.assign(portal + '/?connect=' + site);
      });
    } else {
      const link = document.createElement('a');
      link.href = portal + '/#account';
      link.textContent = user.name;
      link.title = 'UniGun Portal';
      bar.append(link);
      const missing = [...guest].filter(key => !items.has(key));
      if (missing.length) control(merge, () => change('favorites', { items: missing, saved: true }));
      control(logout, () => change('disconnect', {}));
    }
    if (failed || busy) {
      const status = document.createElement('span');
      status.textContent = failed ? error : pending;
      bar.append(status);
    }
  }

  async function refresh() {
    if (busy || !supported) return;
    const ticket = ++version;
    try {
      const result = await api('session');
      if (ticket !== version) return;
      user = result.user;
      items = user ? new Set(result.items.filter(valid)) : guest;
      failed = false;
    } catch {
      if (ticket !== version) return;
      user = null;
      items = guest;
      failed = true;
    }
    draw();
    changed(items);
  }

  async function change(path, data) {
    if (busy || !user) return false;
    busy = true;
    version++;
    failed = false;
    draw();
    try {
      await api(path, { site, user: user.id, ...data });
      if (path === 'disconnect') {
        user = null;
        items = guest;
      } else {
        for (const key of data.items) data.saved ? items.add(key) : items.delete(key);
      }
      changed(items);
      return true;
    } catch {
      busy = false;
      await refresh();
      failed = true;
      return false;
    } finally {
      busy = false;
      draw();
    }
  }

  async function toggle(key) {
    if (!valid(key) || busy) return false;
    if (user) return change('favorites', { items: [key], saved: !items.has(key) });
    guest.has(key) ? guest.delete(key) : guest.add(key);
    try { localStorage.setItem(localKey, JSON.stringify([...guest])); } catch { /* Keep this tab's selections. */ }
    changed(guest);
    return true;
  }
  window.addEventListener('storage', event => {
    if (event.key !== localKey && event.key !== null) return;
    guest = readLocal();
    if (!user) changed(items = guest);
    draw();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  draw();
  changed(guest);
  refresh();
  return { toggle, draw };
}
