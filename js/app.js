const App = (() => {
  let config = null;

  async function fetchJSON(url) {
    const clean = url.replace(/^\.\//, '');
    const loc   = window.location;
    const dir   = loc.origin + loc.pathname.substring(0, loc.pathname.lastIndexOf('/') + 1);
    const tries = [clean, './' + clean, dir + clean];
    let lastErr = null;
    for (const u of tries) {
      try {
        console.log('📡', u);
        const r = await fetch(u, { method: 'GET', headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const t = await r.text();
        if (!t.trim()) throw new Error('empty');
        const d = JSON.parse(t);
        console.log('✅', u);
        return d;
      } catch (e) { console.warn('❌', u, e.message); lastErr = e; }
    }
    console.error('💥 failed:', url, lastErr);
    if (url.includes('data/') && !document.getElementById('_ferr')) {
      const isFile = loc.protocol === 'file:';
      const div = document.createElement('div');
      div.id = '_ferr';
      div.style.cssText = 'position:fixed;top:84px;left:50%;transform:translateX(-50%);'
        + 'background:#dc3545;color:#fff;padding:12px 20px;border-radius:8px;z-index:9999;'
        + 'max-width:92vw;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.3);font-size:14px;';
      div.innerHTML = isFile
        ? '<strong>⚠️ Откройте сайт через локальный сервер!</strong><br>'
          + '<small><code style="background:rgba(255,255,255,.2);padding:2px 6px;border-radius:3px;">python -m http.server 8000</code>'
          + ' → <a href="http://localhost:8000/catalog.html" style="color:#fff;text-decoration:underline;">localhost:8000</a></small>'
          + '<button onclick="this.parentNode.remove()" style="background:none;border:none;color:#fff;cursor:pointer;float:right;font-size:18px;margin-left:8px;">✕</button>'
        : '<strong>❌ Ошибка загрузки:</strong> ' + url
          + '<button onclick="this.parentNode.remove()" style="background:none;border:none;color:#fff;cursor:pointer;float:right;font-size:18px;margin-left:8px;">✕</button>';
      document.body.appendChild(div);
    }
    return null;
  }

  async function init(page) {
    console.log('🚀 App.init("' + page + '")');
    config = await fetchJSON('data/config.json');
    if (!config) config = {
      site: { name:'Королевская соль', tagline:'Оптовая продажа таблетированной соли',
        url: window.location.origin, email:'info@saltopt.ru', managerEmail:'manager@saltopt.ru',
        phone:'+7 (800) 123-45-67', phoneRaw:'+78001234567',
        address:'Подольск, Московская обл., 142153', workingHours:'Пн-Пт: 9:00-18:00',
        pricelistFile:'assets/files/pricelist.pdf' },
      manufacturer:{ name:'Завод-изготовитель', url:'#', description:'' },
      marketplace:{ ozon:'#', wildberries:'#' },
      map:{ lat:55.336677, lng:37.597621, zoom:16, yandexLink:'#' }
    };
    window.SiteConfig = config;
    if (typeof Cookies    !== 'undefined') Cookies.init();
    await Promise.all([
      typeof Header  !== 'undefined' ? Header.render(config, page)  : null,
      typeof Footer  !== 'undefined' ? Footer.render(config)        : null,
      typeof Sidebar !== 'undefined' ? Sidebar.render(config, page) : null,
    ]);
    if (typeof Modal     !== 'undefined') Modal.init();
    if (typeof PriceList !== 'undefined') PriceList.init(config);
    switch (page) {
      case 'home':         await initHome();     break;
      case 'catalog':      await initCatalog();  break;
      case 'certificates': await initCerts();    break;
      case 'contacts':     await initContacts(); break;
    }
  }

  async function initHome() {
    const mfCard = document.getElementById('manufacturer-card');
    if (mfCard && config.manufacturer) {
      mfCard.addEventListener('click', () => window.open(config.manufacturer.url, '_blank', 'noopener'));
      const h4 = mfCard.querySelector('h4'); const p = mfCard.querySelector('p');
      if (h4) h4.textContent = config.manufacturer.name;
      if (p)  p.textContent  = config.manufacturer.description;
    }
    const mpBtns = document.getElementById('marketplace-btns');
    if (mpBtns && config.marketplace) {
      let h = '';
      if (config.marketplace.ozon)
        h += `<a href="${config.marketplace.ozon}" target="_blank" rel="noopener" class="btn btn--outline">🛒 Ozon</a>`;
      if (config.marketplace.wildberries)
        h += `<a href="${config.marketplace.wildberries}" target="_blank" rel="noopener" class="btn btn--outline">🛍️ Wildberries</a>`;
      mpBtns.innerHTML = h;
    }
    ['hero-pricelist-btn','cta-pricelist-btn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => PriceList.open());
    });
    const pd = await fetchJSON('data/products/products.json');
    if (pd && Array.isArray(pd.products)) {
      const grid = document.getElementById('products-preview-grid');
      if (grid) {
        grid.innerHTML = '';
        pd.products.slice(0, 4).forEach(p => {
          if (typeof Catalog !== 'undefined') grid.appendChild(Catalog.createProductCard(p, true));
        });
      }
    }
  }

  async function initCatalog() {
    if (typeof Catalog !== 'undefined') await Catalog.init();
  }

  async function initCerts() {
    const data = await fetchJSON('data/certificates/certificates.json');
    if (!data || !Array.isArray(data.certificates)) return;
    const grid = document.getElementById('certificates-grid');
    if (!grid) return;
    data.certificates.forEach(cert => grid.appendChild(buildCertCard(cert)));
  }

  function buildCertCard(cert) {
    const card = document.createElement('div');
    card.className = 'cert-card';
    const isImg = cert.type === 'image';
    card.innerHTML = `
      <div class="cert-card__preview">
        ${isImg
          ? `<img src="${cert.file}" alt="${esc(cert.title)}" loading="lazy" width="300" height="400">
             <div class="cert-card__overlay">🔍 Просмотреть</div>`
          : `<div class="cert-card__pdf-preview"><span class="pdf-icon">📄</span><span>PDF</span></div>`}
      </div>
      <div class="cert-card__body">
        <h3 class="cert-card__title">${esc(cert.title)}</h3>
        <p class="cert-card__desc">${esc(cert.description)}</p>
        <span class="cert-card__date">📅 ${esc(cert.date)}</span>
        <div class="cert-card__actions">
          <button class="btn btn--primary btn--sm cert-view-btn">🔍 Просмотреть</button>
          <a href="${cert.file}" download class="btn btn--outline btn--sm">⬇️ Скачать</a>
        </div>
      </div>`;
    const openFn = () => {
      const modal = document.getElementById('cert-modal');
      const content = document.getElementById('cert-modal-content');
      if (!modal || !content) return;
      const isImg = cert.type === 'image';
      content.innerHTML = `
        <h2 class="cert-modal__title">${esc(cert.title)}</h2>
        <p style="color:var(--color-gray-600);margin-bottom:var(--spacing-md);">${esc(cert.description)}</p>
        ${isImg
          ? `<img src="${cert.file}" alt="${esc(cert.title)}" class="cert-modal__image">`
          : `<iframe src="${cert.file}" class="cert-modal__pdf" title="${esc(cert.title)}"></iframe>`}
        <div class="cert-modal__actions">
          <a href="${cert.file}" download class="btn btn--primary">⬇️ Скачать</a>
          ${isImg ? `<a href="${cert.file}" target="_blank" class="btn btn--outline">↗️ Открыть</a>` : ''}
        </div>`;
      if (typeof Modal !== 'undefined') Modal.open(modal);
    };
    card.querySelector('.cert-view-btn').addEventListener('click', openFn);
    card.querySelector('.cert-card__preview').addEventListener('click', openFn);
    return card;
  }

  async function initContacts() {
    const data = await fetchJSON('data/contacts/contacts.json');
    if (!data || !data.contacts) return;
    const c = data.contacts;
    const s = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    s('contact-phone-main',   `<span class="contact-item__icon">📞</span><a href="tel:${c.phoneRaw}">${esc(c.phone)}</a>`);
    s('contact-phone-mobile', `<span class="contact-item__icon">📱</span><a href="tel:${c.phoneMobileRaw}">${esc(c.phoneMobile)}</a>`);
    s('contact-email',        `<span class="contact-item__icon">✉️</span><a href="mailto:${c.email}">${esc(c.email)}</a>`);
    s('contact-address',      `<span class="contact-item__icon">📍</span><span>${esc(c.actualAddress)}</span>`);
    s('contact-hours',        `<span class="contact-item__icon">🕒</span><span>${esc(c.workingHours)}</span>`);
    s('contact-requisites',   `<p><strong>Компания:</strong> ${esc(c.company)}</p>
                                <p><strong>ИНН:</strong> ${esc(c.inn)}</p>
                                <p><strong>ОГРН:</strong> ${esc(c.ogrn)}</p>
                                <p><strong>Адрес:</strong> ${esc(c.legalAddress)}</p>`);
    const mgGrid = document.getElementById('messengers-grid');
    if (mgGrid && c.messengers) {
      const { telegram, whatsapp, max } = c.messengers;
      let html = '';
      if (telegram) html += `<a href="${telegram.url}" class="messenger-btn messenger-btn--telegram" target="_blank" rel="noopener">
        <span class="messenger-btn__icon">✈️</span>
        <span class="messenger-btn__info"><span class="messenger-btn__name">Telegram</span>
        <span class="messenger-btn__hint">@${esc(telegram.username)}</span></span></a>`;
      if (whatsapp) html += `<a href="${whatsapp.url}" class="messenger-btn messenger-btn--whatsapp" target="_blank" rel="noopener">
        <span class="messenger-btn__icon">💬</span>
        <span class="messenger-btn__info"><span class="messenger-btn__name">WhatsApp</span>
        <span class="messenger-btn__hint">Написать сообщение</span></span></a>`;
      if (max)      html += `<a href="${max.url}" class="messenger-btn messenger-btn--max" target="_blank" rel="noopener">
        <span class="messenger-btn__icon">🟠</span>
        <span class="messenger-btn__info"><span class="messenger-btn__name">Max</span>
        <span class="messenger-btn__hint">Написать сообщение</span></span></a>`;
      mgGrid.innerHTML = html;
    }
    if (typeof Map !== 'undefined') Map.init(c.map);
    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const name    = document.getElementById('cf-name')?.value.trim()    || '';
        const phone   = document.getElementById('cf-phone')?.value.trim()   || '';
        const email   = document.getElementById('cf-email')?.value.trim()   || '';
        const message = document.getElementById('cf-message')?.value.trim() || '';
        const errEl   = document.getElementById('cf-phone-error');
        if (!phone) { if (errEl) errEl.textContent = 'Введите номер телефона'; return; }
        if (errEl) errEl.textContent = '';
        const subj = encodeURIComponent('Обращение с сайта от ' + (name || phone));
        const body = encodeURIComponent(`Имя: ${name}\nТел: ${phone}\nEmail: ${email}\nСообщение: ${message}`);
        window.location.href = `mailto:${c.managerEmail}?subject=${subj}&body=${body}`;
        form.style.display = 'none';
        const succ = document.getElementById('contact-form-success');
        if (succ) succ.style.display = 'block';
        try { sessionStorage.setItem('contactFormSent', JSON.stringify({ name, phone, time: Date.now() })); } catch {}
      });
    }
  }

  function esc(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  }

  return { init, fetchJSON };
})();
