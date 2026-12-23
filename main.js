'use strict';

/* ============================================================
   GitLeb: shared site JS (loaded on every page)

   1. Environment gates
   2. Core behaviors (nav, menu, black/white switch, form, tracking,
      services index)
   3. Hero (chart lines, pointer-reactive mark)
   4. Liquid glass (edge refraction, Chromium only)

   Nothing here runs a perpetual animation loop: work happens on
   load, on resize, or in answer to the pointer.
============================================================ */

/* ── 1. Environment ── */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

// CSS only runs the hero entrance under body.js-motion, so a no-JS
// visit renders the finished page.
document.body.classList.add('js');
if (!REDUCED) document.body.classList.add('js-motion');

/* ── 2a. Active nav link ── */
(function setActiveNav() {
  const path = window.location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.getAttribute('data-nav').replace(/\.html$/, '') === path) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();

/* ── 2b. Mobile menu ── */
const mobileNav = document.getElementById('js-mobile-nav');
const hamburger = document.getElementById('js-hamburger');

if (hamburger && mobileNav) {
  const setOpen = (open) => {
    mobileNav.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  hamburger.addEventListener('click', () => setOpen(!mobileNav.classList.contains('open')));
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) { setOpen(false); hamburger.focus(); }
  });
  // The menu button disappears above 920px; make sure the sheet goes with it.
  window.addEventListener('resize', () => { if (window.innerWidth > 920) setOpen(false); }, { passive: true });
}

/* ── 2b. Black / white switch ──
   partials/head.html has already put data-theme on <html> from what this
   device remembers. Here the switch changes it, stores it, and keeps other
   open tabs and pages restored by the back button in step. */
(function initTheme() {
  const KEY = 'gitleb-theme';
  const root = document.documentElement;
  const btn = document.getElementById('js-theme');
  const bar = document.querySelector('meta[name="theme-color"]');
  if (!btn) return;

  const apply = (theme) => {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    btn.setAttribute('aria-checked', String(theme === 'dark'));
    if (bar) bar.content = theme === 'dark' ? '#07090E' : '#F1F4F9';
  };
  const stored = () => {
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; }
    catch (e) { return root.getAttribute('data-theme') || 'light'; }
  };

  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: lasts for this page */ }
    // One soft cross-fade of the whole page where the browser can do it.
    if (document.startViewTransition && !REDUCED) document.startViewTransition(() => apply(next));
    else apply(next);
  });
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) apply(stored()); });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(stored()); });
  btn.setAttribute('aria-checked', String(root.getAttribute('data-theme') === 'dark'));
})();

/* ── 2c. WhatsApp clicks: fire Pixel custom event ──
   Targets any wa.me / whatsapp.com link site-wide via trackCustom,
   so audiences and ad optimisation can use WhatsApp intent. */
document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp.com"]').forEach(el => {
  el.addEventListener('click', () => {
    if (window.fbq) { fbq('trackCustom', 'WhatsApp_Click'); }
  });
});

/* ── 2d. Contact form ──
   Posts JSON to /api/contact. Meta Pixel 'Lead' fires ONLY on a
   confirmed res.ok, which keeps ad attribution clean.

   TODO: build the /api/contact serverless endpoint (a function that
   emails inquiries@gitleb.dev via Resend / SendGrid / etc).
   Until that ships, the catch block falls back to opening the user's
   email client so the form stays usable. The fallback intentionally
   does NOT fire Lead: only confirmed backend success counts. */
