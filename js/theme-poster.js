/* VERSION A: POSTER cover. Sizes the name, keeps your face clear of all text,
   and adds a light parallax (pointer + scroll). */
(() => {
  const hero = document.querySelector(".hero.pst");
  if (!hero) return;
  const name = hero.querySelector(".pst__name");
  const lines = name ? [...name.querySelectorAll(".pst__l > span")] : [];
  const me = hero.querySelector(".pst__me");
  const foot = hero.querySelector(".pst__foot");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ASPECT = 882 / 1600; // cut-out height / width

  function layout() {
    if (!name) return; // covers without the giant name size their own text (cover-b.js)
    const W = name.clientWidth, H = hero.clientHeight, mobile = innerWidth <= 800;
    // 1. both lines share one size: as wide as the page allows, capped by height
    name.style.fontSize = "100px";
    const widest = Math.max(...lines.map((s) => s.getBoundingClientRect().width)) || 1;
    const maxByH = (H * (mobile ? 0.3 : 0.6)) / (2 * 0.8);
    name.style.fontSize = Math.min((100 * W) / widest * 0.99, maxByH).toFixed(1) + "px";

    // 2. phones: tagline goes under the name, and you are sized so your head starts below it
    me.style.width = "";
    if (mobile) {
      const nameBottom = name.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
      foot.style.setProperty("--pst-line-top", nameBottom + 14 + "px");
      const lineBottom = nameBottom + 14 + foot.offsetHeight;
      const room = H - lineBottom - 16;
      me.style.width = Math.max(Math.min(room / ASPECT, innerWidth * 2.6), innerWidth * 1.2) + "px";
    }
  }
  layout();
  if (document.fonts) document.fonts.ready.then(layout);
  addEventListener("vvn:hero", layout);
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(layout, 120); });

  // the nav keeps the cover's look (no dark bar) until the cover has fully scrolled past it
  const nav = document.querySelector(".nav");
  const onCover = () => { if (nav) nav.classList.toggle("on-cover", hero.getBoundingClientRect().bottom > nav.offsetHeight); };
  addEventListener("scroll", onCover, { passive: true }); addEventListener("resize", onCover); onCover();

  // ---------- Selected Work: each print flies in and sticks as it enters the wall ----------
  const wallTrack = document.querySelector(".ww__track"), wallStage = document.querySelector(".ww__stage");
  if (wallTrack && wallStage) {
    const ROT = [-1.6, 1.2, -0.7, 2.1, -2.3, 0.6, 1.8, -1.1, 2.6, -0.4, 1.4, -1.9];
    const TX = [-6, 4, -2, 7, -8, 2, 5, -4, 0, 8, -5, 3]; // tape sits a touch off-centre, differently on each
    const TR = [-1.8, 1.2, -0.6, 2.2, -2.4, 0.8, 1.6, -1.2, 2.6, -0.4, 1.9, -2.1];
    let tiles = [];
    // the same piece gets the same angle and tape in every copy of the loop
    const dress = (el) => { const i = +el.dataset.i || 0; el.style.setProperty("--rot", ROT[i % ROT.length] + "deg"); el.style.setProperty("--tx", TX[(i * 5) % TX.length] + "%"); el.style.setProperty("--tr", TR[(i * 7) % TR.length] + "deg"); };
    const unstick = (el) => { el._stuck = false; el.classList.remove("is-stuck"); if (!reduce) el.classList.add("is-wait"); };
    const refresh = () => { tiles = [...wallTrack.querySelectorAll(".ww__tile")]; tiles.forEach((el) => { dress(el); if (reduce) { el._stuck = true; el.classList.add("is-stuck"); } else unstick(el); }); };
    new MutationObserver(refresh).observe(wallTrack, { childList: true }); refresh();

    function stick(el, delay) {
      el._stuck = true; el._fly = true;
      const r = parseFloat(el.style.getPropertyValue("--rot")) || 0;
      const s = wallStage.getBoundingClientRect();
      const dir = el.getBoundingClientRect().left > s.left + s.width / 2 ? 1 : -1; // fly in from the side it enters on
      const dx = dir * (28 + Math.random() * 30), dy = -(25 + Math.random() * 45), spin = dir * (10 + Math.random() * 14);
      el.classList.remove("is-wait");
      const a = el.animate([
        { opacity: 0, transform: `translate(${dx}%, ${dy}%) rotate(${r + spin}deg) scale(1.35)`, boxShadow: "0 4cqw 6cqw rgba(0,0,0,.3)" },
        { opacity: 1, offset: 0.45 },
        { transform: `translate(0, 0) rotate(${r - dir * 1.2}deg) scale(0.885)`, boxShadow: "0 0.25cqw 0.5cqw rgba(0,0,0,.6)", offset: 0.78 },
        { opacity: 1, transform: `rotate(${r}deg) scale(0.92)`, boxShadow: "0 0.7cqw 1.4cqw rgba(0,0,0,.55)" },
      ], { duration: 820, delay, easing: "cubic-bezier(.3,.7,.2,1)", fill: "backwards" });
      a.finished.then(() => { el._fly = false; if (el._stuck) el.classList.add("is-stuck"); }, () => { el._fly = false; });
    }

    let wallSeen = false;
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { wallSeen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(wallStage);
    else wallSeen = true;
    if (!reduce) (function paste() {
      requestAnimationFrame(paste);
      if ((paste.n = (paste.n || 0) + 1) % 5) return;
      if (!wallSeen || document.documentElement.classList.contains("wlb-lock")) return;
      const s = wallStage.getBoundingClientRect(); let n = 0;
      for (const el of tiles) {
        const b = el.getBoundingClientRect();
        if (!el._stuck) { if (b.left < s.right - s.width * 0.015 && b.right > s.left + s.width * 0.015) stick(el, Math.min(n++ * 55, 1100)); }
        else if (!el._fly && (b.right < s.left - 20 || b.left > s.right + 20)) unstick(el); // off-screen: it gets pasted again next time round
      }
    })();
  }

  // the halo: letters ride the paper ribbon one by one. They read normally at the front, get squeezed as
  // they turn the side, flip over at the twist, and come back along the back upside down (one-sided ribbon).
  let heroSeen = true;
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { heroSeen = es[0].isIntersecting; }).observe(hero);
  const fig = hero.querySelector(".pst__fig[data-ring]");
  if (fig) {
    const G = JSON.parse(fig.dataset.ring);
    const cvF = hero.querySelector(".pst__txt--front"), cvB = hero.querySelector(".pst__txt--back");
    const cF = cvF.getContext("2d"), cB = cvB.getContext("2d");
    const TEXT = "I’M IN THE BUSINESS OF MAKING BRANDS IMPOSSIBLE TO IGNORE • BRAND STRATEGY • VISUAL IDENTITY • ART DIRECTION • CAMPAIGNS • SOCIAL & CONTENT DESIGN • CREATIVE DIRECTION • 5+ YEARS • 300+ PROJECTS • 5,000+ CREATIVE ASSETS • ";
    const a = (G.tilt * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const P = 2 * Math.PI * G.R;
    const MX = 120, MY = 90;                                              // must match .pst__txt in theme-poster.css
    let base = G.font * 0.35;
    // the ribbon's width direction on screen: same maths as across() in tools/build-versions.js (keep in step)
    const across = (t) => {
      const sn = Math.sin(t), cs = Math.cos(t), s = sn >= 0 ? 1 : -1;
      const tx = -G.R * sn, ty = G.ry * cs, Tx = tx * ca - ty * sa, Ty = tx * sa + ty * ca, tl = Math.hypot(Tx, Ty);
      const w = 0;                                                       // keep in step with build-versions.js
      const vx = (1 - w) * s * sa + w * (-Ty / tl), vy = (1 - w) * s * -ca + w * (Tx / tl), vl = Math.hypot(vx, vy);
      const mag = Math.max(Math.abs(Math.tanh(sn / G.tw) / Math.tanh(1 / G.tw)), G.cmin) * (1 + G.k * sn);
      return [(vx / vl) * mag, (vy / vl) * mag];
    };
    // "text length" along the loop: round the sides each letter keeps at least vmin of its width instead of being squeezed thin
    const N = 4096, TH = new Float64Array(N + 1), U = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) {
      const th = (2 * Math.PI * i) / N, t = Math.PI - th, ts = Math.hypot(Math.sin(t), (G.ry / G.R) * Math.cos(t));
      TH[i] = th; U[i] = U[i - 1] + (G.R * (2 * Math.PI / N) * ts) / Math.max(ts, G.vmin);
    }
    const PU = U[N];
    const at = (u) => { u = ((u % PU) + PU) % PU; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (U[m] <= u) lo = m; else hi = m; } return Math.PI - (TH[lo] + ((u - U[lo]) / (U[hi] - U[lo])) * (TH[hi] - TH[lo])); };
    const STITCHES = Math.round(PU / 34), STEP = PU / STITCHES;            // evenly spaced marks along the strip
    let glyphs = [], s0 = 0, scale = 1, font = "", colour = "";
    const size = () => {                                               // canvas pixels = its size on screen × screen sharpness
      const w = cvF.clientWidth || 1840, dpr = Math.min(devicePixelRatio || 1, 2);   // the canvas reaches past the photo (MX, MY) so letters can follow the ribbon round its ends
      const W = Math.round(w * dpr), H = Math.round((w * dpr * (882 + 2 * MY)) / (1600 + 2 * MX));
      for (const c of [cvF, cvB]) if (c.width !== W) { c.width = W; c.height = H; }
      scale = W / (1600 + 2 * MX);
    };
    const build = () => {
      const cs = getComputedStyle(cvF);
      font = "900 " + G.font + "px " + getComputedStyle(document.documentElement).getPropertyValue("--fd").trim();
      colour = cs.color;
      cF.font = font;
      const width = {};
      for (const ch of new Set(TEXT)) width[ch] = cF.measureText(ch).width;
      let L = [...TEXT].reduce((s, ch) => s + width[ch] + G.ls, 0);
      const fit = Math.min(1, (PU * 0.97) / L);                          // the whole sentence always fits once round, at normal spacing
      if (fit < 1) {
        const size = G.font * fit;
        font = "900 " + size.toFixed(1) + "px " + getComputedStyle(document.documentElement).getPropertyValue("--fd").trim();
        cF.font = font;
        for (const ch in width) width[ch] = cF.measureText(ch).width;
        L = [...TEXT].reduce((s, ch) => s + width[ch] + G.ls, 0);
      }
      base = parseFloat(font.slice(4)) * 0.35;
      const n = Math.max(1, Math.round(PU / L)), extra = (PU - n * L) / (n * TEXT.length); // the sentence fits the loop exactly
      glyphs = []; let s = 0;
      for (let k = 0; k < n; k++) for (const ch of TEXT) {
        const adv = width[ch] + G.ls + extra;
        if (ch !== " ") glyphs.push({ ch, s: s + adv / 2, w: width[ch] });
        s += adv;
      }
      size(); place();
    };
    const place = () => {
      for (const c of [cF, cB]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.font = font; c.fillStyle = colour; }
      for (const g of glyphs) {
        const t = at(s0 + g.s);                                               // start at the left side, run along the front
        const sn = Math.sin(t), cs = Math.cos(t), p = 1 + G.k * sn;
        const ts = Math.hypot(sn, (G.ry / G.R) * cs), wide = Math.max(ts, G.vmin) / ts;
        const x0 = G.R * cs, y0 = G.ry * sn;
        const cx = G.cx + x0 * ca - y0 * sa, cy = G.cy + x0 * sa + y0 * ca;   // where on the ribbon
        let Xx = sn, Xy = -(G.ry / G.R) * cs; [Xx, Xy] = [(Xx * ca - Xy * sa) * p * wide, (Xx * sa + Xy * ca) * p * wide]; // along the ribbon
        const [Vx, Vy] = across(t), Dx = -Vx, Dy = -Vy;                       // across the ribbon (letters' "down")
        const ox = cx - Xx * (g.w / 2) + Dx * base, oy = cy - Xy * (g.w / 2) + Dy * base;
        const ctx = sn >= 0 ? cF : cB;
        ctx.setTransform(Xx * scale, Xy * scale, Dx * scale, Dy * scale, (ox + MX) * scale, (oy + MY) * scale);
        ctx.fillText(g.ch, 0, 0);
      }
      // stitches along both edges travel with the words, so the whole strip is seen to run round you
      for (let k = 0; k < STITCHES; k++) {
        const t = at(s0 + k * STEP);
        const sn = Math.sin(t), cs = Math.cos(t), p = 1 + G.k * sn;
        const x0 = G.R * cs, y0 = G.ry * sn;
        const cx = G.cx + x0 * ca - y0 * sa, cy = G.cy + x0 * sa + y0 * ca;
        let Xx = sn, Xy = -(G.ry / G.R) * cs; [Xx, Xy] = [(Xx * ca - Xy * sa) * p, (Xx * sa + Xy * ca) * p];
        const [Vx, Vy] = across(t), Dx = -Vx, Dy = -Vy;
        const ctx = sn >= 0 ? cF : cB;
        ctx.globalAlpha = 0.55;
        ctx.setTransform(Xx * scale, Xy * scale, Dx * scale, Dy * scale, (cx + MX) * scale, (cy + MY) * scale);
        ctx.fillRect(-7, -G.h * 0.8 - 1.5, 14, 3); ctx.fillRect(-7, G.h * 0.8 - 1.5, 14, 3);
      }
      cF.globalAlpha = cB.globalAlpha = 1;
    };
    addEventListener("resize", () => { size(); place(); });
    build();
    if (document.fonts) document.fonts.ready.then(build);
    if (!reduce) {
      let last = performance.now();
      (function turn(now) {
        requestAnimationFrame(turn);
        if (now - last < 32 || !heroSeen) return;                    // ~30 fps, and only while you can see it
        const dt = Math.min(now - last, 64); last = now;
        s0 -= dt * 0.07; place();                                     // front slides right→left, so new words arrive on the right and read left→right
      })(last);
    }
  }


  if (reduce) return;


  // Selected Work: the wall keeps its own pace, speeds up while you scroll down
  // and runs backwards for a moment when you scroll up
  const track = document.querySelector(".ww__track");
  if (track && track.getAnimations) {
    let last = scrollY, boost = 0;
    addEventListener("scroll", () => { const d = scrollY - last; last = scrollY; boost = Math.max(-6, Math.min(8, boost + d * 0.04)); }, { passive: true });
    (function spin() {
      requestAnimationFrame(spin);
      const a = track.getAnimations()[0]; if (!a) return;
      boost *= 0.92;
      const rate = 1 + boost;
      if (Math.abs(a.playbackRate - rate) > 0.01) a.updatePlaybackRate ? a.updatePlaybackRate(rate) : (a.playbackRate = rate);
    })();
  }

  // pointer parallax: name drifts against you, which sells the depth
  let tx = 0, ty = 0, x = 0, y = 0;
  hero.addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
  hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
  let sy = 0;
  addEventListener("scroll", () => { sy = Math.min(scrollY, innerHeight); }, { passive: true });
  (function f() {
    requestAnimationFrame(f);
    if (scrollY > innerHeight * 1.2) return;
    if (Math.abs(tx - x) + Math.abs(ty - y) < 0.0005 && sy === f.sy) return;      // nothing changed: skip
    f.sy = sy;
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    if (name) name.style.transform = `translate3d(${(-x * 22).toFixed(2)}px, ${(-y * 10 + sy * 0.35).toFixed(2)}px, 0)`;
    me.style.translate = `${(x * 12).toFixed(2)}px 0px`; // sideways only: you stay planted on the bottom edge
  })();
})();
