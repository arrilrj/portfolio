(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INK = "#2a1f35";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

  const LABELS = {
    "#": "TOP!",
    "#about": "HOME!",
    "#showcase": "PROJECTS!",
    "#profile": "PROFILE!",
    "#contactSection": "CONTACT!",
  };
  const BAND_COLORS = ["var(--pink)", "#ffd95a", "var(--pink-mid)", "#fff", INK, "var(--pink-deep)"];

  const gate = document.createElement("div");
  gate.className = "toon-gate";
  gate.innerHTML =
    BAND_COLORS.map(
      (c, i) =>
        `<div class="toon-band" style="top:${(i * 100) / BAND_COLORS.length}%;height:${100 / BAND_COLORS.length + 0.5}%;background:${c}"></div>`,
    ).join("") +
    `<div class="toon-burst"><svg viewBox="-110 -110 220 220" aria-hidden="true"><polygon points="0.0,-104.0 16.5,-72.1 45.1,-93.7 46.1,-57.9 81.3,-64.8 66.7,-32.1 101.4,-23.1 74.0,-0.0 101.4,23.1 66.7,32.1 81.3,64.8 46.1,57.9 45.1,93.7 16.5,72.1 0.0,104.0 -16.5,72.1 -45.1,93.7 -46.1,57.9 -81.3,64.8 -66.7,32.1 -101.4,23.1 -74.0,0.0 -101.4,-23.1 -66.7,-32.1 -81.3,-64.8 -46.1,-57.9 -45.1,-93.7 -16.5,-72.1" fill="#ffd95a" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></svg><span class="toon-label"></span></div>`;
  document.body.appendChild(gate);

  const bands = Array.from(gate.querySelectorAll(".toon-band"));
  const burst = gate.querySelector(".toon-burst");
  const label = gate.querySelector(".toon-label");

  let busy = false;

  const land = (href) => {
    if (href === "#") {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
    }
    try {
      history.pushState(
        null,
        "",
        href === "#" ? location.pathname + location.search : href,
      );
    } catch (e) {}
  };

  async function play(href) {
    busy = true;
    if (typeof playSound === "function") playSound("click");
    label.textContent = LABELS[href] || "GO!";
    gate.classList.add("on");

    const ease = "cubic-bezier(0.7, 0, 0.3, 1)";
    const spring = "cubic-bezier(0.34, 1.56, 0.64, 1)";
    const side = (i) => (i % 2 ? 101 : -101);

    const ins = bands.map(
      (b, i) =>
        b.animate(
          [
            { transform: `translateX(${side(i)}%)` },
            { transform: "translateX(0)" },
          ],
          { duration: 200, delay: i * 30, easing: ease, fill: "both" },
        ).finished,
    );
    burst.animate(
      [
        { transform: "translate(-50%, -50%) scale(0) rotate(-50deg)" },
        { transform: "translate(-50%, -50%) scale(1) rotate(-8deg)" },
      ],
      { duration: 340, delay: 150, easing: spring, fill: "both" },
    );
    await Promise.all(ins);
    await sleep(110);

    land(href);
    await frame();

    burst.animate(
      [
        { transform: "translate(-50%, -50%) scale(1) rotate(-8deg)" },
        { transform: "translate(-50%, -50%) scale(0) rotate(30deg)" },
      ],
      { duration: 180, easing: "ease-in", fill: "both" },
    );
    const outs = bands.map(
      (b, i) =>
        b.animate(
          [
            { transform: "translateX(0)" },
            { transform: `translateX(${-side(i)}%)` },
          ],
          { duration: 200, delay: i * 30, easing: ease, fill: "both" },
        ).finished,
    );
    await Promise.all(outs);

    gate.getAnimations({ subtree: true }).forEach((x) => x.cancel());
    gate.classList.remove("on");
    busy = false;
  }

  function distanceTo(href) {
    if (href === "#") return window.scrollY;
    const el = document.querySelector(href);
    if (!el) return 0;
    return Math.abs(el.getBoundingClientRect().top);
  }

  if (!reduce) {
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target.closest(
          '#mainNav a[href^="#"], #mobileMenu a[href^="#"]',
        );
        if (link) {
          const href = link.getAttribute("href");
          if (busy) {
            e.preventDefault();
            return;
          }
          if (distanceTo(href) < window.innerHeight * 0.6) return;
          e.preventDefault();
          play(href);
          return;
        }
        const top = e.target.closest("#backToTop");
        if (top) {
          if (busy) {
            e.stopImmediatePropagation();
            return;
          }
          if (window.scrollY > window.innerHeight * 1.2) {
            e.stopImmediatePropagation();
            play("#");
          }
        }
      },
      true,
    );
  }

  const mainEl = document.getElementById("mainContent");
  const MASCOT = `<svg class="hp-svg" viewBox="0 0 80 86" aria-hidden="true">
<path class="hp-tail" d="M66 66q16-2 13-22-1-8-8-7" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
<path class="hp-tail" d="M66 66q16-2 13-22-1-8-8-7" fill="none" stroke="var(--pink-deep)" stroke-width="4.5" stroke-linecap="round"/>
<g class="hp-foot hp-foot-l"><ellipse cx="29" cy="77" rx="9" ry="5.5" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
<g class="hp-foot hp-foot-r"><ellipse cx="51" cy="77" rx="9" ry="5.5" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
<g class="hp-body">
<g class="hp-ear hp-ear-l"><path d="M15 32L13 7l22 12z" fill="var(--pink)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 25l-1-9 9 5z" fill="var(--pink-deep)"/></g>
<g class="hp-ear hp-ear-r"><path d="M65 32L67 7 45 19z" fill="var(--pink)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M61 25l1-9-9 5z" fill="var(--pink-deep)"/></g>
<ellipse class="hp-arm hp-arm-l" cx="9" cy="58" rx="5.5" ry="7.5" fill="var(--pink)" stroke="${INK}" stroke-width="3"/>
<ellipse class="hp-arm hp-arm-r" cx="71" cy="58" rx="5.5" ry="7.5" fill="var(--pink)" stroke="${INK}" stroke-width="3"/>
<ellipse cx="40" cy="46" rx="31" ry="29" fill="var(--pink)" stroke="${INK}" stroke-width="3.5"/>
<path d="M33 19v7M40 17v8M47 19v7" stroke="var(--pink-deep)" stroke-width="3" stroke-linecap="round"/>
<circle cx="14" cy="54" r="4.5" fill="var(--pink-deep)" opacity=".75"/>
<circle cx="66" cy="54" r="4.5" fill="var(--pink-deep)" opacity=".75"/>
<g class="hp-eyes"><g class="hp-eye"><ellipse cx="28" cy="43" rx="7.5" ry="9" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle class="hp-pupil" cx="28" cy="44" r="3.8" fill="${INK}"/></g><g class="hp-eye"><ellipse cx="52" cy="43" rx="7.5" ry="9" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle class="hp-pupil" cx="52" cy="44" r="3.8" fill="${INK}"/></g></g>
<path d="M37.5 54h5l-2.5 3z" fill="#f4739b" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
<path class="hp-mouth" d="M34 58q3 4 6 0q3 4 6 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 49l-9-2M12 53l-9 1M68 49l9-2M68 53l9 1" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
</g>
<g class="hp-prop hp-prop-about"><rect x="26" y="62" width="28" height="13" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/><rect x="26" y="62" width="28" height="4.5" fill="#e8527a" stroke="${INK}" stroke-width="2.4"/><text x="40" y="73" text-anchor="middle" font-size="6" font-weight="700" fill="${INK}" font-family="Space Mono, monospace">ARRIL</text></g>
<g class="hp-prop hp-prop-gallery"><circle class="hp-flash" cx="40" cy="68" r="13" fill="#fff"/><rect x="25" y="59" width="30" height="19" rx="4.5" fill="${INK}" stroke="${INK}" stroke-width="2"/><rect x="31" y="55" width="9" height="6" rx="2" fill="${INK}"/><circle cx="40" cy="68.5" r="6.5" fill="#fff" stroke="var(--pink)" stroke-width="2.5"/><circle cx="40" cy="68.5" r="2.6" fill="${INK}"/><rect x="47" y="61.5" width="5" height="3" rx="1" fill="#ffd95a"/></g>
<g class="hp-prop hp-prop-showcase"><rect x="23" y="55" width="34" height="21" rx="3.5" fill="${INK}" stroke="${INK}" stroke-width="2"/><path d="M28 61h10M28 66h16M28 71h8" stroke="var(--pink)" stroke-width="2.4" stroke-linecap="round"/><path d="M47 61l3 3-3 3" fill="none" stroke="#7be0a4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="17" y="76" width="46" height="4" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.2"/></g>
<g class="hp-prop hp-prop-profile"><path d="M24 62q0-4 4-4h8l3 4h13q4 0 4 4v10q0 4-4 4H28q-4 0-4-4z" fill="#ffd95a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 67h32" stroke="${INK}" stroke-width="2.2"/><circle cx="40" cy="72" r="2" fill="#e8527a"/></g>
<g class="hp-prop hp-prop-contactSection"><rect x="24" y="60" width="32" height="20" rx="3.5" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path d="M24.5 62l15.5 11 15.5-11" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M40 82c-6-4-9-7-9-10a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 3-3 6-9 10z" transform="translate(0 -9) scale(.55) translate(32 22)" fill="#e8527a" stroke="${INK}" stroke-width="3"/></g>
</svg>`;

  const LINES = {
    about: "Hi, I'm Mochi!",
    gallery: "Say cheese!",
    showcase: "Ship it!",
    profile: "Peek inside!",
    contactSection: "Mail me!",
  };
  const ORDER = ["about", "gallery", "showcase", "profile", "contactSection"];
  const CLICK_LINES = ["Meow!", "Mrrp!", "Boing!", "Nya~", "Purrr…"];

  const heroSection = document.getElementById("about");
  const gallerySection = document.querySelector(".gallery");
  const sections = {
    about: heroSection,
    gallery: gallerySection,
    showcase: document.getElementById("showcase"),
    profile: document.getElementById("profile"),
    contactSection: document.getElementById("contactSection"),
  };

  const pip = document.createElement("div");
  pip.className = "hop";
  pip.innerHTML = `<div class="hop-x"><div class="hop-y"><div class="hop-bubble"></div><div class="hop-face"><div class="hop-spin"><button class="hop-btn" type="button" aria-label="Mochi the cat mascot">${MASCOT}</button></div></div></div><div class="hop-shadow"></div></div>`;
  document.body.appendChild(pip);

  const hx = pip.querySelector(".hop-x");
  const hy = pip.querySelector(".hop-y");
  const face = pip.querySelector(".hop-face");
  const spin = pip.querySelector(".hop-spin");
  const shadow = pip.querySelector(".hop-shadow");
  const bubble = pip.querySelector(".hop-bubble");
  const btn = pip.querySelector(".hop-btn");
  const cursorEl = document.getElementById("cursor");

  let cur = 0;
  let dir = 1;
  let hopping = false;
  let want = null;
  let bubbleTimer = 0;
  let current = "about";
  let ready = false;

  const slotX = (id) => {
    const size = pip.offsetWidth || 84;
    const max = Math.max(16, window.innerWidth - size - 110);
    const t = ORDER.indexOf(id) / (ORDER.length - 1);
    return 16 + (max - 16) * t;
  };

  const say = (text, ms = 1700) => {
    bubble.textContent = text;
    bubble.classList.add("on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("on"), ms);
  };

  const place = (x) => {
    cur = x;
    hx.style.transform = `translateX(${x}px)`;
  };

  const SPARK_COLORS = ["var(--pink)", "#ffd95a", "#fff", "var(--pink-deep)", "#7be0a4"];

  const fx = (cls, x, y, size, color, dx, dy, ms) => {
    const s = document.createElement("span");
    s.className = cls;
    s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--c:${color};--dx:${dx}px;--dy:${dy}px;--ms:${ms}ms`;
    document.body.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  };

  const spark = () => {
    const r = btn.getBoundingClientRect();
    fx(
      "hop-spark",
      r.left + r.width / 2 + (Math.random() - 0.5) * 24,
      r.top + r.height / 2 + (Math.random() - 0.5) * 24,
      8 + Math.random() * 10,
      SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      (Math.random() - 0.5) * 50,
      20 + Math.random() * 40,
      500 + Math.random() * 350,
    );
  };

  const puffs = () => {
    const r = btn.getBoundingClientRect();
    [-1, 1].forEach((s) =>
      fx(
        "hop-puff",
        r.left + r.width / 2 + s * r.width * 0.28,
        r.bottom - 8,
        16,
        "#fff",
        s * 34,
        -6,
        480,
      ),
    );
  };

  async function leg(x, h, dur, flip, trail, apex) {
    const dx = x - cur;
    if (Math.abs(dx) > 4) {
      dir = dx > 0 ? 1 : -1;
      face.style.transform = `scaleX(${dir})`;
    }
    const t1 = setTimeout(() => pip.classList.add("air"), dur * 0.22);
    const t2 = setTimeout(() => pip.classList.remove("air"), dur * 0.84);
    const t3 = apex ? setTimeout(apex, dur * 0.5) : 0;
    const sp = trail ? setInterval(spark, 38) : 0;

    const up = "cubic-bezier(0.2, 0.7, 0.3, 1)";
    const down = "cubic-bezier(0.7, 0, 0.9, 0.5)";
    const anims = [
      hy.animate(
        [
          { transform: "translateY(0) scale(1, 1)", easing: "ease-out" },
          { offset: 0.12, transform: "translateY(0) scale(1.2, 0.76)", easing: "ease-in" },
          { offset: 0.22, transform: "translateY(0) scale(0.88, 1.2)", easing: up },
          { offset: 0.52, transform: `translateY(${-h}px) scale(0.96, 1.06)`, easing: down },
          { offset: 0.84, transform: "translateY(0) scale(0.92, 1.1)", easing: "ease-out" },
          { offset: 0.92, transform: "translateY(0) scale(1.22, 0.74)", easing: "ease-out" },
          { offset: 1, transform: "translateY(0) scale(1, 1)" },
        ],
        { duration: dur },
      ),
      shadow.animate(
        [
          { transform: "scale(1)", opacity: 0.35, offset: 0 },
          { transform: "scale(0.5)", opacity: 0.12, offset: 0.52 },
          { transform: "scale(1)", opacity: 0.35, offset: 1 },
        ],
        { duration: dur },
      ),
    ];
    if (flip) {
      anims.push(
        spin.animate(
          [
            { transform: "rotate(0deg)", offset: 0 },
            { transform: "rotate(0deg)", offset: 0.2, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
            { transform: "rotate(360deg)", offset: 0.84 },
            { transform: "rotate(360deg)", offset: 1 },
          ],
          { duration: dur },
        ),
      );
    }
    const ax = hx.animate(
      [
        { transform: `translateX(${cur}px)` },
        { transform: `translateX(${x}px)` },
      ],
      {
        duration: dur * 0.64,
        delay: dur * 0.2,
        easing: "cubic-bezier(0.45, 0.05, 0.55, 0.95)",
        fill: "both",
      },
    );
    anims.push(ax);
    await Promise.all(anims.map((a) => a.finished));
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
    clearInterval(sp);
    pip.classList.remove("air");
    place(x);
    ax.cancel();
    puffs();
  }

  async function hop(x, text, prop) {
    if (!ready) return;
    if (hopping) {
      want = { x, text, prop };
      return;
    }
    if (reduce) {
      if (prop) pip.dataset.prop = prop;
      place(x);
      if (text) say(text);
      return;
    }
    hopping = true;
    const dist = Math.abs(x - cur);
    const swap = prop ? () => (pip.dataset.prop = prop) : null;
    if (dist >= 220) {
      const dur = Math.min(1250, 760 + dist * 0.45);
      if (text) say(text, dur + 900);
      await leg(x, 70 + Math.min(dist, 600) * 0.24, dur, true, true, swap);
    } else if (dist > 4) {
      if (text) say(text, 1700);
      const mid = cur + (x - cur) / 2;
      await leg(mid, 44, 400, false, false, null);
      await leg(x, 44, 400, false, false, swap);
    } else {
      if (text) say(text, 1500);
      await leg(cur, 78, 760, true, true, swap);
    }
    if (prop) pip.dataset.prop = prop;
    pip.classList.add("flash");
    setTimeout(() => pip.classList.remove("flash"), 600);
    hopping = false;
    if (want) {
      const n = want;
      want = null;
      hop(n.x, n.text, n.prop);
    }
  }

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = Object.keys(sections).find((k) => sections[k] === en.target);
        if (!id || id === current) return;
        current = id;
        hop(slotX(id), LINES[id], id);
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
  );
  Object.values(sections).forEach((s) => s && spy.observe(s));

  btn.addEventListener("click", () => {
    hop(cur, CLICK_LINES[Math.floor(Math.random() * CLICK_LINES.length)], current);
  });
  if (cursorEl) {
    btn.addEventListener("mouseenter", () => cursorEl.classList.add("hover"));
    btn.addEventListener("mouseleave", () => cursorEl.classList.remove("hover"));
  }

  window.addEventListener("resize", () => {
    if (!hopping) place(slotX(current));
  });

  const start = () => {
    ready = true;
    pip.dataset.prop = "about";
    place(slotX(current));
    pip.classList.add("on");
    if (!reduce) {
      hy.animate(
        [
          { transform: "translateY(-260px) scale(0.8, 1.3)", opacity: 0 },
          { offset: 0.6, transform: "translateY(0) scale(1.25, 0.72)", opacity: 1 },
          { offset: 0.8, transform: "translateY(-16px) scale(0.94, 1.08)", opacity: 1 },
          { transform: "translateY(0) scale(1, 1)", opacity: 1 },
        ],
        { duration: 900, easing: "ease-out" },
      );
    }
    setTimeout(() => say(LINES.about, 2200), 900);
  };
  if (mainEl && !mainEl.classList.contains("visible")) {
    new MutationObserver((m, o) => {
      if (mainEl.classList.contains("visible")) {
        o.disconnect();
        setTimeout(start, 1200);
      }
    }).observe(mainEl, { attributes: true, attributeFilter: ["class"] });
  } else {
    setTimeout(start, 600);
  }

  const eyesEls = Array.from(pip.querySelectorAll(".hp-eye"));
  let pending = false;
  let px = 0;
  let py = 0;
  window.addEventListener("mousemove", (e) => {
    px = e.clientX;
    py = e.clientY;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      eyesEls.forEach((g) => {
        const r = g.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const len = Math.hypot(dx, dy) || 1;
        const m = Math.min(3.2, len / 40);
        const pu = g.querySelector(".hp-pupil");
        pu.setAttribute(
          "transform",
          `translate(${(dx / len) * m * dir} ${(dy / len) * m})`,
        );
      });
    });
  });
})();
