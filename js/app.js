(function () {
  'use strict';

  var root = document.documentElement;
  var M = window.Motion;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canAnim = !!(M && M.animate && M.inView) && !reduce;
  var EASE = [0.22, 1, 0.36, 1];
  var WA = 'https://wa.me/918552856111';

  window.__mfp = true;
  if (!canAnim) root.classList.remove('anim');

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function anim(el, kf, opt) {
    if (!canAnim || !el || (el.length === 0)) return Promise.resolve();
    return Promise.resolve(M.animate(el, kf, opt));
  }
  function stagger(n, o) { return canAnim ? M.stagger(n, o) : 0; }
  function headerOffset() { return ($('#header') || {}).offsetHeight || 70; }

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Loader + hero intro ---------- */
  function heroIntro() {
    anim($$('.hero .li'), { y: ['110%', '0%'], opacity: [0, 1] }, { duration: 1.1, delay: stagger(0.1), ease: EASE });
    anim($$('.hero [data-h]'), { opacity: [0, 1], y: [22, 0] }, { duration: 0.9, delay: stagger(0.09, { startDelay: 0.35 }), ease: EASE });
    anim($('.hero-visual'), { opacity: [0, 1], y: [40, 0], scale: [0.96, 1] }, { duration: 1.2, delay: 0.25, ease: EASE });
    anim($('.store-card'), { opacity: [0, 1], rotate: [-12, -4], x: [-24, 0] }, { duration: 1.1, delay: 0.8, ease: EASE });
    anim($('.badge'), { opacity: [0, 1], scale: [0.6, 1] }, { duration: 0.9, delay: 1, ease: EASE });
  }

  var loader = $('#loader');
  if (canAnim && loader) {
    document.body.classList.add('locked');
    anim($('.ld-mark path', loader), { strokeDashoffset: [1, 0] }, { duration: 1.1, ease: EASE });
    anim($('.ld-mark text', loader), { opacity: [0, 1], y: [8, 0] }, { duration: 0.6, delay: 0.5, ease: EASE });
    anim($$('.ld-name span', loader), { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: stagger(0.03, { startDelay: 0.3 }), ease: EASE });
    anim($('.ld-line i', loader), { scaleX: [0, 1] }, { duration: 1.2, delay: 0.2, ease: EASE });
    anim($('.ld-sub', loader), { opacity: [0, 1] }, { duration: 0.6, delay: 0.9 });
    setTimeout(function () {
      heroIntro();
      anim(loader, { clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }, { duration: 0.9, ease: [0.76, 0, 0.24, 1] }).then(function () {
        loader.remove();
        document.body.classList.remove('locked');
      });
    }, 1600);
  } else {
    if (loader) loader.remove();
    heroIntro();
  }

  /* ---------- Scroll reveals ---------- */
  if (canAnim) {
    $$('[data-r]').forEach(function (el) {
      M.inView(el, function () {
        anim(el, { opacity: [0, 1], y: [32, 0] }, { duration: 1, ease: EASE });
      }, { margin: '0px 0px -8% 0px' });
    });
    $$('[data-stagger]').forEach(function (group) {
      M.inView(group, function () {
        var kids = Array.prototype.slice.call(group.children).filter(function (c) { return !c.hidden; });
        anim(kids, { opacity: [0, 1], y: [40, 0], scale: [0.97, 1] }, { duration: 0.9, delay: stagger(0.08), ease: EASE });
        Array.prototype.slice.call(group.children).forEach(function (c) { if (c.hidden) c.style.opacity = '1'; });
      }, { margin: '0px 0px -6% 0px' });
    });
    $$('[data-img]').forEach(function (el) {
      M.inView(el, function () {
        anim(el, { clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'] }, { duration: 1.3, ease: [0.76, 0, 0.24, 1] });
        var img = el.querySelector('img');
        if (img && !img.hasAttribute('data-parallax')) anim(img, { scale: [1.2, 1] }, { duration: 1.6, ease: EASE });
      }, { margin: '0px 0px -10% 0px' });
    });
    $$('[data-parallax]').forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-parallax')) || 30;
      M.scroll(M.animate(el, { y: [-d, d] }, { ease: 'linear' }), { target: el.parentElement || el, offset: ['start end', 'end start'] });
    });
    M.scroll(M.animate('.progress', { scaleX: [0, 1] }, { ease: 'linear' }));
    var ring = $('.to-top .ring circle');
    if (ring) M.scroll(M.animate(ring, { strokeDashoffset: [1, 0] }, { ease: 'linear' }));
  }

  /* ---------- Header state, back to top, active nav ---------- */
  var header = $('#header'), toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 24);
    toTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { goTo('#top', true); });

  var navLinks = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = '#' + en.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* ---------- Section transitions ---------- */
  var veil = $('.veil'), transitioning = false;
  function jump(target) {
    var top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset() + 1;
    window.scrollTo({ top: top, behavior: 'instant' });
  }
  function goTo(hash, smooth) {
    var target = hash === '#top' ? $('#top') : $(hash);
    if (!target) return;
    if (history.replaceState) history.replaceState(null, '', hash === '#top' ? location.pathname : hash);
    if (!canAnim || smooth) {
      var top = hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset() + 1;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    if (transitioning) return;
    transitioning = true;
    veil.style.visibility = 'visible';
    veil.style.transformOrigin = 'bottom';
    anim(veil, { scaleY: [0, 1] }, { duration: 0.5, ease: [0.76, 0, 0.24, 1] }).then(function () {
      jump(target);
      veil.style.transformOrigin = 'top';
      return anim(veil, { scaleY: [1, 0] }, { duration: 0.6, delay: 0.08, ease: [0.76, 0, 0.24, 1] });
    }).then(function () {
      veil.style.visibility = 'hidden';
      transitioning = false;
    });
    target.setAttribute('tabindex', '-1');
    setTimeout(function () { target.focus({ preventScroll: true }); }, 700);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-nav]');
    if (!a || a.hasAttribute('data-go')) return;
    var hash = a.getAttribute('href');
    if (!hash || hash.charAt(0) !== '#') return;
    e.preventDefault();
    var fromMenu = !!a.closest('#menu');
    if (fromMenu) setMenu(false);
    goTo(hash, false);
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#menu'), menuLabel = $('.menu-label');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('locked', open);
    if (open) {
      anim($$('#menu li'), { opacity: [0, 1], y: [30, 0] }, { duration: 0.7, delay: stagger(0.06, { startDelay: 0.1 }), ease: EASE });
      anim($('#menu .menu-foot'), { opacity: [0, 1], y: [20, 0] }, { duration: 0.7, delay: 0.5, ease: EASE });
      var first = $('#menu a');
      if (first) setTimeout(function () { first.focus(); }, 60);
    }
  }
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && menu.classList.contains('open')) setMenu(false); });

  /* ---------- Hero slideshow ---------- */
  var slider = $('#hero-slider');
  if (slider) {
    var slides = $$('.slide', slider), dots = $$('.dots button', slider);
    var capTitle = $('.cap-title', slider), capSub = $('.cap-sub', slider);
    var idx = 0, timer = null, paused = false;
    function show(n) {
      if (n === idx) return;
      slides[idx].classList.remove('on');
      dots[idx].removeAttribute('aria-current');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('on');
      dots[idx].setAttribute('aria-current', 'true');
      var t = slides[idx].getAttribute('data-title'), s = slides[idx].getAttribute('data-sub');
      anim([capTitle, capSub], { opacity: [1, 0], y: [0, -8] }, { duration: 0.25 }).then(function () {
        capTitle.textContent = t; capSub.textContent = s;
        anim([capSub, capTitle], { opacity: [0, 1], y: [10, 0] }, { duration: 0.6, delay: stagger(0.06), ease: EASE });
      });
      restart();
    }
    function restart() {
      clearInterval(timer);
      if (reduce) return;
      timer = setInterval(function () { if (!paused && !document.hidden) show(idx + 1); }, 6000);
    }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); }); });
    slider.addEventListener('mouseenter', function () { paused = true; slider.classList.add('paused'); });
    slider.addEventListener('mouseleave', function () { paused = false; slider.classList.remove('paused'); });
    slider.addEventListener('focusin', function () { paused = true; slider.classList.add('paused'); });
    slider.addEventListener('focusout', function () { paused = false; slider.classList.remove('paused'); });
    restart();
  }

  /* ---------- Product filtering ---------- */
  var chips = $$('.chip'), products = $$('.product'), pill = $('.chip-pill'), count = $('#count');
  var current = 'all', filterToken = 0;
  var labels = { all: 'all', women: "women's", men: "men's", kids: "kids'", accessories: 'accessory', handbags: 'handbag' };
  function movePill(chip) {
    if (!pill || !chip) return;
    pill.style.width = chip.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + chip.offsetLeft + 'px)';
  }
  function matches(p, f) { return f === 'all' || p.getAttribute('data-cat') === f; }
  function applyFilter(f) {
    var chip = chips.filter(function (c) { return c.getAttribute('data-filter') === f; })[0];
    if (!chip) return;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
    movePill(chip);
    if (chip.scrollIntoView && chip.parentElement.scrollWidth > chip.parentElement.parentElement.clientWidth) {
      chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }
    if (f === current) return;
    current = f;
    var token = ++filterToken;
    var visible = products.filter(function (p) { return !p.hidden; });
    anim(visible, { opacity: 0, scale: 0.96, y: 10 }, { duration: 0.22, ease: 'easeIn' }).then(function () {
      if (token !== filterToken) return;
      var shown = [];
      products.forEach(function (p) { var ok = matches(p, f); p.hidden = !ok; if (ok) shown.push(p); });
      var n = shown.length;
      count.textContent = f === 'all' ? 'Showing all ' + n + ' styles' : 'Showing ' + n + ' ' + labels[f] + ' styles';
      if (canAnim) anim(shown, { opacity: [0, 1], scale: [0.96, 1], y: [30, 0] }, { duration: 0.7, delay: stagger(0.07), ease: EASE });
      else shown.forEach(function (p) { p.style.opacity = ''; });
    });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { applyFilter(c.getAttribute('data-filter')); }); });
  window.addEventListener('resize', function () { movePill($('.chip[aria-pressed="true"]')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { movePill($('.chip[aria-pressed="true"]')); });
  movePill($('.chip[aria-pressed="true"]'));

  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      applyFilter(a.getAttribute('data-go'));
      goTo('#showcase', true);
    });
  });

  products.forEach(function (p) {
    var name = p.getAttribute('data-name');
    var ask = $('.p-ask', p);
    if (ask) ask.href = WA + '?text=' + encodeURIComponent('Hello Mahadev Fashion Plaza, I would like to know more about the ' + name + '.');
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('.lb-cap', lb), lbCount = $('.lb-count', lb);
  var lbItems = [], lbIdx = 0, lbOpener = null;
  function renderLb(dir) {
    var it = lbItems[lbIdx];
    lbImg.src = it.src; lbImg.alt = it.alt; lbCap.textContent = it.cap;
    lbCount.textContent = (lbIdx + 1) + ' / ' + lbItems.length;
    var single = lbItems.length < 2;
    $('.lb-prev', lb).hidden = single; $('.lb-next', lb).hidden = single;
    anim(lbImg, { opacity: [0, 1], x: [dir * 50, 0], scale: [0.97, 1] }, { duration: 0.55, ease: EASE });
    var next = lbItems[(lbIdx + 1) % lbItems.length];
    if (next) { var pre = new Image(); pre.src = next.src; }
  }
  function openLb(items, i, opener) {
    lbItems = items; lbIdx = i; lbOpener = opener || null;
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.body.classList.add('locked');
    anim(lb, { opacity: [0, 1] }, { duration: 0.35 });
    renderLb(0);
    anim(lbImg, { scale: [0.9, 1], opacity: [0, 1] }, { duration: 0.6, ease: EASE });
  }
  function closeLb() {
    anim(lb, { opacity: [1, 0] }, { duration: 0.25 }).then(function () {
      if (lb.open && lb.close) lb.close(); else lb.removeAttribute('open');
      lb.style.opacity = '';
      document.body.classList.remove('locked');
      if (lbOpener) lbOpener.focus();
    });
  }
  function step(d) { lbIdx = (lbIdx + d + lbItems.length) % lbItems.length; renderLb(d); }
  $('.lb-close', lb).addEventListener('click', closeLb);
  $('.lb-prev', lb).addEventListener('click', function () { step(-1); });
  $('.lb-next', lb).addEventListener('click', function () { step(1); });
  lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  var sx = null;
  lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  lb.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50 && lbItems.length > 1) step(dx < 0 ? 1 : -1);
  });

  var gItems = $$('.g-item');
  var gData = gItems.map(function (b) { var im = $('img', b); return { src: im.src, alt: im.alt, cap: b.getAttribute('data-caption') || '' }; });
  gItems.forEach(function (b, i) { b.addEventListener('click', function () { openLb(gData, i, b); }); });

  products.forEach(function (p) {
    var btn = $('.p-view', p);
    btn.addEventListener('click', function () {
      var vis = products.filter(function (x) { return !x.hidden; });
      var data = vis.map(function (x) { var im = $('.p-media img', x); return { src: im.src, alt: im.alt, cap: x.getAttribute('data-name') }; });
      openLb(data, vis.indexOf(p), btn);
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (canAnim && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        M.animate(el, { x: dx * 0.18, y: dy * 0.3 }, { duration: 0.35, ease: EASE });
      });
      el.addEventListener('pointerleave', function () {
        M.animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 300, damping: 15 });
      });
    });
  }

  /* ---------- Contact form -> WhatsApp ---------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('#form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, msg = form.elements.message, interest = form.elements.interest;
      var n = name.value.trim(), m = msg.value.trim();
      name.setAttribute('aria-invalid', String(n.length < 2));
      msg.setAttribute('aria-invalid', String(m.length < 5));
      if (n.length < 2 || m.length < 5) {
        status.className = 'form-status err';
        status.textContent = n.length < 2 ? 'Please enter your name.' : 'Please write a short message (at least 5 characters).';
        (n.length < 2 ? name : msg).focus();
        anim(form, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.45 });
        return;
      }
      var text = 'Hello Mahadev Fashion Plaza, my name is ' + n.slice(0, 60) + '. I am interested in ' + interest.value + '. ' + m.slice(0, 500);
      status.className = 'form-status';
      status.textContent = 'Opening WhatsApp with your message…';
      window.open(WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }
})();
