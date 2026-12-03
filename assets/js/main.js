/* IN-DASH — scroll animations (GSAP + ScrollTrigger + Lenis) */
class DCLogic { constructor() { this.props = {}; } }
class Component extends DCLogic {
  componentDidMount() {
    this._clean = [];
    this._tries = 0;
    this._poll = setInterval(() => {
      this._tries++;
      if (window.gsap && window.ScrollTrigger) { clearInterval(this._poll); this.boot(); }
      else if (this._tries > 200) { clearInterval(this._poll); }
    }, 50);
  }
  componentWillUnmount() {
    clearInterval(this._poll);
    this._clean.forEach((f) => { try { f(); } catch (e) {} });
    if (this.ctx) this.ctx.revert();
    if (this.lenis) this.lenis.destroy();
    document.documentElement.classList.remove('live');
  }
  boot() {
    const root = document.querySelector('.idx');
    if (!root) return;
    root.querySelectorAll('video').forEach((v) => { v.muted = true; v.setAttribute('muted', ''); const p = v.play(); if (p && p.catch) p.catch(() => {}); });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const live = window.innerHeight < 1600 && !reduce && this.props.motion !== false;
    if (!live) return;
    const html = document.documentElement;
    html.classList.add('live');
    const gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    if (window.Lenis && !window.matchMedia('(pointer: coarse)').matches) {
      this.lenis = new window.Lenis({ lerp: 0.09, anchors: true });
      this.lenis.on('scroll', ST.update);
      const raf = (t) => this.lenis.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      this._clean.push(() => gsap.ticker.remove(raf));
    }
    requestAnimationFrame(() => {
      this.ctx = gsap.context(() => this.build(root, gsap, ST), root);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
      setTimeout(() => ST.refresh(), 800);
    });
  }
  build(root, gsap, ST) {
    const q = (s) => root.querySelector(s);
    const qa = (s) => gsap.utils.toArray(root.querySelectorAll(s));
    const mm = gsap.matchMedia();

    /* ---------- intro: hex lights switch on like shop tubes ---------- */
    const intro = gsap.timeline({ delay: 0.15 });
    qa('.hxg').forEach((g) => {
      gsap.set(g, { opacity: 0 });
      const t = 0.1 + Math.random() * 1.2;
      intro.to(g, { keyframes: [
        { opacity: 0.9, duration: 0.04 }, { opacity: 0.08, duration: 0.07 },
        { opacity: 1, duration: 0.04 }, { opacity: 0.25, duration: 0.06 },
        { opacity: 1, duration: 0.12 }
      ] }, t);
    });
    const shine = () => gsap.fromTo('.hl-shine', { backgroundPosition: '130% 0' }, { backgroundPosition: '-30% 0', duration: 1.4, ease: 'power2.inOut' });
    intro.from('.hl-in', { xPercent: -40, opacity: 0, filter: 'blur(12px)', duration: 1.1, ease: 'expo.out' }, 0.55)
      .from('.hl-d', { xPercent: 40, opacity: 0, filter: 'blur(12px)', duration: 1.1, ease: 'expo.out' }, 0.55)
      .from('.hl-dash', { scale: 0, rotate: -180, transformOrigin: '29% 52%', duration: 0.9, ease: 'back.out(2.2)' }, 1.05)
      .add(shine, 1.35)
      .from('.hero-head .eyebrow', { opacity: 0, y: 16, duration: 0.7 }, 0.8)
      .from('.hexring', { scale: 0.4, opacity: 0, rotate: -60, duration: 1.2, ease: 'expo.out' }, 0.7)
      .from('.hexwin .media-in', { opacity: 0, duration: 1 }, 0.9)
      .from('.hero-sub > *', { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, 1.1)
      .from('.nav-in', { yPercent: -100, opacity: 0, duration: 0.9, ease: 'power3.out' }, 1.0)
      .from('.scroll-cue, .m-cue', { opacity: 0, duration: 0.6 }, 1.5);
    const shineLoop = gsap.delayedCall(6, function again() { shine(); shineLoop.restart(true); });

    /* ---------- hero: hexagon window opens on scroll ---------- */
    const win = q('.hexwin'), ring = q('.hexring');
    const hp = { p: 0 };
    const geo = () => {
      const w = win.clientWidth, h = win.clientHeight;
      return { w, h, cx: w / 2, cy: h * 0.6, r0: Math.min(w, h) * 0.17, r1: Math.hypot(w / 2, h * 0.6) / 0.866 + 20 };
    };
    const setHex = () => {
      const g = geo();
      const r = g.r0 + (g.r1 - g.r0) * hp.p;
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 180) * (60 * k - 90);
        pts.push((g.cx + r * Math.cos(a)).toFixed(1) + 'px ' + (g.cy + r * Math.sin(a)).toFixed(1) + 'px');
      }
      win.style.clipPath = 'polygon(' + pts.join(',') + ')';
      ring.style.width = ring.style.height = (g.r0 * 2) + 'px';
      ring.style.left = (g.cx - g.r0) + 'px';
      ring.style.top = (g.cy - g.r0) + 'px';
    };
    setHex();
    ST.addEventListener('refresh', setHex);
    this._clean.push(() => ST.removeEventListener('refresh', setHex));
    gsap.set('.hexwin .media-in', { scale: 1.45 });
    const htl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=170%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    htl.to(hp, { p: 1, duration: 1, ease: 'power2.inOut', onUpdate: setHex }, 0)
      .to('.hexwin .media-in', { scale: 1, duration: 1, ease: 'none' }, 0)
      .to('.hexring', { scale: 5, opacity: 0, rotate: 30, duration: 0.6, ease: 'power2.in' }, 0)
      .to('.hp-in', { xPercent: -70, yPercent: -40, rotate: -10, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0)
      .to('.hp-d', { xPercent: 60, yPercent: -40, rotate: 8, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0)
      .to('.hp-dash', { yPercent: 420, rotate: 160, transformOrigin: '29% 52%', opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.05)
      .to('.hero-head .eyebrow', { opacity: 0, y: -30, duration: 0.3 }, 0)
      .to('.ceiling', { yPercent: -30, scale: 1.3, opacity: 0, duration: 0.8, ease: 'power1.in' }, 0)
      .to('.horizon', { opacity: 0, duration: 0.4 }, 0)
      .to('.hero-sub', { y: -90, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
      .to('.scroll-cue, .m-cue', { opacity: 0, duration: 0.2 }, 0)
      .fromTo('.hero-overlay', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.7);

    /* ---------- nav: progress, hide on scroll down ---------- */
    gsap.to('.nav-prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    let navHidden = false;
    ST.create({ start: 120, end: 'max', onUpdate: (s) => {
      const hide = s.direction === 1;
      if (hide !== navHidden) { navHidden = hide; gsap.to('.nav', { yPercent: hide ? -100 : 0, duration: 0.45, ease: 'power3.out', overwrite: true }); }
    }, onLeaveBack: () => { navHidden = false; gsap.to('.nav', { yPercent: 0, duration: 0.45, overwrite: true }); } });
    gsap.set('.fab', { autoAlpha: 0, scale: 0.6 });
    ST.create({ trigger: '.hero', start: 'bottom 70%', onEnter: () => gsap.to('.fab', { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }), onLeaveBack: () => gsap.to('.fab', { autoAlpha: 0, scale: 0.6, duration: 0.3 }) });

    /* ---------- marquee driven by scroll velocity ---------- */
    mm.add('(min-width: 861px)', () => {
    const loops = qa('.mq-row').map((row, i) => {
      const inner = row.querySelector('.mq-inner');
      const tw = i % 2 === 0
        ? gsap.fromTo(inner, { xPercent: 0 }, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 })
        : gsap.fromTo(inner, { xPercent: -50 }, { xPercent: 0, duration: 32, ease: 'none', repeat: -1 });
      tw.totalTime(tw.duration() * 500);
      return tw;
    });
    let boost = 0, dir = 1;
    const skewTo = gsap.quickTo('.mq-skew', 'skewX', { duration: 0.5, ease: 'power3' });
    ST.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: (s) => {
      const v = s.getVelocity();
      boost = Math.min(Math.abs(v) / 220, 9); dir = s.direction;
      skewTo(gsap.utils.clamp(-10, 10, v / -260));
    } });
    const mqTick = () => { boost *= 0.93; loops.forEach((l) => l.timeScale(dir * (1 + boost))); if (Math.abs(boost) < 0.05) skewTo(0); };
    gsap.ticker.add(mqTick);
    return () => gsap.ticker.remove(mqTick);
    });

    /* ---------- manifesto: one statement at a time ---------- */
    mm.add('(min-width: 861px)', () => {
    const sc = qa('.mf-scene');
    gsap.set(sc, { autoAlpha: 0 });
    const reel = q('.mf-reel');
    const mtl = gsap.timeline({ scrollTrigger: { trigger: '.manifesto', start: 'top top', end: '+=360%', pin: true, scrub: 1 } });
    mtl.set(sc[0], { autoAlpha: 1 }, 0)
      .from(sc[0].querySelector('.mf-kicker'), { y: 40, opacity: 0, duration: 0.3 }, 0)
      .from(sc[0].querySelector('.mf-big'), { yPercent: 110, skewY: 6, duration: 0.5, ease: 'power3.out' }, 0.05)
      .to(sc[0].querySelector('.mf-big'), { yPercent: -110, skewY: -6, duration: 0.4, ease: 'power3.in' }, 0.9)
      .to(sc[0].querySelector('.mf-kicker'), { y: -40, opacity: 0, duration: 0.3 }, 0.9)
      .set(sc[0], { autoAlpha: 0 }, 1.3)
      .set(sc[1], { autoAlpha: 1 }, 1.3)
      .from(sc[1].querySelector('.mf-kicker'), { y: 40, opacity: 0, duration: 0.3 }, 1.3)
      .from(sc[1].querySelector('.mf-slot'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.4, ease: 'power3.out' }, 1.35)
      .to(reel, { yPercent: -25, duration: 0.35, ease: 'power3.inOut' }, 1.95)
      .to(reel, { yPercent: -50, duration: 0.35, ease: 'power3.inOut' }, 2.45)
      .to(reel, { yPercent: -75, duration: 0.35, ease: 'power3.inOut' }, 2.95)
      .to(sc[1], { yPercent: -30, opacity: 0, duration: 0.35, ease: 'power2.in' }, 3.5)
      .set(sc[1], { autoAlpha: 0 }, 3.85)
      .set(sc[2], { autoAlpha: 1 }, 3.85)
      .from(sc[2].querySelector('.mf-kicker'), { y: 40, opacity: 0, duration: 0.3 }, 3.85)
      .from(sc[2].querySelector('.mf-big'), { scale: 2.4, opacity: 0, filter: 'blur(18px)', duration: 0.6, ease: 'power3.out' }, 3.9)
      .from('.why-item', { y: 50, opacity: 0, stagger: 0.08, duration: 0.3, ease: 'power3.out' }, 4.45)
      .to({}, { duration: 0.5 }, 5);
    });

    /* ---------- pillars: pinned sideways track ---------- */
    const track = q('.p-track');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const hTween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.pillars', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    gsap.to('.p-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.pillars', start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true } });
    qa('.p-panel').forEach((p) => {
      const sub = { containerAnimation: hTween, trigger: p, start: 'left right', end: 'right left', scrub: true };
      const m = p.querySelector('.media-in');
      if (m) gsap.fromTo(m, { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: sub });
      gsap.fromTo(p.querySelector('.p-num'), { xPercent: 35 }, { xPercent: -35, ease: 'none', scrollTrigger: Object.assign({}, sub) });
      gsap.fromTo(p.querySelector('.p-media'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { containerAnimation: hTween, trigger: p, start: 'left 85%', end: 'left 25%', scrub: true } });
      gsap.from(p.querySelectorAll('.p-list li, .p-name, .p-body .eyebrow, .link-arrow'), { x: 90, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'power3.out', scrollTrigger: { containerAnimation: hTween, trigger: p, start: 'left 65%', toggleActions: 'play none none reverse' } });
    });

    /* ---------- services: cards stack on top of each other ---------- */
    gsap.from('.sv-head > *', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.sv-head', start: 'top 80%' } });
    const cards = qa('.svc');
    const stack = window.innerWidth > 860;
    cards.forEach((c, i) => {
      if (!stack) {
        gsap.from(c.querySelector('.svc-card'), { y: 60, opacity: 0, scale: 0.96, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
        return;
      }
      ST.create({ trigger: c, start: 'top top', endTrigger: '.svc-list', end: 'bottom bottom', pin: true, pinSpacing: false });
      const card = c.querySelector('.svc-card');
      if (i < cards.length - 1) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
        tl.to(card, { scale: 0.88, yPercent: -3, rotateX: 6, transformPerspective: 1200, ease: 'none' }, 0)
          .to(c.querySelector('.svc-shade'), { opacity: 0.7, ease: 'none' }, 0);
      }
      const m = c.querySelector('.media-in');
      if (m) gsap.fromTo(m, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
      gsap.from(c.querySelectorAll('.svc-mid > *, .svc-foot'), { y: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 55%', toggleActions: 'play none none reverse' } });
    });

    /* ---------- gallery: counter-moving columns ---------- */
    const gtl = gsap.timeline({ scrollTrigger: { trigger: '.gallery', start: 'top top', end: '+=160%', pin: true, scrub: 1 } });
    gtl.fromTo('.g-col.up', { yPercent: 14 }, { yPercent: -36, ease: 'none', duration: 1 }, 0)
      .fromTo('.g-col.down', { yPercent: -36 }, { yPercent: 14, ease: 'none', duration: 1 }, 0)
      .fromTo('.g-cols', { scale: 1.25, rotate: -9 }, { scale: 1, rotate: -4, ease: 'power1.out', duration: 1 }, 0)
      .from('.g-title', { scale: 1.8, opacity: 0, filter: 'blur(14px)', duration: 0.35, ease: 'power3.out' }, 0)
      .from('.g-center .eyebrow, .g-center .btn', { y: 30, opacity: 0, stagger: 0.05, duration: 0.2 }, 0.2);

    /* ---------- process: the little car drives the road ---------- */
    mm.add('(min-width: 861px)', () => {
      const steps = qa('.step');
      const ptl = gsap.timeline({ scrollTrigger: { trigger: '.process', start: 'top top', end: '+=150%', pin: true, scrub: 1 } });
      ptl.fromTo('.road-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, 0)
        .fromTo('.road-car', { left: '0%', marginLeft: 0 }, { left: '100%', marginLeft: -64, ease: 'none', duration: 1 }, 0);
      steps.forEach((s, i) => {
        const at = i * 0.25 + 0.02;
        ptl.fromTo(s.querySelector('.st-dot'), { backgroundColor: '#3a3b40', scale: 1 }, { backgroundColor: '#E10600', scale: 1.5, duration: 0.05 }, at)
          .fromTo(s.querySelector('.st-n'), { webkitTextStrokeColor: '#3a3b40' }, { webkitTextStrokeColor: '#E10600', duration: 0.08 }, at)
          .from(s.querySelectorAll('h3, p'), { y: 50, opacity: 0, stagger: 0.03, duration: 0.12 }, at);
      });
    });
    mm.add('(max-width: 860px)', () => {
      gsap.from('.step', { y: 50, opacity: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
    });
    if (window.innerWidth > 860) gsap.from('.pr-head > *', { y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.process', start: 'top 70%' } });

    /* ---------- contact ---------- */
    gsap.from('.ct-char > i', { yPercent: 110, stagger: 0.035, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top 85%', end: 'top 25%', scrub: 1 } });
    gsap.from('.ct-info > *, .ct-map', { y: 60, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.ct-grid', start: 'top 85%' } });

    /* ---------- section indicator ---------- */
    const secs = [['.hero', 'Inicio'], ['.manifesto', 'Quiénes somos'], ['.pillars', 'Pilares'], ['.services', 'Servicios'], ['.gallery', 'Trabajos'], ['.process', 'Proceso'], ['.contact', 'Contacto']];
    const siN = q('.si-n'), siT = q('.si-t');
    secs.forEach(([sel, label], i) => {
      ST.create({ trigger: sel, start: 'top center', end: 'bottom center', onToggle: (s) => {
        if (!s.isActive) return;
        siN.textContent = String(i + 1).padStart(2, '0');
        siT.textContent = label;
        gsap.fromTo([siN, siT], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
      } });
    });

    /* ---------- faq: reveal + smooth single-open accordion ---------- */
    if (q('.faq-home')) {
      gsap.from('.faq-head > *', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.faq-home', start: 'top 80%' } });
      gsap.from('.faq-item', { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
      qa('.faq-item').forEach((item) => {
        const body = item.querySelector('.faq-a');
        const sum = item.querySelector('summary');
        if (!body || !sum) return;
        sum.addEventListener('click', (e) => {
          e.preventDefault();
          if (!item.hasAttribute('open')) {
            qa('.faq-item').forEach((o) => {
              if (o !== item && o.hasAttribute('open')) {
                const ob = o.querySelector('.faq-a');
                gsap.to(ob, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => { o.removeAttribute('open'); gsap.set(ob, { height: 'auto' }); } });
              }
            });
            item.setAttribute('open', '');
            gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power2.out' });
          } else {
            gsap.to(body, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => { item.removeAttribute('open'); gsap.set(body, { height: 'auto' }); } });
          }
        });
      });
    }

    /* ---------- magnetic buttons ---------- */
    if (!window.matchMedia('(pointer: coarse)').matches) {
      qa('.magnet').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        const mv = (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * 0.3); yTo((e.clientY - (r.top + r.height / 2)) * 0.4); };
        const lv = () => { xTo(0); yTo(0); };
        el.addEventListener('mousemove', mv); el.addEventListener('mouseleave', lv);
        this._clean.push(() => { el.removeEventListener('mousemove', mv); el.removeEventListener('mouseleave', lv); });
      });
    }
  }
  renderVals() {
    return { accent: this.props.accent ?? '#E10600' };
  }
}

window.addEventListener('DOMContentLoaded', () => { new Component().componentDidMount(); });
