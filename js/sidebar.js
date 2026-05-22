const Sidebar = (() => {
  let isOpen = false;
  const NAV = [
    { href:'index.html',        label:'Главная',     page:'home',         icon:'🏠' },
    { href:'catalog.html',      label:'Каталог',     page:'catalog',      icon:'📦' },
    { href:'certificates.html', label:'Сертификаты', page:'certificates', icon:'📋' },
    { href:'contacts.html',     label:'Контакты',    page:'contacts',     icon:'📞' },
  ];
  async function render(config, currentPage) {
    const sidebar = document.getElementById('site-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!sidebar) return;
    const s = config.site;
    const navHtml = NAV.map(i => `<li class="sidebar__nav-item">
      <a href="${i.href}" ${currentPage===i.page ? 'class="active"' : ''}>
        <span class="nav-icon">${i.icon}</span>${i.label}
      </a></li>`).join('');
    sidebar.innerHTML = `
      <div class="sidebar__header">
        <span class="sidebar__title">Меню</span>
        <button class="sidebar__close" id="sidebar-close" aria-label="Закрыть">✕</button>
      </div>
      <nav class="sidebar__nav"><ul class="sidebar__nav-list">${navHtml}</ul></nav>
      <div class="sidebar__contacts">
        <p class="sidebar__contacts-title">Контакты</p>
        <a href="tel:${s.phoneRaw}" class="sidebar__contact-link">📞 ${s.phone}</a>
        <a href="mailto:${s.email}" class="sidebar__contact-link">✉️ ${s.email}</a>
      </div>
      <div class="sidebar__pricelist-btn">
        <button class="btn btn--primary btn--full" id="sidebar-pricelist-btn">📥 Прайс-лист</button>
      </div>`;
    document.getElementById('sidebar-close')?.addEventListener('click', close);
    overlay?.addEventListener('click', close);
    document.getElementById('sidebar-pricelist-btn')?.addEventListener('click', () => { close(); PriceList.open(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) close(); });
    sidebar.querySelectorAll('a').forEach(l => l.addEventListener('click', close));
  }
  function open() {
    const sidebar = document.getElementById('site-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const burger  = document.getElementById('sidebar-toggle');
    sidebar?.classList.add('open'); overlay?.classList.add('visible');
    if (burger) { burger.classList.add('active'); burger.setAttribute('aria-expanded','true'); }
    document.body.style.overflow = 'hidden'; isOpen = true;
    sidebar?.querySelector('a,button')?.focus();
  }
  function close() {
    const sidebar = document.getElementById('site-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const burger  = document.getElementById('sidebar-toggle');
    sidebar?.classList.remove('open'); overlay?.classList.remove('visible');
    if (burger) { burger.classList.remove('active'); burger.setAttribute('aria-expanded','false'); }
    document.body.style.overflow = ''; isOpen = false;
  }
  function toggle() { isOpen ? close() : open(); }
  return { render, open, close, toggle };
})();
