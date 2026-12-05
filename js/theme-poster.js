/* VERSION A: POSTER cover. Sizes the name, keeps your face clear of all text,
   and adds a light parallax (pointer + scroll). */
(() => {
  const hero = document.querySelector(".hero.pst");
  if (!hero) return;
  const name = hero.querySelector(".pst__name");
  const lines = [...name.querySelectorAll(".pst__l > span")];
  const me = hero.querySelector(".pst__me");
  const foot = hero.querySelector(".pst__foot");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ASPECT = 882 / 1600; // cut-out height / width

  function layout() {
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
      if (!wallSeen || document.documentElement.classList.contains("wlb-lock")) return;
      const s = wallStage.getBoundingClientRect(); let n = 0;
      for (const el of tiles) {
        const b = el.getBoundingClientRect();
        if (!el._stuck) { if (b.left < s.right - s.width * 0.015 && b.right > s.left + s.width * 0.015) stick(el, Math.min(n++ * 55, 1100)); }
        else if (!el._fly && (b.right < s.left - 20 || b.left > s.right + 20)) unstick(el); // off-screen: it gets pasted again next time round
      }
    })();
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
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    name.style.transform = `translate3d(${(-x * 22).toFixed(2)}px, ${(-y * 10 + sy * 0.35).toFixed(2)}px, 0)`;
    me.style.translate = `${(x * 12).toFixed(2)}px 0px`; // sideways only: you stay planted on the bottom edge
  })();
})();
