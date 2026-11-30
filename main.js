/* Bakebrewz — own code. Motion: Lenis 1.1.14 + GSAP 3.12.5 / ScrollTrigger, vendored
   in vendor/ (no CDN). Ease: cubic-bezier(0.19,1,0.22,1). */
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

  /* ---------- hero montage : three verified clips, one preloaded <video> each ----------
     Clip 1 Pexels 4121749 "A Woman Picking Bread in the Grocery" (1920x1080, 10.7s).
     Clip 2 Mixkit "Latte art" 810-720.mp4 (1280x720, 34s). Clip 3 Mixkit "Expert pastry
     chef covering a cake with icing" 50017-720.mp4 (1280x720, 18.3s). All three return
     200 video/mp4 and all three are faststart (moov before mdat, verified with ffprobe),
     so each can play within a fraction of a second. Three stacked <video> elements, one
     per clip, all preload="auto" from page load — no src swapping at runtime, no
     canplay waits, no load() races. The rotation is CHAINED: each hold is exactly 4s
     measured from the previous fade, so the phase cannot drift against wall-clock the
     way a fixed setInterval could. Pexels-only was not possible: search returned no
     other pexels.com/video page (the one found was a communion ritual, wrong subject),
     so clips 2-3 are Mixkit free-license stock. */
  var heroVids = [document.getElementById('heroVideoA'), document.getElementById('heroVideoB'), document.getElementById('heroVideoC')];
  var heroIdx = 0, heroTimer = null;
  function playVid(v) {
    if (!v) return;
    v.muted = true;
    try {
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* retried by the timer / gesture below */ });
    } catch (e) { /* play() not implemented in this environment; autoplay attr remains */ }
  }
  function playHero() { playVid(heroVids[heroIdx]); }
  function showHero(i) {
    heroIdx = (i + heroVids.length) % heroVids.length;
    heroVids.forEach(function (v, j) {
      if (!v) return;
      var on = j === heroIdx;
      v.classList.toggle('hero-video--hidden', !on);
      if (on) playVid(v);
      else { try { v.pause(); } catch (e) { /* pause() not implemented here */ } }
    });
    scheduleHero();
  }
  function scheduleHero() {
    if (heroTimer) clearTimeout(heroTimer);
    heroTimer = setTimeout(function () { showHero(heroIdx + 1); }, 4000);
  }
  if (heroVids[0] && heroVids[1] && heroVids[2]) {
    playHero();
    heroVids[0].addEventListener('canplay', playHero);
    setTimeout(function () { if (heroVids[heroIdx].paused) playHero(); }, 3000);
    document.addEventListener('pointerdown', function onFirstGesture() {
      playHero();
      document.removeEventListener('pointerdown', onFirstGesture);
    });
    scheduleHero();
  }

  /* ---------- MOTION : Lenis smooth scroll + GSAP ScrollTrigger ----------
     Vendored in vendor/ (no CDN): lenis.min.js 1.1.14, gsap.min.js 3.12.5,
     ScrollTrigger.min.js 3.12.5. If any of them fails to load, or the visitor
     prefers reduced motion, hasMotion is false and the page falls back to
     native scrolling with the rAF pump at the end — nothing is ever hidden
     by a missing library: every GSAP "from" state is set by GSAP itself, so
     with no GSAP everything is simply visible. The init is guarded: a throw
     here degrades to the fallback instead of killing the page. */
  var reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasMotion = !reducedMotion && typeof window.Lenis === 'function' && typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var lenis = null;
  if (hasMotion) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis; /* probe hook: the live check reads this */
    } catch (e) { hasMotion = false; lenis = null; }
  }
  /* every in-page scroll (pills, wordmark, ALL MENU, marquee word) goes
     through Lenis when it is live, else smooth scrollIntoView */
  function smoothScrollTo(el, center) {
    if (!el) return;
    if (lenis) {
      var off = center ? -(window.innerHeight / 2 - el.offsetHeight / 2) : 0;
      lenis.scrollTo(el, { offset: off, duration: 1.4 });
    } else if (el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: center ? 'center' : 'start' });
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    smoothScrollTo(t, false);
  });

  /* ---------- featured : full-viewport stage + slim bar, autoplay loop ---------- */
  var slides = [
    { name: 'Signature Sandwich', lines: ['SIGNATURE', 'SANDWICH'], tag: 'Fresh. Flavorful. Irresistible.', img: 'https://platedwhisk.com/wp-content/uploads/2026/01/Image_x1-28.png' },
    { name: 'Sizzling Brownie', lines: ['SIZZLING', 'BROWNIE'], tag: 'Hot plate. Cold ice cream.', img: 'https://brownieculturecafe.com/_next/image?url=%2Fimages%2Fsizzling-brownie-fudge.jpg&w=828&q=75' },
    { name: 'Designer Cakes', lines: ['DESIGNER', 'CAKES'], tag: 'Life\u2019s sweetest moments celebrated!', img: 'https://minio.hangoutcakes.com/products/images/products/00011690-1-scaled.webp' },
    { name: 'Golden Delight Waffle', lines: ['GOLDEN DELIGHT', 'WAFFLE'], tag: 'Waffles with sauce & ice cream.', img: 'https://blog.caterwize.co.za/wp-content/uploads/2024/08/waffles-with-ice-cream-and-hot-fruits-sauce-2023-11-27-05-10-26-utc-1536x1024.jpg' },
    { name: 'Cloud Coffee Brew', lines: ['CLOUD COFFEE', 'BREW'], tag: 'Signature iced coffee.', img: 'https://practicalwanderlust.com/wp-content/uploads/2017/05/Cold-Brew-coffee-1024x642.jpg' }
  ];
  var featSection = document.querySelector('.featured');
  var featStageBg = document.getElementById('featStageBg');
  var featStageWordL1 = document.getElementById('featStageWordL1');
  var featStageWordL2 = document.getElementById('featStageWordL2');
  var featStageTag = document.getElementById('featStageTag');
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
    if (featStageWordL1) featStageWordL1.textContent = s.lines[0];
    if (featStageWordL2) featStageWordL2.textContent = s.lines[1];
    if (featStageTag) featStageTag.textContent = s.tag;
    if (featName) featName.textContent = s.name;
    if (featNum) featNum.textContent = String(featIndex + 1);
    dots.forEach(function (d, j) { d.classList.toggle('is-active', j === featIndex); });
    if (hasMotion && featStageWordL1 && featStageWordL2) {
      gsap.fromTo([featStageWordL1, featStageWordL2], { yPercent: 55, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .06, overwrite: 'auto' });
      if (featStageTag) gsap.fromTo(featStageTag, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' });
    }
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

  /* ---------- work list : scroll-driven active row + two-layer knockout ----------
     One shared portrait lives in a sticky box INSIDE .work-list, so it stays
     viewport-centred while rows scroll past but can never bleed over the featured
     bar or the Fresh headline. The knockout layer shows the photo through the
     letters ONLY where the portrait overlaps the name: its background is
     background-attachment:fixed, sized to the portrait's displayed size and
     positioned at the portrait's viewport position (set once in CSS, no per-scroll
     math to drift); outside the portrait rect the top layer is transparent and
     the solid-black underlayer shows. The tagline sits ON the photo's top-right
     corner, never above it where the next grey name crosses it. */
  var rows = Array.prototype.slice.call(document.querySelectorAll('.wrow'));
  var progress = document.getElementById('workProgress');
  var list = document.getElementById('workList');
  var portraitImg = document.getElementById('workPortraitImg');
  var portraitTag = document.getElementById('workPortraitTag');
  var activePortrait = -1;
  function clearRows() {
    rows.forEach(function (r) { r.classList.remove('is-active'); });
    activePortrait = -1;
    if (list) list.classList.remove('has-active');
  }
  /* one row becomes active: shared by the pump fallback and the ScrollTrigger
     row triggers, so both drivers agree on what "active" means */
  function activateRow(row) {
    rows.forEach(function (r) { r.classList.toggle('is-active', r === row); });
    if (!row) { if (list) list.classList.remove('has-active'); activePortrait = -1; return; }
    var bi = rows.indexOf(row);
    if (bi !== activePortrait) {
      activePortrait = bi;
      var img = row.getAttribute('data-img');
      var tag = row.getAttribute('data-tag');
      if (portraitImg && img && portraitImg.getAttribute('src') !== img) {
        /* hide the stale photo while the new one loads; the load/error
           listener below restores it, so a slow fetch crossfades instead
           of showing the wrong dish (probe saw Designer Cakes still up
           at Bento Cakes on a fast scroll) */
        portraitImg.style.opacity = '0';
        portraitImg.src = img;
      }
      if (portraitTag && tag) portraitTag.textContent = tag;
    }
    if (list) list.classList.add('has-active');
  }
  if (portraitImg) {
    var showPortrait = function () { portraitImg.style.opacity = ''; };
    portraitImg.addEventListener('load', showPortrait);
    portraitImg.addEventListener('error', showPortrait);
  }
  function updateRows() { /* pump fallback: nearest row to viewport middle */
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
    activateRow(best);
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
    if (isGrid) { clearRows(); } else { updateRows(); if (hasMotion) ScrollTrigger.refresh(); }
  }
  btnList.addEventListener('click', function () { setView('list'); });
  btnGrid.addEventListener('click', function () { setView('grid'); });
  var allMenuBtn = document.getElementById('allMenuBtn');
  if (allMenuBtn) allMenuBtn.addEventListener('click', function () {
    setView('grid');
    smoothScrollTo(document.getElementById('menu'), false);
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
      smoothScrollTo(w, true);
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

  /* ---------- cookie banner : dismiss on Customise, Decline All or Accept All ---------- */
  var cookie = document.getElementById('cookie');
  function hideCookie() { if (cookie) cookie.classList.add('hide'); }
  var cA = document.getElementById('cookieAccept');
  var cD = document.getElementById('cookieDecline');
  var cC = document.getElementById('cookieCustomise');
  var cX = document.getElementById('cookieClose');
  if (cA) cA.addEventListener('click', hideCookie);
  if (cD) cD.addEventListener('click', hideCookie);
  if (cC) cC.addEventListener('click', hideCookie);
  if (cX) cX.addEventListener('click', hideCookie);

  /* ---------- fresh : first card flush left at rest ----------
     No code ever scrolls this track; reset once on load and the first time the
     section enters the viewport, so the opening state is always 3 full cards. */
  var freshTrack = document.getElementById('freshTrack');
  function resetFresh() { if (freshTrack) freshTrack.scrollLeft = 0; }
  resetFresh();
  /* Chrome restores a scroller's saved scrollLeft after navigation (the probe
     scrolled this track, then reloaded) — a parse-time reset is overwritten by
     that restoration, which is why the first card stayed clipped. Re-assert
     after load and on pageshow, both of which fire after restoration. The
     observer only resets the first time the section enters view, so it never
     fights the visitor's own scrolling. */
  var freshResetDone = false;
  function resetFreshOnce() {
    if (!freshResetDone) { resetFresh(); freshResetDone = true; }
  }
  function resetFreshAfterLoad() { resetFresh(); setTimeout(resetFresh, 800); }
  if (document.readyState === 'complete') { resetFreshAfterLoad(); }
  else { window.addEventListener('load', resetFreshAfterLoad); }
  window.addEventListener('pageshow', resetFresh);
  if (freshTrack && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) resetFreshOnce(); });
    }, { threshold: 0.05 });
    fo.observe(freshTrack);
  }

  /* ---------- MOTION SCENES : GSAP ScrollTrigger ----------
     One device per section, transform/opacity only, ease expo.out (the
     reference's cubic-bezier(0.19,1,0.22,1) family). Scrubs are ease:'none'
     so scroll and motion stay 1:1. No pinning: the sections flow as built. */
  function buildMotionScenes() {
    var EASE = 'expo.out';
    /* hero : video scales + drifts as you leave it, headline rises and fades */
    gsap.to('.hero-video', {
      scale: 1.15, yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-title', {
      y: -140, opacity: 0.15, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=45%', scrub: true }
    });
    /* intro : line-mask title rise, copy rises after it, photo clip-wipes up,
       giant B parallaxes */
    gsap.from('.intro-line', {
      yPercent: 112, duration: 1, ease: EASE, stagger: 0.09,
      scrollTrigger: { trigger: '.intro-title', start: 'top 82%', once: true }
    });
    gsap.from(['.intro-serif', '.intro-body', '.intro-inner .pill'], {
      y: 28, opacity: 0, duration: .9, ease: EASE, stagger: .1,
      scrollTrigger: { trigger: '.intro-title', start: 'top 78%', once: true }
    });
    gsap.fromTo('.intro-photo', { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: EASE,
      scrollTrigger: { trigger: '.intro-photo', start: 'top 85%', once: true }
    });
    gsap.fromTo('.intro-photo img', { scale: 1.22 }, {
      scale: 1, duration: 1.1, ease: EASE,
      scrollTrigger: { trigger: '.intro-photo', start: 'top 85%', once: true }
    });
    gsap.to('.intro-b', {
      yPercent: -24, ease: 'none',
      scrollTrigger: { trigger: '.intro', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    /* featured : stage photo slowly zooms as you scroll through it */
    gsap.fromTo('#featStageBg', { scale: 1.06 }, {
      scale: 1.16, ease: 'none',
      scrollTrigger: { trigger: '.featured', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    /* work list : one trigger per row drives the active row + portrait, one
       trigger drives the progress bar, the portrait photo breathes */
    rows.forEach(function (row) {
      ScrollTrigger.create({
        trigger: row, start: 'top 58%', end: 'bottom 42%',
        onToggle: function (self) { if (self.isActive) activateRow(row); }
      });
    });
    ScrollTrigger.create({
      trigger: '#workList', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) { if (progress) progress.style.width = (10 + self.progress * 90) + '%'; }
    });
    gsap.fromTo('#workPortraitImg', { scale: 1.08 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '#workList', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    /* fresh : title line-mask, cards rise in a stagger */
    gsap.from('.fresh-title', {
      yPercent: 112, duration: 1, ease: EASE,
      scrollTrigger: { trigger: '.fresh-title', start: 'top 88%', once: true }
    });
    gsap.from('.fcard', {
      y: 56, opacity: 0, duration: .9, ease: EASE, stagger: .08,
      scrollTrigger: { trigger: '.fresh-track', start: 'top 88%', once: true }
    });
    /* marquee : background slowly zooms, giant B drifts up */
    gsap.fromTo('.mq-bgs', { scale: 1.06 }, {
      scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.to('.mq-b', {
      y: -70, ease: 'none',
      scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    /* footer : wordmark slides left as you scroll through the footer,
       columns rise in */
    gsap.fromTo('#footWord', { xPercent: 0 }, {
      xPercent: -14, ease: 'none',
      scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
    gsap.from('.foot-cols > *', {
      y: 28, opacity: 0, duration: .9, ease: EASE, stagger: .1,
      scrollTrigger: { trigger: '.site-footer', start: 'top 82%', once: true }
    });
    /* cookie : slides up once the page has settled */
    gsap.from('#cookie', { y: 24, opacity: 0, duration: .7, ease: EASE, delay: 1.1 });
    /* layout shifts after load (fonts, images) move trigger positions */
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }

  /* ---------- scroll pump (rAF-throttled) — fallback only ----------
     With Lenis + ScrollTrigger live, the scenes above drive the rows and the
     footer. The pump runs only when the motion libraries are absent (or the
     scene build threw), so the page never has two drivers fighting. */
  if (hasMotion) {
    try { buildMotionScenes(); }
    catch (e) {
      hasMotion = false;
      try { ScrollTrigger.getAll().forEach(function (t) { t.kill(); }); } catch (e2) { /* ignore */ }
    }
  }
  if (!hasMotion) {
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
  }
})();
