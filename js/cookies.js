const Cookies = (() => {
  function set(name, value, days = 30) {
    try {
      const e = new Date();
      e.setTime(e.getTime() + days * 86400000);
      document.cookie = encodeURIComponent(name) + '=' + encodeURIComponent(value)
        + ';expires=' + e.toUTCString() + ';path=/;SameSite=Lax';
    } catch {
      try { localStorage.setItem('ck_' + name, JSON.stringify({ value, exp: Date.now() + days * 86400000 })); } catch {}
    }
  }
  function get(name) {
    try {
      const k = encodeURIComponent(name) + '=';
      for (let c of document.cookie.split(';')) {
        c = c.trim();
        if (c.startsWith(k)) return decodeURIComponent(c.substring(k.length));
      }
    } catch {}
    try {
      const d = JSON.parse(localStorage.getItem('ck_' + name));
      if (d && d.exp > Date.now()) return d.value;
    } catch {}
    return null;
  }
  function remove(name) {
    try { document.cookie = encodeURIComponent(name) + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/'; } catch {}
    try { localStorage.removeItem('ck_' + name); } catch {}
  }
  function hasConsent() { return get('cookieConsent') === 'accepted'; }
  function init() {
    const banner = document.getElementById('cookie-banner');
    const btn    = document.getElementById('cookie-accept');
    if (!banner) return;
    if (hasConsent()) { banner.style.display = 'none'; return; }
    setTimeout(() => { banner.style.display = 'flex'; }, 1500);
    btn?.addEventListener('click', () => { set('cookieConsent', 'accepted', 365); banner.style.display = 'none'; });
  }
  function setSession(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} }
  function getSession(k) {
    try { const i = sessionStorage.getItem(k); return i ? JSON.parse(i) : null; } catch { return null; }
  }
  return { set, get, remove, hasConsent, init, setSession, getSession };
})();
