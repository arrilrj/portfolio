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

