/* Bakebrewz — own code. No libraries. Ease: cubic-bezier(0.19,1,0.22,1). */
(function () {
  'use strict';

  /* ---------- preloader + hero line-mask reveal ---------- */
  var pre = document.getElementById('preloader');
  function enter() {
    if (pre) pre.classList.add('done');
    document.body.classList.add('loaded');
  }
  if (document.readyState === 'complete') { setTimeout(enter, 700); }
  else {
    window.addEventListener('load', function () { setTimeout(enter, 700); });
    setTimeout(enter, 2500); /* failsafe: never trap the visitor */
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- featured : full-viewport stage + slim bar, autoplay loop ---------- */
  var slides = [
    { name: 'Signature Sandwich', word: 'SANDWICH', tag: 'Fresh. Flavorful. Irresistible.', img: 'https://platedwhisk.com/wp-content/uploads/2026/01/Image_x1-28.png' },
    { name: 'Sizzling Brownie', word: 'BROWNIE', tag: 'Hot plate. Cold ice cream.', img: 'https://brownieculturecafe.com/_next/image?url=%2Fimages%2Fsizzling-brownie-fudge.jpg&w=828&q=75' },
    { name: 'Designer Cakes', word: 'CAKES', tag: 'Life\u2019s sweetest moments celebrated!', img: 'https://minio.hangoutcakes.com/products/images/products/00011690-1-scaled.webp' },
    { name: 'Golden Delight Waffle', word: 'WAFFLE', tag: 'Waffles with sauce & ice cream.', img: 'https://blog.caterwize.co.za/wp-content/uploads/2024/08/waffles-with-ice-cream-and-hot-fruits-sauce-2023-11-27-05-10-26-utc-1536x1024.jpg' },
    { name: 'Cloud Coffee Brew', word: 'COFFEE', tag: 'Signature iced coffee.', img: 'https://practicalwanderlust.com/wp-content/uploads/2017/05/Cold-Brew-coffee-1024x642.jpg' }
  ];
  var featSection = document.querySelector('.featured');
  var featStageBg = document.getElementById('featStageBg');
  var featStageWord = document.getElementById('featStageWord');
  var featStageTag = document.getElementById('featStageTag');
  var featWord = document.querySelector('.feat-word');
  var featName = document.getElementById('featName');
  var featNum = document.getElementById('featNum');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#featDots .dot'));
  var featIndex = 0, featTimer = null, featFadeT = null;
  function showFeat(i) {
    featIndex = (i + slides.length) % slides.length;
    var s = slides[featIndex];
    if (featSection) featSection.style.setProperty('--bg', "url('" + s.img + "')");
    if (featStageBg) {
      featStageBg.style.opacity = '0';
      if (featFadeT) clearTimeout(featFadeT);
      featFadeT = setTimeout(function () { featStageBg.style.opacity = '1'; }, 320);
    }
    if (featStageWord) featStageWord.textContent = s.word;
    if (featStageTag) featStageTag.textContent = s.tag;
    if (featWord) featWord.textContent = s.word;
    if (featName) featName.textContent = s.name;
    if (featNum) featNum.textContent = String(featIndex + 1);
    dots.forEach(function (d, j) { d.classList.toggle('is-active', j === featIndex); });
  }
  function startFeat() { stopFeat(); featTimer = setInterval(function () { showFeat(featIndex + 1); }, 6000); }
  function stopFeat() { if (featTimer) { clearInterval(featTimer); featTimer = null; } }
  dots.forEach(function (d) {
    d.addEventListener('click', function () { showFeat(parseInt(d.getAttribute('data-go'), 10)); startFeat(); });
  });
  if (featSection) {
    featSection.addEventListener('mouseenter', stopFeat);
    featSection.addEventListener('mouseleave', startFeat);
    startFeat();
  }

  /* ---------- work list : scroll-driven active row + two-layer knockout ---------- */
  var rows = Array.prototype.slice.call(document.querySelectorAll('.wrow'));
  var progress = document.getElementById('workProgress');
  var list = document.getElementById('workList');
  function clearRows() {
    rows.forEach(function (r) { r.classList.remove('is-active'); });
  }
  function updateRows() {
    if (!rows.length) return;
    if (list.hidden) { clearRows(); return; }
    var lb = list.getBoundingClientRect();
    if (lb.bottom < 0 || lb.top > window.innerHeight) { clearRows(); return; }
    var mid = window.innerHeight * 0.5, best = null, bestD = Infinity;
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      var d = Math.abs((b.top + b.bottom) / 2 - mid);
      if (d < bestD) { bestD = d; best = r; }
    });
    rows.forEach(function (r) {
      var on = r === best;
      r.classList.toggle('is-active', on);
      if (on) {
        /* align the knockout photo slice with the fixed central portrait:
           the photo is centred on the viewport, the name on the row centre */
        var b = r.getBoundingClientRect();
        var dy = ((b.top + b.bottom) / 2 - mid);
        var knock = r.querySelector('.wname-knock');
        if (knock) knock.style.backgroundPosition = 'center calc(50% + ' + dy.toFixed(1) + 'px)';
      }
    });
    if (progress && list) {
      var total = lb.height - window.innerHeight;
      var done = Math.min(1, Math.max(0, -lb.top / (total || 1)));
      progress.style.width = (10 + done * 90) + '%';
    }
  }

  /* ---------- LIST / GRID toggle ---------- */
  var grid = document.getElementById('workGrid');
  var btnList = document.getElementById('btnList');
  var btnGrid = document.getElementById('btnGrid');
  function setView(mode) {
    var isGrid = mode === 'grid';
    list.hidden = isGrid;
    grid.hidden = !isGrid;
    btnList.classList.toggle('is-active', !isGrid);
    btnGrid.classList.toggle('is-active', isGrid);
    if (isGrid) clearRows(); else updateRows();
  }
  btnList.addEventListener('click', function () { setView('list'); });
  btnGrid.addEventListener('click', function () { setView('grid'); });
  var allMenuBtn = document.getElementById('allMenuBtn');
  if (allMenuBtn) allMenuBtn.addEventListener('click', function () {
    setView('grid');
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- marquee words : scroll-driven + click, photo swaps ---------- */
  var words = Array.prototype.slice.call(document.querySelectorAll('.mq-word'));
  var bgs = Array.prototype.slice.call(document.querySelectorAll('.mq-bg'));
  function setWord(i) {
    words.forEach(function (w, j) { w.classList.toggle('is-active', j === i); });
    bgs.forEach(function (b, j) { b.classList.toggle('is-active', j === i); });
  }
  words.forEach(function (w, i) {
    w.addEventListener('click', function () {
      setWord(i);
      w.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  });
  if ('IntersectionObserver' in window) {
    var wo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setWord(parseInt(e.target.getAttribute('data-word'), 10));
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    words.forEach(function (w) { wo.observe(w); });
  }

  /* ---------- footer wordmark : horizontal translate on scroll ---------- */
  var footWord = document.getElementById('footWord');
  var footer = document.querySelector('.site-footer');
  function updateFooter() {
    if (!footer || !footWord) return;
    var b = footer.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (window.innerHeight - b.top) / (window.innerHeight + b.height)));
    footWord.style.transform = 'translateX(' + (-p * 14) + '%)';
  }

  /* ---------- cookie banner : dismiss on Accept or Decline ---------- */
  var cookie = document.getElementById('cookie');
  function hideCookie() { if (cookie) cookie.classList.add('hide'); }
  var cA = document.getElementById('cookieAccept');
  var cD = document.getElementById('cookieDecline');
  if (cA) cA.addEventListener('click', hideCookie);
  if (cD) cD.addEventListener('click', hideCookie);

  /* ---------- scroll pump (rAF-throttled) ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateRows(); updateFooter(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateRows();
  updateFooter();
})();
