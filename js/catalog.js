const Catalog = (() => {
  let allProducts = [], allCategories = [];
  let filters = { categories:[], inStock:false, priceMin:null, priceMax:null, sort:'default' };

  async function init() {
    console.log('🗂️ Catalog.init()');
    showLoading();
    const [pd, cd] = await Promise.all([
      App.fetchJSON('data/products/products.json'),
      App.fetchJSON('data/products/categories.json'),
    ]);
    if (!pd || !Array.isArray(pd.products)) {
      showError('Не удалось загрузить товары (data/products/products.json)'); return;
    }
    if (!cd || !Array.isArray(cd.categories)) {
      showError('Не удалось загрузить категории (data/products/categories.json)'); return;
    }
    allProducts = pd.products; allCategories = cd.categories;
    console.log(`✅ ${allProducts.length} товаров, ${allCategories.length} категорий`);
    renderCategoryFilters();
    bindFilterEvents();
    bindSortEvents();
    const params = new URLSearchParams(window.location.search);
    if (params.toString() && !params.has('product')) applyURLFilters();
    else renderProducts(allProducts);
    const slug = params.get('product');
    if (slug) setTimeout(() => {
      const p = allProducts.find(x => x.slug === slug);
      if (p) openProductModal(p);
    }, 300);
  }

  function showLoading() {
    const grid  = document.getElementById('products-grid');
    const count = document.getElementById('catalog-count');
    if (count) count.textContent = 'Загрузка товаров...';
    if (grid)  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--color-gray-500);">
      <div style="font-size:2.5rem;margin-bottom:1rem;">⏳</div><p>Загрузка товаров...</p></div>`;
  }

  function showError(msg) {
    const grid  = document.getElementById('products-grid');
    const count = document.getElementById('catalog-count');
    if (count) count.textContent = 'Ошибка загрузки';
    if (grid)  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;">
      <div style="font-size:2.5rem;margin-bottom:1rem;">❌</div>
      <h3 style="color:var(--color-danger);margin-bottom:.5rem;">Ошибка загрузки данных</h3>
      <p style="color:var(--color-gray-600);margin-bottom:1rem;">${esc(msg)}</p>
      <details style="text-align:left;max-width:480px;margin:0 auto 1.5rem;background:#f8f9fa;padding:1rem;border-radius:8px;">
        <summary style="cursor:pointer;font-weight:600;">🔧 Как исправить?</summary>
        <div style="margin-top:.75rem;font-size:.875rem;line-height:1.7;">
          <p><strong>Открыто через file:// ?</strong></p>
          <code style="display:block;background:#e9ecef;padding:.5rem;border-radius:4px;margin:.25rem 0;">python -m http.server 8000</code>
          <p>Откройте: <a href="http://localhost:8000/catalog.html">localhost:8000/catalog.html</a></p>
          <hr style="margin:.75rem 0;border:none;border-top:1px solid #dee2e6;">
          <p><strong>GitHub Pages:</strong> убедитесь что <code>data/products/products.json</code> загружен в репозиторий.</p>
        </div>
      </details>
      <button class="btn btn--primary" onclick="location.reload()">🔄 Обновить</button></div>`;
  }

  function renderCategoryFilters() {
    const c = document.getElementById('category-filters');
    if (!c) return;
    c.innerHTML = '';
    allCategories.forEach(cat => {
      const count = allProducts.filter(p => p.categoryId === cat.id).length;
      const lbl = document.createElement('label');
      lbl.className = 'filter-checkbox';
      lbl.innerHTML = `<input type="checkbox" value="${cat.id}" class="category-filter-input">
        <span class="filter-checkbox__mark"></span>
        <span>${cat.icon || ''} ${esc(cat.name)} <span style="color:var(--color-gray-500);font-size:.75rem;">(${count})</span></span>`;
      c.appendChild(lbl);
    });
  }

  function renderProducts(products) {
    const grid    = document.getElementById('products-grid');
    const countEl = document.getElementById('catalog-count');
    const noneEl  = document.getElementById('no-products');
    if (!grid) return;
    grid.innerHTML = '';
    if (!products || !products.length) {
      if (noneEl)  noneEl.style.display  = 'block';
      if (countEl) countEl.textContent   = 'Товары не найдены';
      return;
    }
    if (noneEl)  noneEl.style.display  = 'none';
    if (countEl) countEl.textContent   = `Найдено товаров: ${products.length}`;
    const frag = document.createDocumentFragment();
    products.forEach(p => { try { frag.appendChild(createProductCard(p, false)); } catch(e) { console.error('card error', p.id, e); } });
    grid.appendChild(frag);
  }

  function createProductCard(product, isPreview = false) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('role','button'); card.setAttribute('tabindex','0');
    card.setAttribute('aria-label','Товар: ' + product.name);
    const images = (Array.isArray(product.images) && product.images.length) ? product.images : ['assets/images/no-image.svg'];
    const hasMulti = images.length > 1;
    let imgHtml = '';
    if (hasMulti) {
      imgHtml = `<div class="product-card__images">
        ${images.map((src,i) => `<img src="${src}" alt="${esc(product.name)}${i>0?' фото '+(i+1):''}"
          class="product-card__img${i===0?' product-card__img--active':''}"
          loading="${i===0?'eager':'lazy'}" width="400" height="300"
          onerror="this.src='assets/images/no-image.svg'">`).join('')}
        <div class="product-card__img-dots">
          ${images.map((_,i) => `<span class="product-card__img-dot${i===0?' product-card__img-dot--active':''}"></span>`).join('')}
        </div></div>`;
    } else {
      imgHtml = `<div class="product-card__images">
        <img src="${images[0]}" alt="${esc(product.name)}" class="product-card__img product-card__img--active"
          loading="lazy" width="400" height="300" onerror="this.src='assets/images/no-image.svg'"></div>`;
    }
    let badgeHtml = '';
    if (product.badge) {
      const lc = product.badge.toLowerCase();
      const bc = lc.includes('прем')?'product-card__badge--premium':lc.includes('нов')?'product-card__badge--new':'';
      badgeHtml = `<span class="product-card__badge ${bc}">${esc(product.badge)}</span>`;
    }
    let availHtml;
    if (product.stockText) availHtml = `<span class="product-card__availability availability--request">❓ ${esc(product.stockText)}</span>`;
    else if (product.inStock) availHtml = `<span class="product-card__availability availability--in">✅ В наличии</span>`;
    else availHtml = `<span class="product-card__availability availability--out">❌ Нет в наличии</span>`;
    const priceHtml = (product.priceOnRequest || !product.price)
      ? `<div class="product-card__price"><span class="price--request">Уточняйте у менеджера</span></div>`
      : `<div class="product-card__price"><span class="price--value">${Number(product.price).toLocaleString('ru-RU')} ₽</span>
         <span class="price--unit">${esc(product.priceUnit||'')}</span></div>`;
    const specs = (Array.isArray(product.specs)?product.specs:[]).slice(0,3);
    const specsHtml = specs.length ? `<div class="product-card__specs">
      ${specs.map(s=>`<div class="product-card__spec"><span class="product-card__spec-label">${esc(s.name)}</span>
      <span>${esc(s.value)}</span></div>`).join('')}</div>` : '';
    card.innerHTML = `<div class="product-card__image-wrap">${imgHtml}${badgeHtml}</div>
      <div class="product-card__body">
        <h3 class="product-card__name">${esc(product.name)}</h3>
        <p class="product-card__desc">${esc(product.shortDescription||'')}</p>
        ${specsHtml}
        <div class="product-card__footer">${availHtml}${priceHtml}</div>
      </div>`;
    if (hasMulti) { const w = card.querySelector('.product-card__images'); if (w) initSlider(w, images, card); }
    const openFn = e => { if (e.target.classList.contains('product-card__img-dot')) return; openProductModal(product); };
    card.addEventListener('click', openFn);
    card.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' '){e.preventDefault();openProductModal(product);} });
    return card;
  }

  function initSlider(wrap, images, card) {
    let cur = 0, timer = null;
    function goTo(i) {
      wrap.querySelectorAll('.product-card__img').forEach((img,idx) => img.classList.toggle('product-card__img--active',idx===i));
      wrap.querySelectorAll('.product-card__img-dot').forEach((dot,idx) => dot.classList.toggle('product-card__img-dot--active',idx===i));
      cur = i;
    }
    card.addEventListener('mouseenter', () => { timer = setInterval(() => goTo((cur+1)%images.length), 900); });
    card.addEventListener('mouseleave', () => { clearInterval(timer); goTo(0); });
    wrap.querySelectorAll('.product-card__img-dot').forEach((dot,i) =>
      dot.addEventListener('click', e => { e.stopPropagation(); clearInterval(timer); goTo(i); }));
  }

  function openProductModal(product) {
    const modal   = document.getElementById('product-modal');
    const content = document.getElementById('modal-product-content');
    if (!modal || !content) return;
    const images = (Array.isArray(product.images) && product.images.length) ? product.images : ['assets/images/no-image.svg'];
    const thumbsHtml = images.length > 1
      ? `<div class="modal-gallery__thumbs">${images.map((src,i) =>
          `<div class="modal-gallery__thumb${i===0?' active':''}" data-index="${i}" role="button" tabindex="0">
           <img src="${src}" alt="${esc(product.name)} фото ${i+1}" width="64" height="64" loading="lazy"
           onerror="this.src='assets/images/no-image.svg'"></div>`).join('')}</div>` : '';
    const priceBlock = (product.priceOnRequest || !product.price)
      ? `<div class="modal-product__price-block">
           <p class="modal-product__price-request">Цена — уточняйте у менеджера</p>
           <span class="modal-product__availability ${product.inStock?'availability--in':'availability--request'}">
             ${product.inStock?'✅ В наличии':'❓ '+esc(product.stockText||'Уточняйте')}</span></div>`
      : `<div class="modal-product__price-block">
           <div><span class="modal-product__price-value">${Number(product.price).toLocaleString('ru-RU')} ₽</span>
           <span class="modal-product__price-unit">/ ${esc(product.priceUnit||'')}</span></div>
           <span class="modal-product__availability ${product.inStock?'availability--in':'availability--out'}">
             ${product.inStock?'✅ В наличии':'❌ Нет в наличии'}</span></div>`;
    const specsHtml = Array.isArray(product.specs) && product.specs.length
      ? `<div><h4 style="margin-bottom:var(--spacing-sm)">Характеристики</h4>
         <table class="specs-table"><tbody>
           ${product.specs.map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.value)}</td></tr>`).join('')}
         </tbody></table></div>` : '';
    const badgeHtml = product.badge ? `<span class="modal-product__badge">${esc(product.badge)}</span>` : '';
    content.innerHTML = `
      <div class="modal-gallery">
        <div class="modal-gallery__main">
          <img id="modal-main-img" src="${images[0]}" alt="${esc(product.name)}"
               width="400" height="400" onerror="this.src='assets/images/no-image.svg'">
        </div>${thumbsHtml}
      </div>
      <div class="modal-product-info">
        ${badgeHtml}
        <h2 class="modal-product__name" id="modal-product-name">${esc(product.name)}</h2>
        <p class="modal-product__short-desc">${esc(product.shortDescription||'')}</p>
        ${priceBlock}${specsHtml}
        <div><h4 style="margin-bottom:var(--spacing-sm)">Описание</h4>
          <p class="modal-product__desc">${esc(product.fullDescription||'')}</p></div>
        <div class="modal-product__actions">
          <button class="btn btn--primary" id="modal-price-btn">📥 Получить прайс-лист</button>
          <a href="contacts.html" class="btn btn--outline">📞 Связаться с менеджером</a>
        </div>
      </div>`;
    content.querySelector('#modal-price-btn')?.addEventListener('click', () => {
      if (typeof Modal !== 'undefined') Modal.close(modal);
      if (typeof PriceList !== 'undefined') PriceList.open();
    });
    content.querySelectorAll('.modal-gallery__thumb').forEach((th,i) => {
      const act = () => {
        content.querySelectorAll('.modal-gallery__thumb').forEach(t=>t.classList.remove('active'));
        th.classList.add('active');
        const mi = content.querySelector('#modal-main-img');
        if (mi) { mi.src=images[i]; mi.alt=product.name+' фото '+(i+1); }
      };
      th.addEventListener('click', act);
      th.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){e.preventDefault();act();} });
    });
    if (history.pushState && product.slug)
      history.pushState({productId:product.id}, product.name, window.location.pathname+'?product='+product.slug);
    if (typeof Modal !== 'undefined') Modal.open(modal);
    const restore = () => { if (history.pushState) history.pushState({},'',window.location.pathname); };
    modal.querySelector('.modal__close')?.addEventListener('click',   restore, {once:true});
    modal.querySelector('.modal__overlay')?.addEventListener('click', restore, {once:true});
  }

  function bindFilterEvents() {
    document.addEventListener('change', e => { if (e.target.classList.contains('category-filter-input')) applyFilters(); });
    document.getElementById('filter-in-stock')?.addEventListener('change', applyFilters);
    const deb = (fn,ms) => { let t; return (...a) => { clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; };
    document.getElementById('price-min')?.addEventListener('input', deb(applyFilters,600));
    document.getElementById('price-max')?.addEventListener('input', deb(applyFilters,600));
    document.getElementById('filters-reset')?.addEventListener('click', resetFilters);
    document.getElementById('no-products-reset')?.addEventListener('click', resetFilters);
    const mbBtn = document.getElementById('mobile-filter-btn');
    const fl    = document.getElementById('catalog-filters');
    mbBtn?.addEventListener('click', () => { fl?.classList.add('open'); document.body.style.overflow='hidden'; });
    document.getElementById('filter-apply-mobile')?.addEventListener('click', () => {
      fl?.classList.remove('open'); document.body.style.overflow=''; applyFilters();
    });
    document.getElementById('mobile-filter-close')?.addEventListener('click', () => {
      fl?.classList.remove('open'); document.body.style.overflow='';
    });
  }

  function bindSortEvents() {
    const handle = e => {
      const v = e.target.value; filters.sort = v;
      const s1=document.getElementById('sort-select-desktop');
      const s2=document.getElementById('sort-select');
      if(s1&&s1!==e.target) s1.value=v;
      if(s2&&s2!==e.target) s2.value=v;
      applyFilters();
    };
    document.getElementById('sort-select-desktop')?.addEventListener('change', handle);
    document.getElementById('sort-select')?.addEventListener('change', handle);
  }

  function applyFilters() {
    const cats = [...document.querySelectorAll('.category-filter-input:checked')].map(i=>i.value);
    const inStock  = document.getElementById('filter-in-stock')?.checked || false;
    const priceMin = parseFloat(document.getElementById('price-min')?.value)||null;
    const priceMax = parseFloat(document.getElementById('price-max')?.value)||null;
    const sort     = document.getElementById('sort-select-desktop')?.value||document.getElementById('sort-select')?.value||'default';
    filters = { categories:cats, inStock, priceMin, priceMax, sort };
    let res = allProducts.filter(p => {
      if (cats.length && !cats.includes(p.categoryId)) return false;
      if (inStock && !p.inStock) return false;
      if (priceMin!==null && (p.priceOnRequest||p.price<priceMin)) return false;
      if (priceMax!==null && (p.priceOnRequest||p.price>priceMax)) return false;
      return true;
    });
    const a = [...res];
    switch(sort) {
      case 'price-asc':  res=a.sort((x,y)=>x.priceOnRequest?1:y.priceOnRequest?-1:(x.price||0)-(y.price||0)); break;
      case 'price-desc': res=a.sort((x,y)=>x.priceOnRequest?1:y.priceOnRequest?-1:(y.price||0)-(x.price||0)); break;
      case 'name-asc':   res=a.sort((x,y)=>x.name.localeCompare(y.name,'ru')); break;
    }
    updateURL(filters);
    renderProducts(res);
  }

  function resetFilters() {
    document.querySelectorAll('.category-filter-input').forEach(i=>i.checked=false);
    const g = id => document.getElementById(id);
    const ins=g('filter-in-stock'); if(ins) ins.checked=false;
    ['price-min','price-max'].forEach(id=>{const e=g(id);if(e)e.value='';});
    ['sort-select-desktop','sort-select'].forEach(id=>{const e=g(id);if(e)e.value='default';});
    filters={categories:[],inStock:false,priceMin:null,priceMax:null,sort:'default'};
    if(history.pushState) history.pushState({},'',window.location.pathname);
    renderProducts(allProducts);
  }

  function updateURL(f) {
    const p=new URLSearchParams();
    if(f.categories.length) p.set('cat',f.categories.join(','));
    if(f.inStock)           p.set('inStock','1');
    if(f.priceMin!==null)   p.set('priceMin',f.priceMin);
    if(f.priceMax!==null)   p.set('priceMax',f.priceMax);
    if(f.sort!=='default')  p.set('sort',f.sort);
    if(history.pushState) history.pushState({},'',p.toString()?window.location.pathname+'?'+p:window.location.pathname);
  }

  function applyURLFilters() {
    const p=new URLSearchParams(window.location.search);
    if(p.get('cat')) p.get('cat').split(',').forEach(v=>{const el=document.querySelector(`.category-filter-input[value="${v}"]`);if(el)el.checked=true;});
    if(p.get('inStock')==='1'){const el=document.getElementById('filter-in-stock');if(el)el.checked=true;}
    if(p.get('priceMin')){const el=document.getElementById('price-min');if(el)el.value=p.get('priceMin');}
    if(p.get('priceMax')){const el=document.getElementById('price-max');if(el)el.value=p.get('priceMax');}
    if(p.get('sort')){const v=p.get('sort');
      const s1=document.getElementById('sort-select-desktop');const s2=document.getElementById('sort-select');
      if(s1)s1.value=v;if(s2)s2.value=v;}
    applyFilters();
  }

  function esc(str) {
    return String(str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  }

  return { init, createProductCard, openProductModal };
})();
