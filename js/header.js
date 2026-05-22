const Header = (() => {
  const NAV = [
    { href:'index.html',        label:'Главная',     page:'home'         },
    { href:'catalog.html',      label:'Каталог',     page:'catalog'      },
    { href:'certificates.html', label:'Сертификаты', page:'certificates' },
    { href:'contacts.html',     label:'Контакты',    page:'contacts'     },
  ];
  async function render(config, currentPage) {
    const header = document.getElementById('site-header');
    if (!header) return;
    const s = config.site;
    const navHtml = NAV.map(i => `<li class="header__nav-item">
      <a href="${i.href}" ${currentPage===i.page ? 'class="active" aria-current="page"' : ''}>${i.label}</a>
      </li>`).join('');
    header.innerHTML = `
      <div class="header-topbar">
        <div class="header-topbar__inner">
          <div class="header-topbar__left">
            <span>📅 ${s.workingHours}</span>
            <a href="mailto:${s.email}">✉️ ${s.email}</a>
          </div>
          <span>🚚 Доставка по всей России</span>
        </div>
      </div>
      <div class="header" role="banner">
        <a href="index.html" class="header__logo" aria-label="${s.name}">
          <img src="assets/images/logo.svg" alt="Логотип ${s.name}" class="header__logo-img" width="48" height="48">
          <div class="header__logo-text">
            <span class="header__logo-name">${s.name}</span>
            <span class="header__logo-tagline">${s.tagline}</span>
          </div>
        </a>
        <nav class="header__nav" aria-label="Основная навигация">
          <ul class="header__nav-list">${navHtml}</ul>
        </nav>
        <div class="header__contacts">
          <a href="tel:${s.phoneRaw}" class="header__phone">${s.phone}</a>
          <div class="header__contact-links">
            <a href="mailto:${s.email}" class="header__email">${s.email}</a>
            <button class="btn btn--primary header__callback-btn" id="header-pricelist-btn">Прайс-лист</button>
          </div>
        </div>
        <button class="header__burger" id="sidebar-toggle"
                aria-label="Открыть меню" aria-expanded="false" aria-controls="site-sidebar">
          <span></span><span></span><span></span>
        </button>
      </div>`;
    document.getElementById('header-pricelist-btn')?.addEventListener('click', () => PriceList.open());
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
      Sidebar.toggle();
      const btn = document.getElementById('sidebar-toggle');
      const isOpen = btn?.getAttribute('aria-expanded') === 'true';
      btn?.setAttribute('aria-expanded', String(!isOpen));
      btn?.classList.toggle('active');
    });
  }
  return { render };
})();
