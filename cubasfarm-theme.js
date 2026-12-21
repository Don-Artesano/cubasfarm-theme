/**
 * Don Artesano & CubasFarm — Theme Loader + Preview Gate + Hero Top-Edge Color Sync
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

  function initHeroSync() {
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
    document.addEventListener('DOMContentLoaded', initHeroSync);
  } else {
    initHeroSync();
  }
  window.addEventListener('load', syncHeroColors);
})();
