const Map = (() => {
  function init(mapConfig) {
    const container = document.getElementById('contacts-map');
    const dirLink   = document.getElementById('map-directions-link');
    if (!container || !mapConfig) return;
    const { lat, lng, zoom = 16, yandexLink } = mapConfig;
    container.innerHTML = `<iframe
      src="https://yandex.ru/map-widget/v1/?ll=${lng},${lat}&z=${zoom}&pt=${lng},${lat},pm2rdm&lang=ru_RU"
      width="100%" height="100%" frameborder="0" allowfullscreen loading="lazy"
      title="Карта расположения офиса СольОпт" style="border:0;"></iframe>`;
    if (dirLink && yandexLink) dirLink.href = yandexLink;
  }
  return { init };
})();
