/* Interacciones editoriales: modo oscuro, barra de lectura, índice y volver arriba */
(function () {
  'use strict';

  // 1. Modo claro / oscuro con persistencia
  var toggle = document.getElementById('themeToggle');
  function updateThemeIcon() {
    if (!toggle) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var icon = toggle.querySelector('i');
    if (icon) {
      icon.className = isDark ? 'fa fa-sun-o' : 'fa fa-moon-o';
    }
    toggle.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  }

  if (toggle) {
    updateThemeIcon();
    toggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem('wp_theme', 'light'); } catch (e) {}
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('wp_theme', 'dark'); } catch (e) {}
      }
      updateThemeIcon();
    });
  }

  // 2. Barra de progreso de lectura + botón volver arriba
  var progress = document.getElementById('reading-progress');
  var backBtn = document.getElementById('backToTop');
  var articleBody = document.querySelector('.page-content-text');

  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (backBtn) {
      backBtn.classList.toggle('visible', scrollTop > 320);
    }
    if (progress) {
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var pct = 0;
      if (articleBody) {
        var rect = articleBody.getBoundingClientRect();
        var total = Math.max(articleBody.offsetHeight - window.innerHeight * 0.4, 1);
        var passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
        pct = (passed / total) * 100;
      } else if (maxScroll > 0) {
        pct = (scrollTop / maxScroll) * 100;
      }
      progress.style.width = Math.min(Math.max(pct, 0), 100) + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backBtn) {
    backBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. Índice automático si el artículo contiene 2 o más encabezados h2/h3
  if (articleBody) {
    var headings = articleBody.querySelectorAll('h2, h3');
    if (headings.length >= 2) {
      var toc = document.createElement('nav');
      toc.className = 'article-toc';
      var title = document.createElement('div');
      title.className = 'font-weight-bold small text-uppercase text-muted mb-2';
      title.textContent = 'En este artículo';
      var list = document.createElement('ul');

      headings.forEach(function (h, idx) {
        if (!h.id) {
          h.id = 'seccion-' + (idx + 1);
        }
        var li = document.createElement('li');
        if (h.tagName === 'H3') {
          li.style.marginLeft = '1rem';
        }
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        list.appendChild(li);
      });

      toc.appendChild(title);
      toc.appendChild(list);
      articleBody.parentNode.insertBefore(toc, articleBody);
    }
  }
})();
