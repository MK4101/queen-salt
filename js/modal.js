const Modal = (() => {
  let active = null;
  function init() {
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) close(active); });
  }
  function open(modal) {
    if (!modal) return;
    if (active && active !== modal) close(active);
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    active = modal;
    modal.querySelector('.modal__overlay')?.addEventListener('click', () => close(modal));
    modal.querySelector('.modal__close')?.addEventListener('click',   () => close(modal));
    const cont = modal.querySelector('.modal__container');
    if (cont) { cont.setAttribute('tabindex','-1'); cont.focus(); }
    setTimeout(() => modal.classList.add('modal--open'), 10);
  }
  function close(modal) {
    if (!modal) return;
    modal.style.display = 'none'; modal.classList.remove('modal--open');
    document.body.style.overflow = '';
    if (active === modal) active = null;
  }
  function closeAll() { document.querySelectorAll('.modal').forEach(m => close(m)); }
  return { init, open, close, closeAll };
})();
