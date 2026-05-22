const Footer = (() => {
  async function render(config) {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    const s = config.site;
    const cd = await App.fetchJSON('data/contacts/contacts.json');
    const c  = cd ? cd.contacts : null;
    let msgHtml = '';
    if (c && c.messengers) {
      const { telegram, whatsapp, max } = c.messengers;
      if (telegram) msgHtml += `<a href="${telegram.url}" class="footer__messenger-link" target="_blank" rel="noopener">✈️ Telegram</a>`;
      if (whatsapp) msgHtml += `<a href="${whatsapp.url}" class="footer__messenger-link" target="_blank" rel="noopener">💬 WhatsApp</a>`;
      if (max)      msgHtml += `<a href="${max.url}"      class="footer__messenger-link" target="_blank" rel="noopener">🟠 Max (Mail.ru)</a>`;
    }
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <div class="footer" role="contentinfo">
        <div class="container">
          <div class="footer__grid">
            <div class="footer__col">
              <a href="index.html" class="footer__logo">
                <img src="assets/images/logo.svg" alt="Логотип ${s.name}" class="footer__logo-img" width="40" height="40">
                <span class="footer__logo-name">${s.name}</span>
              </a>
              <p class="footer__about">Оптовый поставщик таблетированной соли для систем водоподготовки. Работаем с 2010 года.</p>
              <button class="btn btn--primary footer__pricelist-btn" id="footer-pricelist-btn">📥 Получить прайс-лист</button>
            </div>
            <div class="footer__col">
              <h3 class="footer__col-title">Навигация</h3>
              <ul class="footer__nav-list">
                <li><a href="index.html">🏠 Главная</a></li>
                <li><a href="catalog.html">📦 Каталог</a></li>
                <li><a href="certificates.html">📋 Сертификаты</a></li>
                <li><a href="contacts.html">📞 Контакты</a></li>
              </ul>
            </div>
            <div class="footer__col">
              <h3 class="footer__col-title">Контакты</h3>
              <div class="footer__contacts">
                <div class="footer__contact-item"><span class="footer__contact-item__icon">📞</span><a href="tel:${s.phoneRaw}">${s.phone}</a></div>
                <div class="footer__contact-item"><span class="footer__contact-item__icon">✉️</span><a href="mailto:${s.email}">${s.email}</a></div>
                <div class="footer__contact-item"><span class="footer__contact-item__icon">📍</span><span>${s.address}</span></div>
                <div class="footer__contact-item"><span class="footer__contact-item__icon">🕒</span><span>${s.workingHours}</span></div>
              </div>
            </div>
            <div class="footer__col">
              <h3 class="footer__col-title">Мессенджеры</h3>
              <div class="footer__messengers">${msgHtml}</div>
            </div>
          </div>
          <div class="footer__bottom">
            <p class="footer__copyright">© ${year} ${s.name}. Все права защищены.</p>
            <div class="footer__legal">
              <a href="#">Политика конфиденциальности</a>
              <a href="#">Пользовательское соглашение</a>
            </div>
          </div>
        </div>
      </div>`;
    document.getElementById('footer-pricelist-btn')?.addEventListener('click', () => PriceList.open());
  }
  return { render };
})();
