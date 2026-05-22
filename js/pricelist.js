const PriceList = (() => {
  let cfg = null, submitted = false;
  function init(config) {
    cfg = config;
    try {
      const d = JSON.parse(sessionStorage.getItem('pricelistRequested') || 'null');
      if (d && Date.now() - d.timestamp < 86400000) submitted = true;
    } catch {}
    bindForm();
  }
  function bindForm() {
    const form = document.getElementById('pricelist-form');
    const phoneInp = document.getElementById('pricelist-phone');
    if (!form) return;
    if (phoneInp) { phoneInp.removeEventListener('input', maskPhone); phoneInp.addEventListener('input', maskPhone); }
    form.removeEventListener('submit', handleSubmit);
    form.addEventListener('submit', handleSubmit);
  }
  function maskPhone(e) {
    let v = e.target.value.replace(/\D/g,'');
    if (v.startsWith('8')) v = '7' + v.slice(1);
    if (v.length && !v.startsWith('7')) v = '7' + v;
    let f = '';
    if (v.length > 0) f  = '+' + v[0];
    if (v.length > 1) f += ' (' + v.slice(1,4);
    if (v.length > 4) f += ') ' + v.slice(4,7);
    if (v.length > 7) f += '-' + v.slice(7,9);
    if (v.length > 9) f += '-' + v.slice(9,11);
    e.target.value = f;
  }
  function validate() {
    const phone = document.getElementById('pricelist-phone')?.value.trim() || '';
    const email = document.getElementById('pricelist-email')?.value.trim() || '';
    const pErr  = document.getElementById('phone-error');
    const eErr  = document.getElementById('email-error');
    const pInp  = document.getElementById('pricelist-phone');
    const eInp  = document.getElementById('pricelist-email');
    let ok = true;
    if (phone.replace(/\D/g,'').length < 11) {
      if (pErr) pErr.textContent = 'Введите корректный номер (11 цифр)';
      pInp?.classList.add('error'); ok = false;
    } else { if (pErr) pErr.textContent = ''; pInp?.classList.remove('error'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (eErr) eErr.textContent = 'Введите корректный email';
      eInp?.classList.add('error'); ok = false;
    } else { if (eErr) eErr.textContent = ''; eInp?.classList.remove('error'); }
    return ok;
  }
  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const phone   = document.getElementById('pricelist-phone')?.value.trim()   || '';
    const email   = document.getElementById('pricelist-email')?.value.trim()   || '';
    const name    = document.getElementById('pricelist-name')?.value.trim()    || '';
    const company = document.getElementById('pricelist-company')?.value.trim() || '';
    const to   = cfg?.site?.managerEmail || 'manager@saltopt.ru';
    const subj = encodeURIComponent('Запрос прайс-листа с сайта СольОпт');
    const body = encodeURIComponent(
      '=== ЗАПРОС ПРАЙС-ЛИСТА ===\nДата: ' + new Date().toLocaleString('ru-RU')
      + '\nИмя: '+(name||'—')+'\nТелефон: '+phone+'\nEmail: '+email+'\nКомпания: '+(company||'—')
      + '\n=========================');
    try { Cookies.set('pricelistPhone', phone, 7); Cookies.set('pricelistEmail', email, 7); } catch {}
    try { sessionStorage.setItem('pricelistRequested', JSON.stringify({ phone,email,name,company,timestamp:Date.now() })); } catch {}
    window.location.href = `mailto:${to}?subject=${subj}&body=${body}`;
    setTimeout(showSuccess, 1500);
  }
  function showSuccess() {
    const form = document.getElementById('pricelist-form');
    const succ = document.getElementById('pricelist-success');
    const btn  = document.getElementById('pricelist-download-btn');
    if (form) form.style.display = 'none';
    if (succ) succ.style.display = 'block';
    if (btn && cfg?.site?.pricelistFile) btn.href = cfg.site.pricelistFile;
    submitted = true;
  }
  function open() {
    const modal = document.getElementById('pricelist-modal');
    if (!modal) return;
    const form = document.getElementById('pricelist-form');
    const succ = document.getElementById('pricelist-success');
    const btn  = document.getElementById('pricelist-download-btn');
    if (submitted) {
      if (form) form.style.display = 'none';
      if (succ) succ.style.display = 'block';
      if (btn && cfg?.site?.pricelistFile) btn.href = cfg.site.pricelistFile;
    } else {
      if (form) form.style.display = 'block';
      if (succ) succ.style.display = 'none';
      const sp = typeof Cookies !== 'undefined' ? Cookies.get('pricelistPhone') : null;
      const se = typeof Cookies !== 'undefined' ? Cookies.get('pricelistEmail') : null;
      const pi = document.getElementById('pricelist-phone');
      const ei = document.getElementById('pricelist-email');
      if (sp && pi) pi.value = sp;
      if (se && ei) ei.value = se;
      bindForm();
    }
    if (typeof Modal !== 'undefined') Modal.open(modal);
  }
  return { init, open };
})();
