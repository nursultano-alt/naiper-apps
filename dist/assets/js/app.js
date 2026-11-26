(function () {
  var SUPPORT_EMAIL = 'nursultan.o@portalcollege.com';

  function showToast(text) {
    var toast = document.getElementById('globalToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'globalToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2600);
  }

  function copyText(text, label) {
    if (!navigator.clipboard) {
      showToast('Скопируйте вручную: ' + text);
      return;
    }
    navigator.clipboard.writeText(text).then(function () {
      showToast(label || 'Скопировано в буфер обмена');
    }).catch(function () {
      showToast('Не удалось скопировать автоматически');
    });
  }

  function trapTabKey(container, event) {
    if (event.key !== 'Tab') return;
    var focusables = Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function initTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'obsidian';
    var buttons = document.querySelectorAll('[data-set-theme]');
    function syncButtons(theme) {
      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-set-theme') === theme;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    syncButtons(current);
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-set-theme');
        document.documentElement.setAttribute('data-theme', next);
        try {
          localStorage.setItem('naiper_apps_theme', next);
        } catch (e) {}
        syncButtons(next);
      });
    });
  }

  function initMobileMenu() {
    var burger = document.getElementById('burgerBtn');
    var drawer = document.getElementById('mobileDrawer');
    var closeBtn = document.getElementById('drawerCloseBtn');
    if (!burger || !drawer) return;
    var lastFocused = null;

    function setOpen(open) {
      if (open) {
        lastFocused = document.activeElement;
        drawer.classList.add('is-open');
        burger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
      } else {
        drawer.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      }
    }
    burger.addEventListener('click', function () { setOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) setOpen(false);
    });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
      else trapTabKey(drawer, e);
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-copy');
        var msg = btn.getAttribute('data-copy-msg') || 'Скопировано: ' + val;
        copyText(val, msg);
      });
    });
  }

  function initShowcaseTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-stage-tab]'));
    var img = document.getElementById('stageImg');
    var caption = document.getElementById('stageCaptionText');
    var route = document.getElementById('stageCaptionRoute');
    var viewport = document.getElementById('stageViewport');
    if (!tabs.length || !img) return;

    function activateTab(tab, focusTab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.classList.toggle('is-active', selected);
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      img.src = tab.getAttribute('data-src');
      img.alt = tab.getAttribute('data-alt') || '';
      if (caption) caption.textContent = tab.getAttribute('data-caption') || '';
      if (route) route.textContent = tab.getAttribute('data-route') || '';
      if (viewport) {
        viewport.classList.toggle('is-portrait', tab.getAttribute('data-portrait') === '1');
      }
      if (focusTab) tab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.setAttribute('tabindex', tab.classList.contains('is-active') ? '0' : '-1');
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });
      tab.addEventListener('keydown', function (e) {
        var nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== -1) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });
  }

  function initCatalogFilter() {
    var filterBtns = document.querySelectorAll('[data-app-filter]');
    var cards = document.querySelectorAll('[data-app-tags]');
    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.classList.contains('is-active') ? 'true' : 'false');
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-app-filter');
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        cards.forEach(function (card) {
          var tags = (card.getAttribute('data-app-tags') || '').split(',');
          var visible = filter === 'all' || tags.indexOf(filter) !== -1;
          card.classList.toggle('hide', !visible);
        });
      });
    });
  }

  function initDownloadStub() {
    var modal = document.getElementById('stubModal');
    if (!modal) return;
    var titleEl = document.getElementById('stubModalArtifact');
    var fileEl = document.getElementById('stubModalFilename');
    var closeBtns = modal.querySelectorAll('[data-close-modal]');
    var copyBuildBtn = document.getElementById('stubCopyBuildCmd');
    var lastFocused = null;

    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    document.querySelectorAll('[data-stub-download]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastFocused = document.activeElement;
        var artifact = btn.getAttribute('data-stub-download') || 'Кэрин — установщик.exe';
        var note = btn.getAttribute('data-stub-note') || 'Сборка v0.1.0-alpha (в разработке)';
        if (titleEl) titleEl.textContent = note;
        if (fileEl) fileEl.textContent = artifact;
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        if (closeBtns.length) closeBtns[0].focus();
      });
    });

    closeBtns.forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
      else trapTabKey(modal, e);
    });

    if (copyBuildBtn) {
      copyBuildBtn.addEventListener('click', function () {
        copyText('cd desktop && npx tauri build', 'Команда сборки скопирована');
      });
    }
  }

  function initFaq() {
    var search = document.getElementById('faqSearch');
    var catBtns = document.querySelectorAll('[data-faq-cat]');
    var items = document.querySelectorAll('[data-faq-item]');
    var empty = document.getElementById('faqEmpty');
    if (!items.length) return;

    var activeCat = 'all';

    function applyFilter() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var shown = 0;
      items.forEach(function (item) {
        var cat = item.getAttribute('data-faq-cat-val') || '';
        var text = item.textContent.toLowerCase();
        var okCat = activeCat === 'all' || cat === activeCat;
        var okQuery = !q || text.indexOf(q) !== -1;
        var show = okCat && okQuery;
        item.classList.toggle('hide', !show);
        if (show) shown++;
      });
      if (empty) empty.classList.toggle('hide', shown > 0);
    }

    if (search) search.addEventListener('input', applyFilter);
    catBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.classList.contains('is-active') ? 'true' : 'false');
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-faq-cat');
        catBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        applyFilter();
      });
    });
  }

  function initSupportComposer() {
    var form = document.getElementById('supportForm');
    if (!form) return;
    var kindEl = document.getElementById('supKind');
    var appEl = document.getElementById('supApp');
    var osEl = document.getElementById('supOs');
    var titleEl = document.getElementById('supTitle');
    var bodyEl = document.getElementById('supBody');
    var previewEl = document.getElementById('supPreview');
    var gmailBtn = document.getElementById('supGmailBtn');
    var mailtoBtn = document.getElementById('supMailtoBtn');
    var copyBtn = document.getElementById('supCopyBtn');

    function buildPayload() {
      var kind = kindEl ? kindEl.value : 'Баг / ошибка';
      var app = appEl ? appEl.value : 'Кэрин (KerinClass)';
      var os = osEl ? osEl.value.trim() : 'Windows 11 x64';
      var title = titleEl ? titleEl.value.trim() : '';
      var details = bodyEl ? bodyEl.value.trim() : '';

      var subject = '[' + app + ' · ' + kind + '] ' + (title || 'Обращение с портала apps.naiper.dev');
      var body = [
        'Проект: ' + app,
        'Тип обращения: ' + kind,
        'Среда / ОС: ' + (os || 'не указано'),
        '',
        'Описание / шаги воспроизведения:',
        details || '(опишите проблему, ожидаемое поведение или предложение)',
        '',
        '---',
        'Отправлено через портал apps.naiper.dev'
      ].join('\n');

      return { subject: subject, body: body };
    }

    function updatePreview() {
      var data = buildPayload();
      if (previewEl) {
        previewEl.textContent = 'Кому: ' + SUPPORT_EMAIL + '\nТема: ' + data.subject + '\n\n' + data.body;
      }
      var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=' +
        encodeURIComponent(SUPPORT_EMAIL) +
        '&su=' + encodeURIComponent(data.subject) +
        '&body=' + encodeURIComponent(data.body);
      var mailtoUrl = 'mailto:' + SUPPORT_EMAIL +
        '?subject=' + encodeURIComponent(data.subject) +
        '&body=' + encodeURIComponent(data.body);
      if (gmailBtn) gmailBtn.href = gmailUrl;
      if (mailtoBtn) mailtoBtn.href = mailtoUrl;
    }

    [kindEl, appEl, osEl, titleEl, bodyEl].forEach(function (el) {
      if (el) el.addEventListener('input', updatePreview);
      if (el) el.addEventListener('change', updatePreview);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var data = buildPayload();
        copyText('Кому: ' + SUPPORT_EMAIL + '\nТема: ' + data.subject + '\n\n' + data.body, 'Текст письма скопирован');
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      updatePreview();
      if (gmailBtn) window.open(gmailBtn.href, '_blank', 'noopener');
    });

    updatePreview();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMobileMenu();
    initCopyButtons();
    initShowcaseTabs();
    initCatalogFilter();
    initDownloadStub();
    initFaq();
    initSupportComposer();
  });
})();
