/* IN-DASH — service sub-page animations (GSAP + ScrollTrigger + Lenis) */
/* Mirrors main.js boot/teardown so motion & feel match the homepage. */
(function () {
  var _clean = [], _poll, _tries = 0, ctx, lenis;

  function mount() {
    _poll = setInterval(function () {
      _tries++;
      if (window.gsap && window.ScrollTrigger) { clearInterval(_poll); boot(); }
      else if (_tries > 200) { clearInterval(_poll); }
    }, 50);
  }

  function boot() {
    var root = document.querySelector('.idx');
    if (!root) return;
    root.querySelectorAll('video').forEach(function (v) {
      v.muted = true; v.setAttribute('muted', '');
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var live = window.innerHeight < 1600 && !reduce;
    if (!live) return;
    var html = document.documentElement;
    html.classList.add('live');
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    if (window.Lenis && !window.matchMedia('(pointer: coarse)').matches) {
      lenis = new window.Lenis({ lerp: 0.09, anchors: true });
      lenis.on('scroll', ST.update);
      var raf = function (t) { lenis.raf(t * 1000); };
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      _clean.push(function () { gsap.ticker.remove(raf); });
    }
    requestAnimationFrame(function () {
      ctx = gsap.context(function () { build(root, gsap, ST); }, root);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
      setTimeout(function () { ST.refresh(); }, 800);
    });
  }

  function build(root, gsap, ST) {
    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return gsap.utils.toArray(root.querySelectorAll(s)); };

    /* nav: progress bar + hide on scroll down (same behaviour as homepage) */
    gsap.to('.nav-prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    var navHidden = false;
    ST.create({ start: 120, end: 'max', onUpdate: function (s) {
      var hide = s.direction === 1;
      if (hide !== navHidden) { navHidden = hide; gsap.to('.nav', { yPercent: hide ? -100 : 0, duration: 0.45, ease: 'power3.out', overwrite: true }); }
    }, onLeaveBack: function () { navHidden = false; gsap.to('.nav', { yPercent: 0, duration: 0.45, overwrite: true }); } });
    gsap.set('.fab', { autoAlpha: 0, scale: 0.6 });
    ST.create({ trigger: '.sp-hero', start: 'bottom 70%', onEnter: function () { gsap.to('.fab', { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }); }, onLeaveBack: function () { gsap.to('.fab', { autoAlpha: 0, scale: 0.6, duration: 0.3 }); } });

    /* hero intro */
    var htl = gsap.timeline({ delay: 0.1 });
    htl.from('.nav-in', { yPercent: -100, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0)
      .from('.sp-hero .crumbs', { y: 16, opacity: 0, duration: 0.6 }, 0.15)
      .from('.sp-hero .eyebrow', { y: 20, opacity: 0, duration: 0.6 }, 0.25)
      .from('.sp-h1', { yPercent: 16, opacity: 0, skewY: 3, duration: 0.9, ease: 'power3.out' }, 0.3)
      .from('.sp-lead', { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.5)
      .from('.sp-hero .btns > *', { y: 24, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, 0.6)
      .fromTo('.sp-hero-media', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.out' }, 0.35)
      .from('.sp-hero-hex', { scale: 0.4, opacity: 0, rotate: -60, duration: 1.1, ease: 'expo.out' }, 0.7);

    /* media parallax wells */
    qa('.sp .media').forEach(function (m) {
      var inner = m.querySelector('.media-in');
      if (!inner) return;
      gsap.fromTo(inner, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* generic reveal-on-scroll */
    qa('[data-reveal]').forEach(function (el) {
      var kids = el.children.length ? el.children : [el];
      gsap.from(kids, { y: 60, opacity: 0, stagger: 0.09, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 82%' } });
    });

    /* FAQ: smooth open/close + single-open accordion */
    qa('.faq-item').forEach(function (item) {
      var body = item.querySelector('.faq-a');
      var sum = item.querySelector('summary');
      if (!body || !sum) return;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        var isOpen = item.hasAttribute('open');
        if (!isOpen) {
          qa('.faq-item').forEach(function (o) {
            if (o !== item && o.hasAttribute('open')) {
              var ob = o.querySelector('.faq-a');
              gsap.to(ob, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: function () { o.removeAttribute('open'); gsap.set(ob, { height: 'auto' }); } });
            }
          });
          item.setAttribute('open', '');
          gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power2.out' });
        } else {
          gsap.to(body, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: function () { item.removeAttribute('open'); gsap.set(body, { height: 'auto' }); } });
        }
      });
    });

    /* magnetic buttons */
    if (!window.matchMedia('(pointer: coarse)').matches) {
      qa('.magnet').forEach(function (el) {
        var xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        var yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        var mv = function (e) { var r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * 0.3); yTo((e.clientY - (r.top + r.height / 2)) * 0.4); };
        var lv = function () { xTo(0); yTo(0); };
        el.addEventListener('mousemove', mv); el.addEventListener('mouseleave', lv);
        _clean.push(function () { el.removeEventListener('mousemove', mv); el.removeEventListener('mouseleave', lv); });
      });
    }
  }

  window.addEventListener('DOMContentLoaded', mount);
})();
