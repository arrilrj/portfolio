const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));

window.addEventListener("load", () => {
  const loaderChars = $$(".loader-char");
  const loaderSub = $("#loaderSub");
  const loaderLineTop = $("#loaderLineTop");
  const loaderLineBottom = $("#loaderLineBottom");
  const corners = $$(".loader-corner");
  const loaderOverlay = $("#loaderOverlay");
  const loaderProgress = $("#loaderProgress");
  const mainContent = $("#mainContent");

  setTimeout(() => {
    loaderLineTop.classList.add("expand");
    loaderLineBottom.classList.add("expand");
    corners.forEach((c) => c.classList.add("show"));
  }, 100);

  loaderChars.forEach((char, i) => {
    setTimeout(
      () => {
        char.classList.add("show");
        setTimeout(() => char.classList.add("fill"), 400);
      },
      200 + i * 80,
    );
  });


  setTimeout(() => loaderSub.classList.add("show"), 1000);

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        loaderOverlay.classList.add("exit");
        mainContent.classList.add("visible");
        setTimeout(() => loaderOverlay.classList.add("gone"), 1000);
      }, 400);
    }
    loaderProgress.style.width = progress + "%";
  }, 120);
});

const clock = $("#clock");
function updateClock() {
  const now = new Date();
  clock.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
}
updateClock();
setInterval(updateClock, 1000);

const nav = $("#mainNav");
const scrollProgress = $("#scrollProgress");
const backToTop = $("#backToTop");

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (scrollTop / docHeight) * 100 + "%";
  nav.classList.toggle("scrolled", scrollTop > 60);
  backToTop.classList.toggle("visible", scrollTop > 400);
});

backToTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

const cursor = $("#cursor");
const cursorTrail = $("#cursorTrail");
let mouseX = 0,
  mouseY = 0,
  trailX = 0,
  trailY = 0;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.transform = `translate(${mouseX}px,${mouseY}px) translate(-50%,-50%)`;
  cursorTrail.classList.add("active");
});

(function animateTrail() {
  trailX += (mouseX - trailX) * 0.15;
  trailY += (mouseY - trailY) * 0.15;
  cursorTrail.style.transform = `translate(${trailX}px,${trailY}px) translate(-50%,-50%)`;
  requestAnimationFrame(animateTrail);
})();

document.addEventListener("mouseleave", () =>
  cursorTrail.classList.remove("active"),
);
$$("[data-hover]").forEach((el) => {
  el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
  el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
});
document.addEventListener("mousedown", () => cursor.classList.add("click"));
document.addEventListener("mouseup", () => cursor.classList.remove("click"));

const soundToggle = $("#soundToggle");
let isMuted = false,
  audioContext;
function initAudio() {
  if (!audioContext)
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
}
["pointerdown", "touchstart", "keydown", "click"].forEach((evt) =>
  window.addEventListener(evt, initAudio, { capture: true, passive: true }),
);
function playSound(type) {
  if (isMuted) return;
  initAudio();
  if (!audioContext) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.connect(gain);
  gain.connect(audioContext.destination);
  if (type === "hover") {
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.01, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.05,
    );
  } else {
    osc.frequency.value = 440;
    gain.gain.setValueAtTime(0.02, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.1,
    );
  }
  osc.start(audioContext.currentTime);
  osc.stop(audioContext.currentTime + 0.1);
}
soundToggle.addEventListener("click", () => {
  if (!audioContext) initAudio();
  isMuted = !isMuted;
  soundToggle.classList.toggle("muted");
  soundToggle.classList.add("ripple");
  setTimeout(() => soundToggle.classList.remove("ripple"), 500);
});
$$("[data-sound]").forEach((el) => {
  el.addEventListener("mouseenter", () => playSound(el.dataset.sound));
  el.addEventListener("click", () => playSound("click"));
});

const navLinks = $$(".nav-link");
const sectionMap = [
  { id: "about", link: document.querySelector('.nav-link[href="#about"]') },
  {
    id: "showcase",
    link: document.querySelector('.nav-link[href="#showcase"]'),
  },
  { id: "profile", link: document.querySelector('.nav-link[href="#profile"]') },
  {
    id: "contactSection",
    link: document.querySelector('.nav-link[href="#contactSection"]'),
  },
];
const scrollSpy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((l) => l.classList.remove("active"));
        const match = sectionMap.find((s) => s.id === entry.target.id);
        if (match && match.link) match.link.classList.add("active");
      }
    });
  },
  { threshold: 0.15, rootMargin: "-80px 0px -45% 0px" },
);
sectionMap.forEach((s) => {
  const el = document.getElementById(s.id);
  if (el) scrollSpy.observe(el);
});
navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});

const galleryItems = $$(".gallery-item");
const lightboxOverlay = $("#lightboxOverlay");
const lightboxImg = $("#lightboxImg");
const lightboxSite = $("#lightboxSite");
const lightboxCounter = $("#lightboxCounter");
const lightboxClose = $("#lightboxClose");
const lightboxPrev = $("#lightboxPrev");
const lightboxNext = $("#lightboxNext");
const modalClose = $("#modalClose");

let lightboxMode = "gallery";
let currentImageIndex = 0;
let modalGalleryImages = [];
let modalGalleryIndex = 0;

galleryItems.forEach((item, i) => {
  item.addEventListener("click", () => {
    lightboxMode = "gallery";
    currentImageIndex = i;
    updateLightbox();
    showLightboxArrows(true);
    if (modalClose) modalClose.style.visibility = "";
    lightboxOverlay.classList.add("active");
  });
});

function updateLightbox() {
  if (lightboxMode === "gallery") {
    const img = galleryItems[currentImageIndex].querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    lightboxSite.hidden = true;
    lightboxCounter.textContent = `${String(currentImageIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
  } else {
    const current = modalGalleryImages[modalGalleryIndex];
    lightboxImg.src = current.img;
    lightboxImg.alt = current.name || "";
    lightboxSite.hidden = !current.site;
    if (current.site) lightboxSite.href = current.site;
    lightboxCounter.textContent = `${String(modalGalleryIndex + 1).padStart(2, "0")} / ${String(modalGalleryImages.length).padStart(2, "0")}`;
  }
}

function showLightboxArrows(show) {
  const method = show ? "remove" : "add";
  lightboxPrev.classList[method]("hidden-nav");
  lightboxNext.classList[method]("hidden-nav");
}

