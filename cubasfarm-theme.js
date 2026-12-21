/**
 * Don Artesano & CubasFarm — Theme Loader + Preview Gate + Hero Color Sync + Circular Category Carousel
 *
 * PREVIEW_ONLY = true  -> ativo apenas para quem acessar ?novo=1 (salvo no localStorage; ?novo=0 desativa)
 * PREVIEW_ONLY = false -> ativo para 100% dos visitantes (producao)
 */
(function () {
  'use strict';

  var PREVIEW_ONLY = true;
  var KEY = 'da_novo_layout';

  if (PREVIEW_ONLY) {
    var params = new URLSearchParams(window.location.search);
    var active = false;
    try {
      if (params.get('novo') === '1') localStorage.setItem(KEY, '1');
      if (params.get('novo') === '0') localStorage.removeItem(KEY);
      active = localStorage.getItem(KEY) === '1';
    } catch (e) {
      active = params.get('novo') === '1';
    }
    if (!active) return;
  }

  // Categorias circulares da Home (facil de editar/reordenar)
  var HOME_CATEGORIES = [
    { label: 'Farm Sink Simples', url: '/farm-sink-simples', img: '/uploads/produto_fotos/2_20260610105013078256_674.jpg' },
    { label: 'Farm Sink Dupla', url: '/farm-sink-dupla', img: '/uploads/produto_fotos/2_20260610120859038914_674.jpg' },
    { label: 'Farm Sink c/ Calha', url: '/farm-sink-com-calha', img: '/uploads/produto_fotos/2_20230322173213_cubafarmcomcalhafotos3d70cm1.jpg' },
    { label: 'Cubas de Embutir', url: '/cubas-de-embutir', img: '/uploads/produto_fotos/2_20260610122923093266_674.jpg' },
    { label: 'Tanques Farm', url: '/tanques-farm-sink', img: '/uploads/produto_fotos/2_20260610123401086810_674.jpg' },
    { label: 'Cubas de Apoio', url: '/banheiro-cubas-de-apoio', img: '/uploads/produto_fotos/2_20260610124615093895_674.jpg' },
    { label: 'Bancadas Banheiro', url: '/banheiro-bancadas-de-banheiro', img: '/uploads/produto_fotos/2_20251210125835_prisma_120cm_com_saia.png' },
    { label: 'Embutir Banheiro', url: '/banheiro-cubas-de-embutir', img: '/uploads/produto_fotos/2_20260608104817_cuba_oasis_embutir.jpg' },
    { label: 'Torneiras', url: '/acessorios-torneiras', img: '/uploads/produto_fotos/2_20220325171307_torneiradacozinhadebronzeantigoque_main2.jpg' },
    { label: 'Grades de Proteção', url: '/acessorios-grades-de-protecao', img: '/uploads/produto_fotos/2_20260311175454_g30.jpg' }
  ];

  // Bento editorial por ambiente na Home (substitui o primeiro mosaico .area-lks)
  var HOME_ENVIRONMENTS = [
    {
      eyebrow: 'COZINHA',
      title: 'Cubas Farm Sink',
      subtitle: 'Simples, duplas e com calha integrada em SSM',
      url: '/farm-sink-simples',
      img: '/uploads/produto_fotos/20260610105013078256_674.jpg'
    },
    {
      eyebrow: 'BANHEIRO & LAVABO',
      title: 'Bancadas & Apoio',
      subtitle: 'Design monolítico e toque acetinado para banheiros',
      url: '/banheiro',
      img: '/uploads/produto_fotos/20251210125835_prisma_120cm_com_saia.png'
    },
    {
      eyebrow: 'LAVANDERIA & GOURMET',
      title: 'Tanques & Embutir',
      subtitle: 'Alta resistência e acabamento sem emendas',
      url: '/tanques-farm-sink',
      img: '/uploads/produto_fotos/20260610123401086810_674.jpg'
    },
    {
      eyebrow: 'COMPLEMENTOS',
      title: 'Acessórios & Metais',
      subtitle: 'Torneiras, grades de proteção e válvulas',
      url: '/acessorios',
      img: '/uploads/produto_fotos/20220325171307_torneiradacozinhadebronzeantigoque_main2.jpg'
    }
  ];

  // 1. Injeta o CSS automaticamente com base na URL deste proprio script
  if (!document.getElementById('da-novo-layout-css')) {
    var scriptEl = document.currentScript;
    var baseCss = 'https://don-artesano.github.io/cubasfarm-theme/cubasfarm-override.css';
    if (scriptEl && scriptEl.src) {
      baseCss = scriptEl.src.split('?')[0].replace(/cubasfarm-theme(\.min)?\.js/i, 'cubasfarm-override.css');
    }
    var cssHref = PREVIEW_ONLY ? (baseCss + '?v=' + Math.floor(Date.now() / 60000)) : baseCss;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.id = 'da-novo-layout-css';
    link.href = cssHref;
    (document.head || document.documentElement).appendChild(link);
  }

  // 2. Amostragem de cor da borda superior dos banners da Home
  var colorCache = Object.create(null);

  function sampleTopColor(img) {
    if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return null;
    var key = img.currentSrc || img.src;
    if (!key) return null;
    if (colorCache[key]) return colorCache[key];

    try {
      var canvas = document.createElement('canvas');
      var w = Math.min(img.naturalWidth, 64);
      canvas.width = w;
      canvas.height = 4;
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, img.naturalWidth, Math.min(img.naturalHeight, 12), 0, 0, w, 4);
      var data = ctx.getImageData(0, 1, w, 1).data;
      var r = 0, g = 0, b = 0, count = 0;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 200) continue;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }
      if (!count) return null;
      var rgb = 'rgb(' + Math.round(r / count) + ', ' + Math.round(g / count) + ', ' + Math.round(b / count) + ')';
      colorCache[key] = rgb;
      return rgb;
    } catch (e) {
      return null;
    }
  }

  function getVisibleImg(slide) {
    var imgs = slide.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var st = window.getComputedStyle(imgs[i]);
      if (st.display !== 'none' && st.visibility !== 'hidden') return imgs[i];
    }
    return imgs[0] || null;
  }

  function syncHeroColors() {
    var hero = document.getElementById('area-slider-home');
    if (!hero) return;

    var slides = hero.querySelectorAll('#slider-home .swiper-slide');
    var activeColor = null;

    for (var i = 0; i < slides.length; i++) {
      var slide = slides[i];
      var img = getVisibleImg(slide);
      if (!img) continue;

      if (!img.complete) {
        if (!img.dataset.daHeroBound) {
          img.dataset.daHeroBound = '1';
          img.addEventListener('load', syncHeroColors, { once: true });
        }
        continue;
      }

      var color = sampleTopColor(img);
      if (color) {
        slide.style.setProperty('--da-hero-bg', color);
        if (!activeColor || slide.classList.contains('swiper-slide-active')) {
          activeColor = color;
        }
      }
    }

    if (activeColor) {
      hero.style.setProperty('--da-hero-bg', activeColor);
    }
  }

  // 3. Carrossel Circular de Categorias de Cubas na Home (logo abaixo dos diferenciais)
  function initCategoryCircles() {
    var anchor = document.getElementById('area-diferenciais') || document.getElementById('area-slider-home');
    if (!anchor || document.getElementById('da-cat-circles')) return;

    var section = document.createElement('section');
    section.id = 'da-cat-circles';
    section.className = 'da-cat-circles';
    section.setAttribute('aria-label', 'Navegue por linha de cubas');

    var inner = document.createElement('div');
    inner.className = 'da-cat-circles__inner';

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'da-cat-circles__nav da-cat-circles__nav--prev';
    prevBtn.setAttribute('aria-label', 'Categorias anteriores');
    prevBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>';

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'da-cat-circles__nav da-cat-circles__nav--next';
    nextBtn.setAttribute('aria-label', 'Próximas categorias');
    nextBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';

    var track = document.createElement('div');
    track.className = 'da-cat-circles__track';

    for (var i = 0; i < HOME_CATEGORIES.length; i++) {
      var cat = HOME_CATEGORIES[i];
      var a = document.createElement('a');
      a.className = 'da-cat-circles__item';
      a.href = cat.url;
      a.innerHTML =
        '<span class="da-cat-circles__ring">' +
          '<img src="' + cat.img + '" alt="' + cat.label + '" loading="lazy">' +
        '</span>' +
        '<span class="da-cat-circles__label">' + cat.label + '</span>';
      track.appendChild(a);
    }

    inner.appendChild(prevBtn);
    inner.appendChild(track);
    inner.appendChild(nextBtn);
    section.appendChild(inner);
    anchor.parentNode.insertBefore(section, anchor.nextSibling);

    function updateArrows() {
      var fullWidth = inner.getBoundingClientRect().width || track.clientWidth;
      var hasOverflow = track.scrollWidth > fullWidth + 4;
      section.classList.toggle('has-overflow', hasOverflow);
      var maxScroll = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = !hasOverflow || track.scrollLeft <= 4;
      nextBtn.disabled = !hasOverflow || maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;
    }

    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: -Math.max(280, track.clientWidth * 0.6), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: Math.max(280, track.clientWidth * 0.6), behavior: 'smooth' });
    });

    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    window.addEventListener('load', updateArrows);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(updateArrows);
      ro.observe(track);
    }
    setTimeout(updateArrows, 100);
    setTimeout(updateArrows, 400);
  }

  // 4. Bento Editorial por Ambiente na Home (4 cards lado a lado em widescreen)
  function initEnvironmentBento() {
    var firstLks = document.querySelector('.area-lks:not(.mt)');
    if (!firstLks || document.getElementById('da-env-bento')) return;

    var section = document.createElement('section');
    section.id = 'da-env-bento';
    section.className = 'da-env-bento';
    section.setAttribute('aria-label', 'Explore por ambiente');

    var inner = document.createElement('div');
    inner.className = 'da-env-bento__inner';

    var header = document.createElement('div');
    header.className = 'da-env-bento__header';
    header.innerHTML =
      '<h2 class="da-env-bento__heading">Explore por ambiente</h2>' +
      '<p class="da-env-bento__lead">Superfície Sólida Mineral sob medida para cada projeto</p>';

    var grid = document.createElement('div');
    grid.className = 'da-env-bento__grid';

    for (var i = 0; i < HOME_ENVIRONMENTS.length; i++) {
      var env = HOME_ENVIRONMENTS[i];
      var card = document.createElement('a');
      card.className = 'da-env-bento__card';
      card.href = env.url;
      card.innerHTML =
        '<img class="da-env-bento__img" src="' + env.img + '" alt="' + env.title + '" loading="lazy">' +
        '<div class="da-env-bento__scrim"></div>' +
        '<div class="da-env-bento__content">' +
          '<span class="da-env-bento__eyebrow">' + env.eyebrow + '</span>' +
          '<h3 class="da-env-bento__title">' + env.title + '</h3>' +
          '<p class="da-env-bento__sub">' + env.subtitle + '</p>' +
          '<span class="da-env-bento__cta">Explorar <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>' +
        '</div>';
      grid.appendChild(card);
    }

    inner.appendChild(header);
    inner.appendChild(grid);
    section.appendChild(inner);

    firstLks.classList.add('da-replaced-lks');
    firstLks.parentNode.insertBefore(section, firstLks);
  }

  // 5. Carrosseis de produtos em widescreen (5 cols em >=1380px, 6 cols em >=1680px)
  function upgradeProductSwipers() {
    var els = document.querySelectorAll('.slider-produtos');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var sw = el.swiper;
      if (!sw || el.dataset.daSwiperUpgraded === '1') continue;
      el.dataset.daSwiperUpgraded = '1';

      var baseBp = (sw.originalParams && sw.originalParams.breakpoints) || sw.params.breakpoints || {};
      var nextBp = {};
      for (var k in baseBp) {
        if (Object.prototype.hasOwnProperty.call(baseBp, k)) nextBp[k] = baseBp[k];
      }
      nextBp[1025] = { slidesPerView: 4, spaceBetween: 18 };
      nextBp[1380] = { slidesPerView: 5, spaceBetween: 18 };
      nextBp[1680] = { slidesPerView: 6, spaceBetween: 18 };

      sw.params.breakpoints = nextBp;
      if (sw.originalParams) sw.originalParams.breakpoints = nextBp;
      if (typeof sw.setBreakpoint === 'function') sw.setBreakpoint();
      if (typeof sw.update === 'function') sw.update();
    }
  }

  function watchProductSwipers() {
    upgradeProductSwipers();
    if (!window.MutationObserver) return;
    var root = document.getElementById('wrapper') || document.body;
    if (!root) return;
    var timer = null;
    var obs = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(upgradeProductSwipers, 80);
    });
    obs.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  function initAll() {
    initCategoryCircles();
    initEnvironmentBento();
    watchProductSwipers();

    var hero = document.getElementById('area-slider-home');
    if (!hero) return;

    syncHeroColors();

    var wrapper = hero.querySelector('#slider-home .swiper-wrapper');
    if (wrapper && window.MutationObserver) {
      var obs = new MutationObserver(syncHeroColors);
      obs.observe(wrapper, { attributes: true, subtree: true, attributeFilter: ['class'] });
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncHeroColors, 180);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
  window.addEventListener('load', function () {
    syncHeroColors();
    upgradeProductSwipers();
  });
})();