const form = document.getElementById('contact-form');
if (form) {
  const submitBtn = document.getElementById('submit-btn');
  const idleLabel = submitBtn ? submitBtn.textContent : 'Send message';

  const setError = (field, on) => {
    const wrap = field.closest('.field-box');
    if (wrap) wrap.classList.toggle('invalid', on);
    field.setAttribute('aria-invalid', String(on));
  };
  const getSelectText = (sel) => sel && sel.value
    ? sel.options[sel.selectedIndex].text
    : '';
  const resetBtnLater = () => setTimeout(() => {
    if (!submitBtn) return;
    submitBtn.textContent = idleLabel;
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
  }, 3500);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('#cf-name');
    const email = form.querySelector('#cf-email');
    const message = form.querySelector('#cf-message');

    let ok = true;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    [name, email, message].forEach(f => {
      const empty = !f.value.trim();
      const bad = f === email ? (empty || !emailRe.test(email.value.trim())) : empty;
      setError(f, bad);
      if (bad) ok = false;
    });

    if (!ok) {
      form.querySelector('.field-box.invalid input, .field-box.invalid textarea')?.focus();
      return;
    }

    const company = form.querySelector('#cf-company');
    const service = form.querySelector('#cf-service');
    const budget = form.querySelector('#cf-budget');

    const formData = {
      name: name.value.trim(),
      email: email.value.trim(),
      company: company?.value.trim() || '',
      service: getSelectText(service),
      budget: getSelectText(budget),
      message: message.value.trim(),
    };

    if (submitBtn) {
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        // Meta Pixel Lead: fires only on confirmed success
        if (window.fbq) {
          window.fbq('track', 'Lead', {
            content_name: formData.service,
            content_category: formData.budget,
          });
        }
        if (submitBtn) {
          submitBtn.textContent = 'Message sent';
          submitBtn.style.opacity = '1';
        }
        form.reset();
        resetBtnLater();
        return;
      }
      throw new Error('Server returned ' + res.status);
    } catch (err) {
      // Fallback: open the user's email client. Lead does NOT fire here.
      const subject = `Project inquiry: ${formData.name}`;
      const bodyLines = [
        `Name: ${formData.name}`,
        `Email: ${formData.email}`,
        formData.company ? `Company: ${formData.company}` : null,
        formData.service ? `Service: ${formData.service}` : null,
        formData.budget ? `Budget: ${formData.budget}` : null,
        '',
        'Project details:',
        formData.message,
      ].filter(v => v !== null);
      const mailto = `mailto:inquiries@gitleb.dev?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      if (submitBtn) submitBtn.textContent = 'Opening your email…';
      window.location.href = mailto;

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.textContent = 'Email app opened';
          submitBtn.style.opacity = '1';
        }
        resetBtnLater();
      }, 1200);
    }
  });
}

/* ── 2e. Services index: mark the practice in view ── */
(function initServiceIndex() {
  const rail = document.querySelector('.svc-rail');
  if (!rail || !('IntersectionObserver' in window)) return;
  const links = new Map();
  rail.querySelectorAll('a[href^="#"]').forEach(a => links.set(a.getAttribute('href').slice(1), a));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.remove('current'));
      links.get(e.target.id)?.classList.add('current');
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  document.querySelectorAll('.svc[id]').forEach(s => io.observe(s));
})();

/* ── 2f. Project deck: on phones and tablets the stages are one swipeable
   row (see styles.css). The dots under it follow the card in view and jump
   to a card when tapped. On desktop the dots are hidden and this does nothing. ── */
(function initDeck() {
  const stack = document.querySelector('.stack');
  if (!stack) return;
  const stages = [...stack.querySelectorAll('.stage')];
  if (stages.length < 2) return;

  const dots = document.createElement('div');
  dots.className = 'deck-dots';
  const edge = () => parseFloat(getComputedStyle(stack).paddingLeft) || 0;
  const buttons = stages.map(stage => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Show ${stage.querySelector('.stage-name')?.textContent.trim() || 'project'}`);
    b.addEventListener('click', () => {
      stack.scrollTo({ left: stage.offsetLeft - edge(), behavior: REDUCED ? 'auto' : 'smooth' });
    });
    dots.appendChild(b);
    return b;
  });
  stack.after(dots);

  let queued = false;
  const mark = () => {
    queued = false;
    const max = stack.scrollWidth - stack.clientWidth;
    let current = 0;
    if (max > 0 && stack.scrollLeft >= max - 2) {
      current = stages.length - 1;
    } else {
      const at = stack.scrollLeft + edge();
      let best = Infinity;
      stages.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - at);
        if (d < best) { best = d; current = i; }
      });
    }
    buttons.forEach((b, i) => {
      b.classList.toggle('current', i === current);
      if (i === current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  };
  // One frame per burst of scroll events, never a standing loop.
  stack.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(mark);
  }, { passive: true });
  mark();
})();

