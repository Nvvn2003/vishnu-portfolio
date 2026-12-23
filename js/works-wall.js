/* ==========================================================================
   WORKS WALL (preview)
   One collage of work drifting left → right behind Vishnu.
   - Every tile keeps its design's real proportions, so nothing is cropped.
   - Tiles come in different sizes: the collage is built from "blocks",
     each block is a stack of strips, each strip holds 1–3 pieces side by
     side. A block's width is solved so its strips fill the wall's height
     exactly, which keeps the gaps thin and even everywhere.
   - Click any piece to expand it into a full preview.
   All sizes are in "units": the wall is 100 units tall, CSS turns units
   into real sizes per screen (see --u in the page styles).
   ========================================================================== */
(() => {
  const wall = document.getElementById("worksWall");
  if (!wall) return;

  /* ---- the work: w × h is the full-size file, the tile has the same shape ---- */
  const Q = (name, w, h, title, cat) => ({
    id: `quintet-${name}`, w, h, title: `QUINTET — ${title}`, cat,
    full: `assets/quintet/${name}.jpg`,
  });
  const G = (id, w, h, title, cat) => ({ id, w, h, title, cat, full: `assets/wall/full/${id}.jpg` });

  const WORKS = [
    // Leaf: South Indian restaurant, branding and menu system
    G("leaf-system", 2000, 1500, "Leaf — Restaurant Branding & Menu System", "Branding"),
    G("leaf-cover", 1400, 1980, "Leaf — Menu Cover", "Menu Design"),
    G("leaf-alacarte", 1400, 1980, "Leaf — À La Carte Menu", "Menu Design"),
    G("leaf-meals", 2000, 1486, "Leaf — Full Leaf Meal Menu", "Menu Design"),
    G("leaf-drinks", 840, 1980, "Leaf — Drinks Menu", "Menu Design"),
    G("leaf-bill", 1200, 1800, "Leaf — Bill Holder", "Print"),
    G("leaf-table-card", 1200, 1200, "Leaf — Table Card", "Print"),
    // Cutting Chai: tea packaging
    G("chai-adrak", 2000, 974, "Cutting Chai — Adrak (Ginger) Pack Label", "Packaging"),
    G("chai-range", 2000, 1493, "Cutting Chai — Tea Packaging Range", "Packaging"),
    G("chai-illustration", 1500, 2000, "Cutting Chai — Chai & Biscuit Illustration", "Illustration"),
    G("chai-elaichi", 2000, 974, "Cutting Chai — Elaichi (Cardamom) Pack Label", "Packaging"),
    G("chai-masala", 2000, 974, "Cutting Chai — Masala (Spiced) Pack Label", "Packaging"),
    // Istri Waala: truck-art poster for an ironing service, English and Hindi
    G("istri-poster-en", 1414, 2000, "Istri Waala — Ironing Service Poster", "Poster"),
    G("istri-street-en", 1493, 2000, "Istri Waala — Poster on the Street", "Poster"),
    G("istri-poster-hi", 1414, 2000, "Istri Waala — Ironing Service Poster (Hindi)", "Poster"),
    G("istri-street-hi", 1493, 2000, "Istri Waala — Hindi Poster on the Street", "Poster"),
    // QUINTET: five-elements perfume brand
    Q("keyvisual", 2000, 1116, "Five Elements Perfume Key Visual", "Key Visual"),
    Q("water", 1200, 1607, "Water Eau de Parfum, Lifestyle Shot", "Art Direction"),
    Q("earth", 1200, 1607, "Earth Eau de Parfum, Lifestyle Shot", "Art Direction"),
    Q("payday-vertical", 1100, 1971, "The Payday Ritual, Story Ad", "Campaign"),
    Q("lineup", 2000, 1116, "Eau de Parfum Bottle Line-up", "Packaging"),
    Q("wardrobe", 2000, 1116, "The Wardrobe, Perfume Gift Box", "Packaging"),
    Q("fire", 1200, 1607, "Fire Eau de Parfum, Lifestyle Shot", "Art Direction"),
    Q("air", 1200, 1607, "Air Eau de Parfum, Lifestyle Shot", "Art Direction"),
    Q("aether", 1200, 1607, "Aether Eau de Parfum, Lifestyle Shot", "Art Direction"),
    Q("payday-square", 1400, 1400, "The Payday Ritual, Feed Post", "Social"),
    Q("discovery", 1400, 1738, "Discovery Set Packaging", "Packaging"),
    // logo design
    G("home8aura-logo", 2000, 1342, "Home8Aura — Logo Design", "Logo"),
    G("poster-boy-ads", 2000, 1391, "Poster Boy Ads — Logo Design", "Logo"),
    G("ti-mockup", 2000, 1391, "Tanu's Interio — Logo Design", "Logo"),
    G("missamma", 2000, 1391, "Missamma — Andhra Restaurant Logo", "Logo"),
    // BrainBots: robotics education
    G("bb-building-mockup", 2000, 1500, "BrainBots — Logo on Building Signage", "Branding"),
    G("demo-invite", 1410, 2000, "BrainBots — Summer Robotics Program Poster", "Print"),
    G("bb-robotic-arm", 2000, 2000, "BrainBots — Robotic Arm Workshop Poster", "Poster"),
    // WWF: a self-started concept campaign, not client work (the posters say so in their small print)
    G("wwf-candle-earth", 1493, 2000, "WWF Concept Campaign — Make a Wish. Quickly.", "Concept Poster"),
    G("wwf-matchsticks", 1493, 2000, "WWF Concept Campaign — It Only Takes One", "Concept Poster"),
    G("wwf-hermit-crab", 1493, 2000, "WWF Concept Campaign — It's Not Fine", "Concept Poster"),
    G("wwf-melting-glacier", 1493, 2000, "WWF Concept Campaign — Melt Season", "Concept Poster"),
    G("wwf-forest-hourglass", 1493, 2000, "WWF Concept Campaign — Running Out", "Concept Poster"),
    G("wwf-moonlight", 1493, 2000, "WWF Concept Campaign — Night Shift, Earth Hour", "Concept Poster"),
    // social and content
    G("nuke-mars-thumbnail", 1672, 941, "Nuke Mars — Video Thumbnail", "Content"),
    G("atom-thumbnail", 1820, 1024, "BGMI Live — Stream Thumbnail", "Content"),
    G("ozone-thumbnail", 1920, 1080, "Ozone Is Live — Stream Thumbnail", "Content"),
    G("fish-aqua", 1080, 1080, "Aquarium Craze — Social Media Ad", "Social"),
  ];
  const byId = new Map(WORKS.map((w) => [w.id, w]));

  /* ---- project boards ----
     Every board reads in the same order: name + note, the HERO big underneath (product shot or
     strongest image), then the posters, then the details. You only say what sits beside what:
     row(...) = side by side at one height, col(...) = stacked at one width, HEAD = the name + note strip.
     The sizes are solved so every outer edge lines up. A board is 100 units tall. */
  const row = (...kids) => ({ kids, dir: "row" }), col = (...kids) => ({ kids, dir: "col" }), HEAD = { head: 20 }, SIDE = { side: 41 };   // SIDE = the name + note as a column on the left
  const BOARDS = [
    { name: "Leaf", kind: "Restaurant identity & menu system", note: "Branding and a full menu system for a South Indian meals restaurant.",
      grid: row(col(HEAD, "leaf-system"), col(row("leaf-cover", "leaf-alacarte", "leaf-drinks"), row("leaf-meals", "leaf-bill", "leaf-table-card"))) },
    { name: "Cutting Chai", kind: "Tea packaging", note: "Packaging for a three-flavour chai range: Adrak, Masala and Elaichi.",
      grid: row(col(HEAD, row("chai-range", "chai-illustration")), col("chai-adrak", "chai-masala", "chai-elaichi")) },
    { name: "Istri Waala", kind: "Street poster, English & Hindi", note: "A street poster for a neighbourhood ironing service, in two languages.",
      grid: row(col(HEAD, row("istri-street-en", "istri-poster-en")), col("istri-poster-hi", "istri-street-hi")) },
    { name: "QUINTET", kind: "Perfume brand, packaging & campaign", note: "A five-elements perfume brand: bottles, gift boxes, a campaign and lifestyle shoots.",
      grid: row(col(row(col(HEAD, "quintet-keyvisual"), "quintet-payday-vertical"), row("quintet-water", "quintet-earth", "quintet-fire", "quintet-air", "quintet-aether")),
        col("quintet-lineup", "quintet-wardrobe", row("quintet-discovery", "quintet-payday-square"))) },
    { name: "Identities", kind: "Logo design", note: "Logos for small businesses: interiors, food, homes and advertising.",
      grid: row(col(HEAD, "home8aura-logo"), col("poster-boy-ads", "ti-mockup", "missamma")) },
    { name: "BrainBots", kind: "Robotics education brand", note: "Signage, posters and workshops for a robotics brand.",
      grid: row(col(HEAD, "bb-robotic-arm"), col("bb-building-mockup", "demo-invite")) },
    { name: "WWF Concept Campaign", kind: "Environmental posters", note: "Six environmental posters. A self-started concept, not affiliated with WWF.",
      grid: row(SIDE, col(row("wwf-candle-earth", "wwf-matchsticks", "wwf-hermit-crab"), row("wwf-melting-glacier", "wwf-forest-hourglass", "wwf-moonlight"))) }, /* all six the same size (his rule) */
    { name: "Content", kind: "Thumbnails & social ads", note: "Video and stream thumbnails, plus a social ad for an aquarium studio.",
      grid: col({ head: 16 }, row(col("atom-thumbnail", "nuke-mars-thumbnail"), col("ozone-thumbnail", row("fish-aqua", { note: 0.702 })))) /* every thumbnail the same size (his rule): none is the hero */ },
  ];
  const EDGE = 5, GUT = 2.6, LEAN = [-0.6, 0.5, -0.4, 0.7, -0.5, 0.4];
  // each part's width is a straight line of its height (w = a*h + b), so any nesting can be solved exactly
  const line = (n) => {
    if (typeof n === "string") { const w = byId.get(n); return { a: w.w / w.h, b: 0 }; }
    if (n.side) return { a: 0, b: n.side };
    if (n.note) return { a: n.note, b: 0 };                                               // the note as a cell of the grid: width / height
    const gaps = GUT * (n.kids.length - 1);
    if (n.dir === "row") return n.kids.map(line).reduce((t, k) => ({ a: t.a + k.a, b: t.b + k.b }), { a: 0, b: gaps });
    let A = 0, B = -gaps;
    n.kids.forEach((k) => { if (k.head) B -= k.head; else { const l = line(k); A += 1 / l.a; B += l.b / l.a; } });
    return { a: 1 / A, b: B / A };
  };
  const place = (n, x, y, w, h, b) => {
    if (typeof n === "string") return b.pieces.push({ id: n, x, y, w, h, r: LEAN[b.pieces.length % LEAN.length], z: 1 });
    if (n.head) return (b.strip = { x, y, w, h });
    if (n.side) { b.side = true; b.strip = { x, y, w, h: 40 }; return (b.cell = { x: x + 0.6, y: y + 40, w: w - 3, h: 23 }); }
    if (n.note) return (b.cell = { x, y, w, h });
    n.kids.forEach((k) => {
      if (n.dir === "row") { const l = line(k), kw = l.a * h + l.b; place(k, x, y, kw, h, b); x += kw + GUT; }
      else { const l = k.head ? 0 : line(k), kh = k.head || (w - l.b) / l.a; place(k, x, y, w, kh, b); y += kh + GUT; }
    });
  };
  BOARDS.forEach((b) => {
    const l = line(b.grid), h = 100 - 2 * EDGE, w = l.a * h + l.b;
    b.pieces = []; b.w = +(w + 2 * EDGE).toFixed(2);
    place(b.grid, EDGE, EDGE, w, h, b);
    b.nw = Math.min(36, b.strip.w - b.name.length * 4.55 - 3);          // the note sits at the right end of the strip, clear of the name
  });
  /* phones: an open project is a full-screen page you scroll; each line is one row, full width */
  const PHONE = {
    "Leaf": [["leaf-system"], ["leaf-cover", "leaf-alacarte"], ["leaf-meals"], ["leaf-drinks", "leaf-bill", "leaf-table-card"]],
    "Cutting Chai": [["chai-range"], ["chai-adrak"], ["chai-masala"], ["chai-elaichi"], ["chai-illustration"]],
    "Istri Waala": [["istri-street-en"], ["istri-poster-en", "istri-poster-hi"], ["istri-street-hi"]],
    "QUINTET": [["quintet-keyvisual"], ["quintet-payday-vertical", "quintet-water"], ["quintet-lineup"], ["quintet-wardrobe"], ["quintet-earth", "quintet-fire"], ["quintet-air", "quintet-aether"], ["quintet-discovery", "quintet-payday-square"]],
    "Identities": [["home8aura-logo"], ["poster-boy-ads"], ["ti-mockup"], ["missamma"]],
    "BrainBots": [["bb-robotic-arm"], ["bb-building-mockup"], ["demo-invite"]],
    "WWF Concept Campaign": [["wwf-candle-earth", "wwf-matchsticks"], ["wwf-hermit-crab", "wwf-melting-glacier"], ["wwf-forest-hourglass", "wwf-moonlight"]],
    "Content": [["atom-thumbnail"], ["ozone-thumbnail"], ["nuke-mars-thumbnail"], ["fish-aqua"]],
  };
  /* how the projects sit together, by screen shape (names from BOARDS) */
  const ROWS = {
    wide: [["Leaf", "WWF Concept Campaign", "Content", "Istri Waala"], ["QUINTET", "Cutting Chai", "BrainBots", "Identities"]],
    square: [["Leaf", "Cutting Chai"], ["WWF Concept Campaign", "BrainBots", "Istri Waala"], ["QUINTET", "Identities", "Content"]],
    tall: [["QUINTET", "Istri Waala"], ["WWF Concept Campaign", "Identities"], ["Leaf", "Content"], ["Cutting Chai", "BrainBots"]],
  };
  /* each project's own colour, and the text colour that reads on it */
  const TONE = {
    "Leaf": ["#23513a", "#f3efe2"], "Cutting Chai": ["#14606a", "#fff3d6"], "Istri Waala": ["#a8272b", "#fff1d0"], "QUINTET": ["#2c3150", "#f1e9dc"],
    "Identities": ["#e9e2d2", "#17161a"], "BrainBots": ["#8ccaf5", "#0b1c3d"], "Content": ["#5a2cb8", "#ffffff"], "WWF Concept Campaign": ["#0d3b66", "#f2f7fb"],
  };
  /* ---- the backdrop behind each project: a plain gradient in its own brand colours (his rule: no shapes or patterns) ---- */
  const glow = (at, light, from, to) => `radial-gradient(120% 130% at ${at}, ${light} 0%, transparent 62%), linear-gradient(135deg, ${from}, ${to})`;
  const BACK = {
    "Leaf": glow("100% 0%", "#6fa544", "#1d5a3c", "#0b2a1c"),
    "Cutting Chai": glow("100% 100%", "#d98a2b", "#0f6470", "#0a3942"),
    "Istri Waala": glow("100% 100%", "#f0932b", "#b3202c", "#7d1230"),
    "QUINTET": glow("100% 100%", "#d58a63", "#1f2550", "#4a3566"),
    "Identities": glow("100% 100%", "#d9a273", "#f6f0e4", "#e6d6bd"),
    "BrainBots": glow("100% 100%", "#2f6fe0", "#c4e6ff", "#7dbcf5"),
    "WWF Concept Campaign": glow("100% 100%", "#f07a2a", "#0a2540", "#12507a"),
    "Content": glow("100% 100%", "#ff4f8b", "#4a1fb8", "#7a2bd0"),
  };
  const TILT = [-0.7, 0.5, 0.8, 0.6, -0.5, 0.7, -0.6, -0.8];

  // browsing order in the preview follows the boards as you see them
  const ORDER = BOARDS.flatMap((b) => b.pieces.map((pc) => byId.get(pc.id)));
  const ratio = (w) => w.w / w.h;
  const tileSrc = (w) => `assets/wall/tile/${w.id}.jpg`;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- the wall ----
     Every project is on screen at once. Hover one (tap on phones, Tab on a keyboard) and it
     grows out of its place to fill the screen; leave it and it drops back. */
  const stage = wall.querySelector(".ww__stage");
  const track = wall.querySelector(".ww__track");
  const head = wall.parentElement.querySelector(".head");
  const boards = BOARDS.map((b, k) => {
    const el = document.createElement("article");
    el.className = "ww__board" + (b.side ? " is-side" : "");
    el.style.setProperty("--tone", TONE[b.name][0]); el.style.backgroundImage = BACK[b.name]; el.style.setProperty("--on-tone", TONE[b.name][1]);
    const at = b.cell || { x: b.strip.x + b.strip.w - b.nw, y: 6, w: b.nw, h: 17 };
    el.style.setProperty("--nx", at.x); el.style.setProperty("--ny", at.y); el.style.setProperty("--nw", at.w); el.style.setProperty("--nh", at.h);
    el.style.setProperty("--kw", b.cell ? b.strip.w : b.strip.w - b.nw - 3);
    el.innerHTML = `<header class="ww__bhead"><h3 class="ww__bname">${b.name}</h3><p class="ww__bkind">${b.kind}</p></header><p class="ww__note">${b.note}</p>`;
    b.pieces.forEach((pc) => {
      const w = byId.get(pc.id), btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ww__tile";
      btn.dataset.i = String(ORDER.indexOf(w));
      btn.dataset.rot = String(pc.r);
      const put = { x: pc.x, y: pc.y, w: pc.w, h: pc.h };
      for (const key in put) btn.style.setProperty("--" + key, put[key].toFixed(3));
      btn.style.zIndex = String(pc.z + 1);
      btn.setAttribute("aria-label", `Open ${w.title}`);
      const img = document.createElement("img");
      img.src = tileSrc(w); img.width = w.w; img.height = w.h;
      img.alt = ""; img.decoding = "async"; img.draggable = false;
      btn.append(img);
      el.append(btn);
    });
    return { ...b, el, tilt: TILT[k % TILT.length], x: 0, y: 0, pw: 0, ph: 0 };
  });
  track.replaceChildren(...boards.map((b) => b.el));

  // the zoomed size: as big as the window allows. Boards are laid out at this size and shrunk to sit on the
  // wall, so a zoom ends at scale 1 with the picture already drawn: nothing is redrawn while it moves.
  const view = () => {
    const phone = innerWidth < 800, m = phone ? 8 : 16, navH = phone ? 70 : 84;
    return { m, navH, aw: document.documentElement.clientWidth - 2 * m, ah: innerHeight - navH - DOCK - 3 * m, fill: phone ? 1 : 0.86 };
  };
  const DOCK = 56;
  const small = () => innerWidth < 800 || innerHeight < 560;                            // phones, either way up
  let intent = 0, wanted = null, on = null, target = null, lastW = 0, lastH = 0;
  const rest = (b) => { b.el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.tilt}deg) scale(${1 / b.k})`; };

  function measure() {
    if (innerWidth === lastW && (Math.abs(innerHeight - lastH) < 120 || sheet.classList.contains("is-up"))) return;   // phone address bar sliding: ignore
    lastW = innerWidth; lastH = innerHeight;
    wanted = null; clearTimeout(intent); set(null);
    const cs = getComputedStyle(wall.parentElement), W = stage.clientWidth;
    const room = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - head.offsetHeight - parseFloat(getComputedStyle(head).marginBottom);
    const gap = Math.max(8, W * 0.011), shape = W / Math.max(room, 1);
    const rows = (shape > 1.5 ? ROWS.wide : shape > 0.85 ? ROWS.square : ROWS.tall).map((r) => r.map((n) => boards.find((b) => b.name === n)));
    const tall = (w) => rows.reduce((h, r) => h + (w - gap * (r.length - 1)) / r.reduce((a, b) => a + b.w / 100, 0), gap * (rows.length - 1));
    let use = W; while (tall(use) > Math.max(room, 300) && use > W * 0.6) use -= 4;   // short windows: a little narrower, never cut off
    const v = view();
    let y = 0;
    rows.forEach((r) => {
      const h = (use - gap * (r.length - 1)) / r.reduce((a, b) => a + b.w / 100, 0);
      let x = (W - use) / 2;
      r.forEach((b) => {
        b.x = x; b.y = y; b.ph = h; b.pw = (h * b.w) / 100; x += b.pw + gap;
        b.k = small() ? 1 : Math.max(1, Math.min((v.aw * v.fill) / b.pw, v.ah / h));
        b.el.style.width = b.pw * b.k + "px"; b.el.style.height = h * b.k + "px"; b.el.style.setProperty("--u", (h * b.k) / 100 + "px");
        rest(b);
      });
      y += h + gap;
    });
    stage.style.height = y - gap + "px";
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  // the zoomed size: as big as the window allows, in the centre of the screen
  function set(b) {
    if (b === on) return;
    entered = false;
    if (small() || sheet.classList.contains("is-up")) return page(b);
    if (on) { const was = on; was.el.classList.remove("is-on"); rest(was); }
    on = b; target = null;
    wall.classList.toggle("is-zoomed", !!b);
    if (siteCursor) siteCursor.classList.remove("is-view");
    showDock(b);
    if (!b) return;
    const s = stage.getBoundingClientRect(), { m, navH, aw, ah } = view(), w = b.pw * b.k, h = b.ph * b.k;
    const left = m + (aw - w) / 2, top = navH + m + (ah - h) / 2;                          // centred, between the menu and the switcher
    openAt = scrollY;
    target = { x: left - s.left, y: top - s.top, w, h };
    b.el.classList.add("is-on", "is-up", "is-armed");
    b.el.style.transform = `translate(${target.x}px, ${target.y}px)`;
  }
  // sharper copies for the pieces that end up large, fetched quietly in advance (never during a zoom)
  let fetching = false;
  async function sharpen() {
    if (fetching) return; fetching = true;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const t of track.querySelectorAll(".ww__tile")) {
      const img = t.firstElementChild;
      if (img.dataset.sharp || t.offsetHeight * dpr < 480) continue;
      const big = new Image(); big.src = tileSrc(ORDER[+t.dataset.i]).replace("/tile/", "/zoom/");
      try { await big.decode(); while (on) await new Promise((r) => setTimeout(r, 400)); img.src = big.src; img.dataset.sharp = "1"; } catch (e) { /* keep the small one */ }
    }
    fetching = false;
  }
  new IntersectionObserver((es, io) => { if (es[es.length - 1].isIntersecting) { io.disconnect(); setTimeout(sharpen, 1500); } }, { rootMargin: "200px" }).observe(stage);
  /* ---- phones: the open project as its own full-screen page ---- */
  const sheet = document.createElement("section");
  sheet.className = "ww__sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.tabIndex = -1;
  sheet.setAttribute("data-lenis-prevent", "");                                        // the smooth-scroll library must leave fingers alone in here
  document.body.append(sheet);
  function page(b) {
    const was = on; on = b; target = null;
    showDock(b);
    document.documentElement.classList.toggle("ww-lock", !!b);
    sheet.classList.toggle("is-up", !!b);
    if (window.lenis) window.lenis[b ? "stop" : "start"]();
    if (!b) { if (was) was.el.querySelector(".ww__tile").focus({ preventScroll: true }); return; }
    sheet.setAttribute("aria-label", b.name);
    sheet.style.backgroundImage = BACK[b.name]; sheet.style.backgroundColor = TONE[b.name][0]; sheet.style.color = TONE[b.name][1];
    sheet.innerHTML = `<button type="button" class="ww__x" aria-label="Close project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button>
      <div class="ww__page"><h3>${b.name}</h3><p class="ww__pkind">${b.kind}</p><p class="ww__pnote">${b.note}</p>${PHONE[b.name].map((r) => `<div class="ww__prow">${r.map((id) => {
        const w = byId.get(id);
        return `<button type="button" class="ww__print" data-i="${ORDER.indexOf(w)}" style="flex:${(ratio(w) * 10).toFixed(3)} 1 0;background-image:url(${tileSrc(w)})" aria-label="Open ${w.title}"><img src="${tileSrc(w).replace("/tile/", "/zoom/")}" width="${w.w}" height="${w.h}" alt="" decoding="async"></button>`;
      }).join("")}</div>`).join("")}</div>`;
    sheet.scrollTop = 0;
    if (!was) sheet.focus({ preventScroll: true });
  }
  sheet.addEventListener("click", (e) => {
    if (e.target.closest(".ww__x")) { wanted = null; return set(null); }
    const t = e.target.closest(".ww__print"); if (t) open(Number(t.dataset.i), t, false);
  });
  /* ---- the switcher: while a project is open, all of them stay in reach along the bottom ---- */
  let entered = false;
  const dock = document.createElement("nav");
  dock.className = "ww__dock"; dock.setAttribute("data-lenis-prevent", ""); dock.setAttribute("aria-label", "Switch project");
  boards.forEach((b) => {
    const t = document.createElement("button");
    t.type = "button"; t.textContent = b.name;
    t.style.setProperty("--tone", TONE[b.name][0]); t.style.setProperty("--on-tone", TONE[b.name][1]);
    t.addEventListener("click", () => { wanted = b; clearTimeout(intent); set(b); });
    b.tab = t; dock.append(t);
  });
  document.body.append(dock);
  function showDock(b) {
    dock.classList.toggle("is-up", !!b);
    boards.forEach((q) => { if (q === b) q.tab.setAttribute("aria-current", "true"); else q.tab.removeAttribute("aria-current"); });
    if (b && dock.scrollWidth > dock.clientWidth) dock.scrollTo({ left: b.tab.offsetLeft - (dock.clientWidth - b.tab.offsetWidth) / 2, behavior: "smooth" });
  }
  const siteCursor = document.querySelector(".cursor");
  boards.forEach((b) => b.el.addEventListener("transitionend", (e) => {
    if (e.target !== b.el || e.propertyName !== "transform") return;
    if (b !== on) b.el.classList.remove("is-up", "is-armed");
  }));

  // which project is under the pointer (worked out from positions, so moving pictures can't make it flicker)
  let px = -1, py = -1;
  function under() {
    const s = stage.getBoundingClientRect(), x = px - s.left, y = py - s.top;
    const inside = (r, w, h) => x >= r.x && x <= r.x + w && y >= r.y && y <= r.y + h;
    // still on the big version, or still on the spot it grew from: keep it open (no flicker for the corner projects)
    if (on && target && (inside(target, target.w, target.h) || inside(on, on.pw, on.ph))) return on;
    return boards.find((b) => x >= b.x && x <= b.x + b.pw && y >= b.y && y <= b.y + b.ph) || null;
  }
  function aim(b, wait) {
    if (b === wanted) return;
    if (wanted && wanted !== on && !wanted.el.classList.contains("is-up")) wanted.el.classList.remove("is-armed");
    if (b) b.el.classList.add("is-armed");                                              // draw it at full size now, a moment before it moves
    wanted = b; clearTimeout(intent);
    intent = setTimeout(() => set(wanted), wait);
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || (e.clientX === px && e.clientY === py)) return;   // the page scrolling under a still mouse doesn't count
    px = e.clientX; py = e.clientY;
    if (wall.classList.contains("is-open") || small()) return;
    if (!on && !wall.contains(e.target)) return aim(null, 0);
    if (on) {
      const s = stage.getBoundingClientRect(), x = px - s.left, y = py - s.top, d = dock.getBoundingClientRect();
      const onSpot = x >= on.x && x <= on.x + on.pw && y >= on.y && y <= on.y + on.ph;
      const onBig = x >= target.x && x <= target.x + target.w && y >= target.y && y <= target.y + target.h;
      if (onBig || !onSpot) entered = true;                                              // the bar never reacts to a pointer that was already sitting there
      const tab = entered && boards.find((q) => q.tab.contains(e.target));
      if (tab) return aim(tab, 70);
      if (py >= target.y + target.h + s.top && px >= d.left && px <= d.right) return aim(on, 0);   // on the way down to the bar: stay open
    }
    const b = under(); aim(b, b ? (on ? 160 : 110) : 120);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !small() && !wall.classList.contains("is-open")) aim(null, 90); });
  let openAt = 0;
  addEventListener("scroll", () => { if (on && target && !wall.classList.contains("is-open") && Math.abs(scrollY - openAt) > 60) { wanted = null; clearTimeout(intent); set(null); } }, { passive: true });
  // touch: tap a project to zoom in, tap outside it to go back
  document.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && on && target && !wall.classList.contains("is-open") && !on.el.contains(e.target) && !e.target.closest("#wlb, .ww__dock")) { wanted = null; set(null); } });
  // keyboard: Tab into a project zooms it, Escape or leaving it goes back
  track.addEventListener("focusin", (e) => { if (!small() && e.target.matches(":focus-visible")) { wanted = boards.find((b) => b.el.contains(e.target)); set(wanted); } });
  track.addEventListener("focusout", (e) => { if (!small() && !wall.classList.contains("is-open") && e.target.matches(":focus-visible") && !track.contains(e.relatedTarget) && !dock.contains(e.relatedTarget)) { wanted = null; set(null); } });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && on && !wall.classList.contains("is-open")) { wanted = null; set(null); } });

  addEventListener("keydown", (e) => {                                                    // left / right arrows: previous / next project
    if (!on || wall.classList.contains("is-open") || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    e.preventDefault(); clearTimeout(intent);
    wanted = boards[(boards.indexOf(on) + (e.key === "ArrowRight" ? 1 : -1) + boards.length) % boards.length]; set(wanted);
  });

  measure();
  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(measure, 150); });
  // the page or its fonts finished loading late: re-measure, but never while someone has a project open (it would close on them)
  const again = () => { if (on) return void setTimeout(again, 1000); lastW = 0; measure(); };
  addEventListener("load", again); if (document.fonts) document.fonts.ready.then(again);

  /* ---- you: rise into place, then drift a little as the page scrolls
     (the breathing idle itself lives in the CSS) ---- */
  const person = wall.querySelector(".ww__person");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { wall.classList.add("is-in"); io.disconnect(); } });
    }, { threshold: 0.18 });
    io.observe(wall);
  } else {
    wall.classList.add("is-in");
  }

  if (person && !reduced) {
    let ticking = false;
    const drift = () => {
      ticking = false;
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      // -1 as the wall enters the screen → +1 as it leaves
      const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
      person.style.setProperty("--py", (p * r.height * 0.06).toFixed(1));
    };
    addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(drift); }
    }, { passive: true });
    drift();
  }

  /* ---- the site's custom cursor turns to "VIEW" over a piece in the zoomed project ---- */
  if (siteCursor) {
    track.addEventListener("mouseover", (e) => { if (e.target.closest(".ww__board.is-on .ww__tile")) siteCursor.classList.add("is-view"); });
    track.addEventListener("mouseout", (e) => { if (e.target.closest(".ww__tile")) siteCursor.classList.remove("is-view"); });
  }

  /* ==========================================================================
     FULL PREVIEW
     ========================================================================== */
  const lb = document.getElementById("wlb");
  const lbStage = document.getElementById("wlbStage");
  const lbImg = document.getElementById("wlbImg");
  const lbTitle = document.getElementById("wlbTitle");
  const lbCat = document.getElementById("wlbCat");
  const lbCount = document.getElementById("wlbCount");
  const lbBackdrop = lb.querySelector(".wlb__backdrop");
  const lbChrome = lb.querySelectorAll(".wlb__top, .wlb__bar");
  const btnClose = lb.querySelector(".wlb__close");
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const pad2 = (n) => String(n).padStart(2, "0");

  let current = -1;
  let byKeyboard = false;
  let closing = false;

  function fit() {
    const w = ORDER[current];
    const cs = getComputedStyle(lbStage);
    const maxW = lbStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const maxH = lbStage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const s = Math.min(maxW / w.w, maxH / w.h, 1);
    lbImg.style.width = `${Math.round(w.w * s)}px`;
    lbImg.style.height = `${Math.round(w.h * s)}px`;
  }

  function show(i) {
    current = (i + ORDER.length) % ORDER.length;
    const w = ORDER[current];
    // the tile is already loaded, so it appears instantly; the sharp file swaps in
    lbImg.src = tileSrc(w);
    lbImg.alt = w.title;
    lbImg.classList.add("is-soft");
    fit();
    lbTitle.textContent = w.title;
    lbCat.textContent = w.cat;
    lbCount.innerHTML = `<b>${pad2(current + 1)}</b> / ${pad2(ORDER.length)}`;

    const want = current;
    const full = new Image();
    full.src = w.full;
    full.decode().catch(() => {}).then(() => {
      if (want !== current || !full.naturalWidth) return;
      lbImg.src = full.src;
      lbImg.classList.remove("is-soft");
    });
    [1, -1].forEach((d) => { new Image().src = ORDER[(current + d + ORDER.length) % ORDER.length].full; });
  }

  const flipFrom = (a, b) =>
    `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) ` +
    `scale(${a.width / b.width}, ${a.height / b.height})`;

  // the on-screen copy of a piece (for the expand / shrink-back animation)
  function visibleTile(i) {
    const s = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    let best = null, bestArea = 0;
    (sheet.classList.contains("is-up") ? sheet : track).querySelectorAll(`button[data-i="${i}"]`).forEach((t) => {
      const r = t.getBoundingClientRect();
      const vw = Math.min(r.right, s.right) - Math.max(r.left, s.left);
      const vh = Math.min(r.bottom, s.bottom, innerHeight) - Math.max(r.top, s.top, 0);
      const area = Math.max(0, vw) * Math.max(0, vh);
      if (area > bestArea) { best = t; bestArea = area; }
    });
    return best && bestArea > 0.35 * best.offsetWidth * best.offsetHeight ? best : null;
  }

  function open(i, tile, keyboard) {
    if (!lb.hidden) return;
    byKeyboard = keyboard;
    wall.classList.add("is-open");
    if (siteCursor) siteCursor.classList.remove("is-view");
    document.documentElement.classList.add("wlb-lock");
    if (window.lenis) window.lenis.stop();
    lb.hidden = false;
    show(i);
    if (!reduced && tile) {
      lbImg.animate([{ transform: flipFrom(tile.getBoundingClientRect(), lbImg.getBoundingClientRect()) }, { transform: "none" }],
        { duration: 620, easing: EASE });
      lbBackdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
      lbChrome.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 260, fill: "backwards" }));
    }
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    if (lb.hidden || closing) return;
    closing = true;
    const tile = visibleTile(current);
    const finish = () => {
      lb.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      lb.hidden = true;
      closing = false;
      wall.classList.remove("is-open");
      document.documentElement.classList.remove("wlb-lock");
      if (window.lenis && !sheet.classList.contains("is-up")) window.lenis.start();
      if (byKeyboard) {
        const live = track.querySelector(`.ww__tile[data-i="${current}"]:not([tabindex])`);
        if (live) live.focus({ preventScroll: true });
      }
    };
    if (reduced) return finish();

    const fadeOut = [{ opacity: 1 }, { opacity: 0 }];
    lbChrome.forEach((el) => el.animate(fadeOut, { duration: 160, fill: "forwards" }));
    lbBackdrop.animate(fadeOut, { duration: 420, delay: 80, easing: "ease-in", fill: "forwards" });
    const anim = tile
      ? lbImg.animate([{ transform: "none" }, { transform: flipFrom(tile.getBoundingClientRect(), lbImg.getBoundingClientRect()) }],
          { duration: 520, easing: EASE, fill: "forwards" })
      : lbImg.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.94)" }],
          { duration: 260, fill: "forwards" });
    anim.finished.then(finish, finish);
  }

  function step(d) {
    if (lb.hidden || closing) return;
    show(current + d);
    if (!reduced) {
      lbImg.animate([{ opacity: 0, transform: `translateX(${d * 28}px)` }, { opacity: 1, transform: "none" }],
        { duration: 320, easing: EASE });
    }
  }

  track.addEventListener("click", (e) => {
    const tile = e.target.closest(".ww__tile"), b = boards.find((q) => q.el.contains(e.target));
    if (b && b !== on) { wanted = b; clearTimeout(intent); return set(b); }          // first click or tap zooms the project
    if (tile) open(Number(tile.dataset.i), tile, e.detail === 0);
  });
  btnClose.addEventListener("click", close);
  lb.querySelector(".wlb__prev").addEventListener("click", () => step(-1));
  lb.querySelector(".wlb__next").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) close(); });

  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "Tab") {
      // keep keyboard focus inside the preview while it's open
      const f = [...lb.querySelectorAll("button, a[href]")].filter((el) => !el.hidden && el.getClientRects().length);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  let touchX = null;
  lbStage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lbStage.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
  });

  addEventListener("resize", () => { if (!lb.hidden) fit(); });
})();
