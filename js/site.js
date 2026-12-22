/* =========================================================
   VISHNU — "Impossible" interactions
   No JS / no CDN = a complete static page. Everything here is extra.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof gsap !== "undefined";
  root.classList.add("has-js");
  if (!reduce) root.classList.add("motion");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- split headings into words + letters ---------- */
  $$(".split").forEach((el) => {
    let i = 0;
    el.innerHTML = el.textContent.split(" ").map((word) =>
      `<span class="w">${[...word].map((c) => `<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`
    ).join(" ");
  });

  /* ---------- rolling link/button labels ---------- */
  $$("[data-text]").forEach((el) => {
    const t = esc(el.dataset.text);
    el.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  });

  /* ---------- stat suffixes in the accent ---------- */
  $$("[data-count]").forEach((el) => {
    el.innerHTML = `<span class="n">${Number(el.dataset.count).toLocaleString("en-US")}</span><span class="sfx">${esc(el.dataset.suffix || "")}</span>`;
  });

  /* ---------- fit display lines to the full width ---------- */
  function fit() {
    $$(".fit").forEach((box) => {
      const w = box.clientWidth; if (!w) return;
      const lines = $$(".fl > span", box);
      const mode = box.dataset.fit;
      if (mode === "each") {
        lines.forEach((s) => {
          const fl = s.parentElement;
          fl.style.fontSize = "100px";
          fl.style.fontSize = Math.min(100 * w / s.getBoundingClientRect().width, 900) * 0.995 + "px";
        });
      } else {
        box.style.fontSize = "100px";
        const widest = Math.max(...lines.map((s) => s.getBoundingClientRect().width));
        box.style.fontSize = (100 * w / widest) * 0.995 + "px";
      }
    });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  let ft; addEventListener("resize", () => { clearTimeout(ft); ft = setTimeout(fit, 120); });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (typeof Lenis !== "undefined" && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.lenis = lenis;
    if (hasGsap) {
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    }
  }
  if (hasGsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);
  }

  /* ---------- menu ---------- */
  const toggle = $(".nav__toggle"), menu = $(".menu");
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle("is-open", open); toggle.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open)); menu.setAttribute("aria-hidden", String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  if (toggle) toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu && menu.classList.contains("is-open")) setMenu(false); });

  /* ---------- anchors ---------- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href"); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); setMenu(false);
    if (lenis) lenis.scrollTo(t, { duration: 1.6 }); else t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

  /* ---------- nav: solid after the hero, hides going down ---------- */
  const nav = $(".nav"), bar = $(".progress span");
  let lastY = scrollY;
  function onScroll() {
    const y = scrollY;
    if (nav) {
      nav.classList.toggle("is-solid", y > 40);
      nav.classList.toggle("is-hidden", y > innerHeight * 0.8 && y > lastY + 2 && !root.classList.contains("menu-open"));
      if (y < lastY - 2) nav.classList.remove("is-hidden");
    }
    if (bar) bar.style.transform = `scaleX(${Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
    lastY = y;
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- reveals ---------- */
  $$("[data-reveal]").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal"));
    const i = sibs.indexOf(el); if (i > 0) el.style.setProperty("--rd", Math.min(i, 6) * 90 + "ms");
  });
  const showAll = () => $$("[data-reveal], .split").forEach((el) => el.classList.add("is-in"));
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach((el) => io.observe(el));
    $$(".split").forEach((el) => { if (!el.closest(".hero")) io.observe(el); });
  } else showAll();

  /* ---------- count-up ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const n = $(".n", e.target), to = +e.target.dataset.count, t0 = performance.now();
      // lock the final width first, so the strip doesn't shuffle while the numbers count up
      n.textContent = to.toLocaleString("en-US"); n.style.display = "inline-block"; n.style.textAlign = "right"; n.style.minWidth = n.getBoundingClientRect().width + "px";
      const tick = (now) => { const p = Math.min(1, (now - t0) / 1600); n.textContent = Math.round(to * (1 - (1 - p) ** 4)).toLocaleString("en-US"); if (p < 1) requestAnimationFrame(tick); };
      n.textContent = "0"; requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => cio.observe(el));
  }

  /* ---------- loader → hero entrance ---------- */
  const loader = $(".loader");
  function heroIn() {
    root.classList.add("is-loaded");
    $$(".hero .split").forEach((el) => el.classList.add("is-in"));
    const bits = $$("[data-hero-in]");
    if (hasGsap && !reduce) gsap.to(bits, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.45 });
    else bits.forEach((b) => { b.style.opacity = 1; b.style.transform = "none"; });
    window.dispatchEvent(new Event("vvn:hero"));
  }
  let seen = false; try { seen = sessionStorage.getItem("vvn-seen") === "1"; sessionStorage.setItem("vvn-seen", "1"); } catch (_) {}
  if (!loader || !hasGsap || reduce) heroIn();
  else {
    const num = $(".loader__count b"), wipe = $(".loader__wipe"), c = { v: 0 };
    const loaded = new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r, { once: true })));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const tl = gsap.timeline({ paused: true });
    tl.to(c, { v: 100, duration: seen ? 0.5 : 1.6, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(c.v)).padStart(3, "0")) })
      .to(wipe, { yPercent: -101, duration: 0.7, ease: "power4.inOut" }, "+=0.1")
      .to(loader, { yPercent: -100, duration: 0.9, ease: "power4.inOut", onStart: () => { fit(); heroIn(); } }, "-=0.25")
      .set(loader, { display: "none" });
    Promise.all([loaded, fonts]).then(() => tl.play());
    setTimeout(() => tl.play(), 4000); // never hold the page hostage
  }

  /* ---------- crossing bands: drift, faster when you scroll ---------- */
  const bands = $$(".band__track");
  if (bands.length && !reduce) {
    bands.forEach((t) => { t.innerHTML += t.innerHTML; });
    const pos = bands.map(() => 0); let boost = 0, lastS = scrollY, halves = [], seen = true;
    const measure = () => { halves = bands.map((t) => t.scrollWidth / 2); };   // measured once, not every frame
    measure(); addEventListener("resize", measure); if (document.fonts) document.fonts.ready.then(measure);
    const wrap = bands[0].closest(".bands");
    if (wrap && "IntersectionObserver" in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; }).observe(wrap);
    const step = () => {
      requestAnimationFrame(step);
      const v = scrollY - lastS; lastS = scrollY;
      boost += (Math.max(-30, Math.min(30, v)) - boost) * 0.1;
      if (!seen) return;                                                         // off screen: do nothing
      bands.forEach((t, i) => {
        const half = halves[i] || 1, dir = i % 2 ? 1 : -1;
        pos[i] += dir * (0.6 + Math.abs(boost) * 0.5);
        if (pos[i] <= -half) pos[i] += half; if (pos[i] > 0) pos[i] -= half;
        t.style.transform = `translate3d(${pos[i].toFixed(1)}px,0,0)`;
      });
    };
    requestAnimationFrame(step);
  }

  /* ---------- process: pinned sideways scroll ---------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    const proc = $(".process"), pin = $(".process__pin"), track = $(".process__track"), pbar = $(".process__bar span");
    ScrollTrigger.matchMedia({
      "(min-width: 1001px)": () => {
        proc.classList.add("is-pinned");
        const tw = gsap.to(track, {
          x: () => -(track.scrollWidth - (pin.clientWidth - track.offsetLeft) + parseFloat(getComputedStyle(pin).paddingRight)),
          ease: "none",
          scrollTrigger: {
            trigger: proc, pin: pin, start: "top top", scrub: 0.8, invalidateOnRefresh: true,
            end: () => "+=" + Math.max(1, track.scrollWidth - (pin.clientWidth - track.offsetLeft)),
            onUpdate: (s) => { if (pbar) pbar.style.transform = `scaleX(${s.progress})`; },
          },
        });
        return () => { proc.classList.remove("is-pinned"); tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { x: 0 }); };
      },
    });
  }

  /* ---------- parallax on section titles ---------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    if (matchMedia("(min-width: 1001px)").matches) $$(".head__title").forEach((h) => gsap.fromTo(h, { xPercent: 0 }, { xPercent: -4, ease: "none",
      scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true } }));
    const abImg = $(".ab__img");
    if (abImg) gsap.fromTo(abImg, { yPercent: -6 }, { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".ab__frame", start: "top bottom", end: "bottom top", scrub: true } });
    const mark = $(".footer__mark");
    if (mark) gsap.from(mark, { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  /* ---------- cursor + magnetic ---------- */
  if (fine && !reduce) {
    root.classList.add("has-cursor");
    const cur = $(".cursor");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    let running = false;
    const loop = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.abs(mx - cx) + Math.abs(my - cy) > 0.3) requestAnimationFrame(loop); else running = false; // at rest: stop
    };
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; if (!running) { running = true; requestAnimationFrame(loop); } }, { passive: true });
    document.addEventListener("mouseover", (e) => { if (e.target.closest("a, button, .svc__row, .penrose")) cur.classList.add("is-hover"); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest("a, button, .svc__row, .penrose")) cur.classList.remove("is-hover"); });
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- hide images that fail to load (no inline onerror under the CSP) ---------- */
  document.addEventListener("error", (e) => {
    const t = e.target; if (t && t.tagName === "IMG" && t.hasAttribute("data-hide-on-error")) t.style.display = "none";
  }, true);
})();
