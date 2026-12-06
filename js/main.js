/**
 * コーポレートサイト共通スクリプト(外部ライブラリ不使用)
 */
(function () {
  'use strict';

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };

  /* ハンバーガーメニュー ------------------------------------------------- */
  function initMenu() {
    var button = $('.menu-button');
    var nav = $('#global-nav');
    if (!button || !nav) return;

    var background = $$('main, .site-footer, .page-top, .skip-link, .site-header .brand');
    var desktop = window.matchMedia('(min-width: 1201px)');

    function setOpen(open) {
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('is-menu-open', open);
      background.forEach(function (el) { el.inert = open; });
    }

    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        button.focus();
      }
    });

    var onChange = function () { setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else desktop.addListener(onChange);
  }

  /* スクロール連動(ヘッダー境界線・ページトップボタン) ----------------- */
  function initScrollState() {
    var header = $('.site-header');
    var pageTop = $('.page-top');
    var ticking = false;

    function update() {
      ticking = false;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      if (pageTop) pageTop.classList.toggle('is-visible', window.scrollY > 600);
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* フェードイン --------------------------------------------------------- */
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        // 画面より上に通り過ぎた要素も表示済みにする
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    $$('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('will-reveal');
      observer.observe(el);
    });

    // 非表示のままフォーカスが当たらないようにする
    document.addEventListener('focusin', function (event) {
      var el = event.target.closest('.will-reveal');
      if (el) el.classList.add('is-revealed');
    });
  }

  /* 現在地表示(グローバルナビ・事業内容の目次) ------------------------- */
  function initScrollSpy(linkSelector, onActive) {
    var links = $$(linkSelector);
    if (!links.length) return;

    var pairs = links.map(function (link) {
      return { link: link, target: document.getElementById(link.hash.slice(1)) };
    }).filter(function (pair) { return pair.target; });

    var ticking = false;

    // 画面上部から40%の位置にあるセクションを現在地とする
    function update() {
      ticking = false;
      var line = window.innerHeight * 0.4;
      var states = pairs.map(function (pair) {
        var rect = pair.target.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      });
      pairs.forEach(function (pair, i) { onActive(pair.link, states[i]); });
    }

    function request() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    update();
  }

  /* お問い合わせフォーム ------------------------------------------------- */
  function initForm() {
    var form = $('#contact-form');
    if (!form) return;

    var endpoint = form.dataset.endpoint.trim();
    var consent = $('#consent', form);
    var submit = $('.form__submit', form);
    var hint = $('#submit-hint', form);
    var status = $('#form-status', form);
    var fields = $$('.field input, .field textarea', form);
    var sending = false;

    var labels = { name: '氏名', email: 'メールアドレス', message: 'お問い合わせ内容' };

    function updateSubmit() {
      submit.disabled = sending || !consent.checked;
      hint.hidden = consent.checked;
    }

    function setStatus(text, type) {
      status.className = 'form-status' + (type ? ' is-' + type : '');
      status.textContent = text;
    }

    function getError(field) {
      if (field.required && !field.value.trim()) return labels[field.name] + 'を入力してください。';
      if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
        return 'メールアドレスの形式が正しくありません。例:name@example.com';
      }
      if (field.name === 'tel' && field.value.trim() && !isTel(field.value)) {
        return '電話番号は半角数字で入力してください。例:03-1234-5678';
      }
      return '';
    }

    function isTel(value) {
      var digits = value.replace(/\D/g, '').length;
      return /^[0-9+()\-\s]+$/.test(value.trim()) && digits >= 10 && digits <= 15;
    }

    function validate(field) {
      var message = getError(field);
      var box = document.getElementById(field.id + '-error');
      if (!box) return true;
      box.textContent = message;
      box.hidden = !message;
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !message;
    }

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (field.value.trim() || field.hasAttribute('aria-invalid')) validate(field);
      });
      field.addEventListener('input', function () {
        if (field.hasAttribute('aria-invalid')) validate(field);
      });
    });

    consent.addEventListener('change', updateSubmit);
    // ブラウザの戻る操作でチェック状態が復元された場合に備える
    window.addEventListener('pageshow', updateSubmit);
    updateSubmit();

    // 募集職種から遷移したときは件名を補完(入力済みの内容は上書きしない)
    $$('[data-job]').forEach(function (link) {
      link.addEventListener('click', function () {
        var message = $('#message', form);
        var prefix = '【採用について】';
        if (!message.value.trim() || /^【採用について】[^\n]*\s*$/.test(message.value)) {
          message.value = prefix + link.dataset.job + '\n';
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending || !consent.checked) return;

      var invalid = fields.filter(function (field) { return !validate(field); });
      if (invalid.length) {
        setStatus('入力内容に' + invalid.length + '件の不備があります。ご確認ください。', 'error');
        invalid[0].focus();
        return;
      }

      if (!endpoint) {
        // 送信していないのに完了と表示しないための安全策
        setStatus('現在、フォームからの送信を受け付けておりません。恐れ入りますが、時間をおいてお試しください。', 'error');
        console.warn('[contact-form] data-endpoint が未設定のため送信していません。');
        return;
      }

      sending = true;
      updateSubmit();
      submit.textContent = '送信中です';
      setStatus('', '');

      fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      }).then(function (result) {
        // PHPが動作しない環境などで、誤って完了と表示しないための確認
        if (!result || result.ok !== true) throw new Error('Unexpected response');
        form.reset();
        setStatus('お問い合わせを受け付けました。内容を確認のうえ、担当者よりご連絡いたします。', 'success');
      }).catch(function (error) {
        console.error('[contact-form]', error);
        setStatus('送信できませんでした。入力内容は保持されています。通信環境をご確認のうえ、もう一度お試しください。', 'error');
      }).then(function () {
        sending = false;
        submit.textContent = '送信する';
        updateSubmit();
        status.focus();
      });
    });
  }

  /* 著作権表示の年 ------------------------------------------------------- */
  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  initMenu();
  initScrollState();
  initReveal();
  initScrollSpy('.global-nav__list a[href^="#"]', function (link, active) {
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  initScrollSpy('.service__index a', function (link, active) {
    link.classList.toggle('is-active', active);
  });
  initForm();
  initYear();
})();