/* ============================================================
   3. HERO
============================================================ */

/* Chart lines behind the mark: gives the glass something to bend. */
(function drawChart() {
  const path = document.querySelector('.chart path');
  if (!path) return;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = n => n.toFixed(1);
  let d = '';
  for (let k = 0; k < 12; k++) {
    const R = 58 + k * 40;
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const r = R * (1 + .11 * Math.sin(2 * t + k * .32) + .06 * Math.sin(3 * t + 1.3 + k * .21) + .03 * Math.sin(5 * t + k * .5));
      pts.push([500 + r * Math.cos(t) * 1.12, 500 + r * Math.sin(t) * .94]);
    }
    const m0 = mid(pts[pts.length - 1], pts[0]);
    d += `M${f(m0[0])} ${f(m0[1])}`;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const m = mid(p, pts[(i + 1) % pts.length]);
      d += `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
    }
    d += 'Z';
  }
  path.setAttribute('d', d);
})();

/* The glass mark leans toward the pointer and carries a moving highlight. */
(function initMark() {
  const mark = document.getElementById('js-mark');
  if (!mark || REDUCED || !FINE_POINTER) return;
  const hero = mark.closest('.hero');
  let raf = 0, px = 0, py = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const apply = () => {
    raf = 0;
    const r = mark.getBoundingClientRect();
    const nx = (px - (r.left + r.width / 2)) / window.innerWidth;
    const ny = (py - (r.top + r.height / 2)) / window.innerHeight;
    mark.style.transform = `rotateY(${(nx * 12).toFixed(2)}deg) rotateX(${(-ny * 12).toFixed(2)}deg)`;
    mark.style.setProperty('--mx', `${clamp(((px - r.left) / r.width) * 100, -20, 120).toFixed(1)}%`);
    mark.style.setProperty('--my', `${clamp(((py - r.top) / r.height) * 100, -20, 120).toFixed(1)}%`);
  };
  hero.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    mark.style.transform = '';
    mark.style.setProperty('--mx', '28%');
    mark.style.setProperty('--my', '18%');
  });
})();

/* ============================================================
   4. LIQUID GLASS
   backdrop-filter can take an SVG filter in Chromium. For each
   [data-liquid] element we build a displacement map from its own
   shape (a blurred height field, then its gradient), so the
   backdrop bends at the rim the way a thick pane does. Other
   browsers keep the frosted fallback from styles.css.
============================================================ */
(function initLiquid() {
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  const isChromium = brands
    ? brands.some(b => /Chromium/i.test(b.brand))
    : /Chrome\//.test(navigator.userAgent);
  const targets = [...document.querySelectorAll('[data-liquid]')];
  if (!isChromium || !targets.length) return;

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  const defs = document.createElementNS(NS, 'defs');
  svg.appendChild(defs);
  document.body.appendChild(svg);

  const MARK_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='2.5 2.5 19 19' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round'><circle cx='7' cy='17' r='2.5'/><circle cx='17' cy='7' r='2.5'/><path d='M7 14.5V11a4 4 0 0 1 4-4h3.5'/></svg>";
  let markImg = null;
  const loadMark = () => new Promise(resolve => {
    if (markImg) return resolve(markImg);
    const img = new Image();
    img.onload = () => { markImg = img; resolve(img); };
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(MARK_SVG);
  });

  let seq = 0;
  const state = new WeakMap();

  // Turn the alpha of what is drawn on the canvas into a displacement map:
  // red carries the x offset, green the y offset, both pointing up the slope.
  const slopeMap = (canvas) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = canvas.width, h = canvas.height;
    const src = ctx.getImageData(0, 0, w, h).data;
    const at = (x, y) => src[((y < 0 ? 0 : y >= h ? h - 1 : y) * w + (x < 0 ? 0 : x >= w ? w - 1 : x)) * 4 + 3];
    const gx = new Float32Array(w * h), gy = new Float32Array(w * h);
    let max = 1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        gx[i] = at(x + 1, y) - at(x - 1, y);
        gy[i] = at(x, y + 1) - at(x, y - 1);
        const m = Math.hypot(gx[i], gy[i]);
        if (m > max) max = m;
      }
    }
    const out = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      out.data[i * 4]     = 128 + (gx[i] / max) * 127;
      out.data[i * 4 + 1] = 128 + (gy[i] / max) * 127;
      out.data[i * 4 + 2] = 128;
      out.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    // A light blur takes the 8-bit stepping out of the map, so thin lines
    // seen through the glass bend smoothly instead of breaking up.
    const soft = document.createElement('canvas');
    soft.width = w; soft.height = h;
    const sctx = soft.getContext('2d');
    sctx.fillStyle = 'rgb(128,128,128)';
    sctx.fillRect(0, 0, w, h);
    sctx.filter = 'blur(1.4px)';
    sctx.drawImage(canvas, 0, 0);
    return soft.toDataURL('image/png');
  };

  const build = async (el) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 8 || h < 8) return;
    const prev = state.get(el);
    if (prev && prev.w === w && prev.h === h) return;

    const isMark = el.dataset.liquid === 'mark';
    const bezel = isMark ? w * 0.05 : (parseFloat(el.dataset.liquid) || 20);
    const k = Math.min(1, 360 / Math.max(w, h));           // work on a small canvas
    const cw = Math.max(4, Math.round(w * k)), ch = Math.max(4, Math.round(h * k));
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';

    if (isMark) {
      const img = await loadMark();
      if (!img) return;
      ctx.filter = `blur(${(bezel * k * 0.55).toFixed(2)}px)`;
      ctx.drawImage(img, 0, 0, cw, ch);
    } else {
      const b = bezel * k;
      const radius = Math.max(0, Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, Math.min(w, h) / 2) * k - b / 2);
      ctx.filter = `blur(${(b / 3.2).toFixed(2)}px)`;
      ctx.beginPath();
      ctx.roundRect(b / 2, b / 2, cw - b, ch - b, radius);
      ctx.fill();
    }
    ctx.filter = 'none';
    const url = slopeMap(canvas);

    let entry = prev;
    if (!entry) {
      const id = `lg-${++seq}`;
      const filter = document.createElementNS(NS, 'filter');
      filter.setAttribute('id', id);
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      filter.setAttribute('x', '0'); filter.setAttribute('y', '0');
      filter.setAttribute('width', '100%'); filter.setAttribute('height', '100%');
      const image = document.createElementNS(NS, 'feImage');
      image.setAttribute('result', 'map');
      image.setAttribute('preserveAspectRatio', 'none');
      image.setAttribute('x', '0'); image.setAttribute('y', '0');
      const disp = document.createElementNS(NS, 'feDisplacementMap');
      disp.setAttribute('in', 'SourceGraphic');
      disp.setAttribute('in2', 'map');
      disp.setAttribute('xChannelSelector', 'R');
      disp.setAttribute('yChannelSelector', 'G');
      filter.append(image, disp);
      defs.appendChild(filter);
      entry = { id, image, disp };
    }
    entry.w = w; entry.h = h;
    entry.image.setAttribute('width', w);
    entry.image.setAttribute('height', h);
    entry.image.setAttribute('href', url);
    entry.disp.setAttribute('scale', (isMark ? w * 0.1 : bezel * 1.9).toFixed(1));
    state.set(el, entry);

    el.style.setProperty('--liquid', `url(#${entry.id})`);
    el.classList.add('is-liquid');
  };

  targets.forEach(build);

  if ('ResizeObserver' in window) {
    let timer = 0;
    const pending = new Set();
    const ro = new ResizeObserver(entries => {
      entries.forEach(e => pending.add(e.target));
      clearTimeout(timer);
      timer = setTimeout(() => { pending.forEach(build); pending.clear(); }, 160);
    });
    targets.forEach(t => ro.observe(t));
  }
})();
