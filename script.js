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

function openModalGalleryLightbox(images, startIndex) {
  lightboxMode = images.length > 1 ? "modal-gallery" : "standalone";
  modalGalleryImages = images;
  modalGalleryIndex = startIndex;
  updateLightbox();
  showLightboxArrows(images.length > 1);
  if (modalClose) modalClose.style.visibility = "";
  lightboxOverlay.classList.add("active");
}

function closeLightbox() {
  lightboxOverlay.classList.remove("active");
  if (modalClose) modalClose.style.visibility = "";
}

lightboxClose.addEventListener("click", (e) => {
  e.stopPropagation();
  closeLightbox();
});
lightboxOverlay.addEventListener("click", (e) => {
  if (e.target === lightboxOverlay) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (!lightboxOverlay.classList.contains("active")) return;
  if (e.key === "Escape") closeLightbox();
  if (lightboxMode === "gallery" || lightboxMode === "modal-gallery") {
    if (e.key === "ArrowLeft") lightboxPrev.click();
    if (e.key === "ArrowRight") lightboxNext.click();
  }
});
lightboxPrev.addEventListener("click", () => {
  if (lightboxMode === "gallery") {
    currentImageIndex =
      (currentImageIndex - 1 + galleryItems.length) % galleryItems.length;
  } else if (lightboxMode === "modal-gallery") {
    modalGalleryIndex =
      (modalGalleryIndex - 1 + modalGalleryImages.length) %
      modalGalleryImages.length;
  }
  updateLightbox();
});
lightboxNext.addEventListener("click", () => {
  if (lightboxMode === "gallery") {
    currentImageIndex = (currentImageIndex + 1) % galleryItems.length;
  } else if (lightboxMode === "modal-gallery") {
    modalGalleryIndex = (modalGalleryIndex + 1) % modalGalleryImages.length;
  }
  updateLightbox();
});

const folderData = {
  skills: {
    layout: "skills",
    name: "Skills",
    soon: "More skills coming soon...",
    files: 8,
    projects: [
      {
        name: "WEB DEVELOPMENT",
        art: "web",
        icon: "globe",
        desc: "Front-end web apps such as Bouquet Builder, Pomodoro, TTPD Storytelling, the COMSOC PCUD site and the Cavite Rush 3D game.",
        tag: "HTML · CSS · JavaScript",
        info: true,
      },
      {
        name: "PROGRAMMING",
        art: "code",
        icon: "code",
        desc: "Python and Java alongside the web stack, used for logic building and turning ideas into working programs.",
        tag: "Python · Java",
        info: true,
      },
      {
        name: "DATABASES",
        art: "db",
        icon: "database",
        desc: "Storing, structuring and querying data with MySQL.",
        tag: "MySQL",
        info: true,
      },
      {
        name: "INTERACTIVE MEDIA",
        art: "media",
        icon: "sparkles",
        desc: "TouchDesigner pieces like Blooming Interactive Flower and Wispy Particles that react in real time.",
        tag: "TouchDesigner",
        info: true,
      },
      {
        name: "COMPUTER VISION",
        art: "vision",
        icon: "hand",
        desc: "Hand landmark detection and skeletal visualization, shown in the Finger Tracking project.",
        tag: "Hand Tracking",
        info: true,
      },
      {
        name: "VERSION CONTROL",
        art: "git",
        icon: "git-branch",
        desc: "Git and GitHub, with projects hosted on GitHub Pages and Vercel.",
        tag: "Git · GitHub",
        info: true,
      },
      {
        name: "SYSTEMS & CLOUD",
        art: "cloud",
        icon: "server",
        desc: "Ubuntu running on Oracle VM VirtualBox, plus a working grasp of cloud computing and networking.",
        tag: "Linux · Cloud",
        info: true,
      },
      {
        name: "PROBLEM SOLVING",
        art: "puzzle",
        icon: "puzzle",
        desc: "Debugging, logic building and turning ideas into working projects.",
        tag: "Mindset",
        info: true,
      },
    ],
  },
  journey: {
    layout: "journey",
    name: "Journey",
    soon: "More chapters coming soon...",
    files: 4,
    projects: [
      {
        name: "EDUCATION",
        art: "education",
        icon: "graduation-cap",
        desc: "Bachelor of Science in Information Technology, BSIT 3B, 3rd Year 1st Semester at Philippine Christian University – Dasmariñas.",
        tag: "BSIT 3B",
        info: true,
      },
      {
        name: "WORKING STUDENT",
        art: "work",
        icon: "briefcase",
        desc: "Balancing a job with full-time BSIT studies and learning to manage time well.",
        tag: "Time Management",
        info: true,
      },
      {
        name: "BUILDING THINGS",
        art: "build",
        icon: "hammer",
        desc: "Six live web projects and a growing set of interactive pieces, all built by turning ideas into something people can open and use.",
        tag: "Projects",
        info: true,
      },
      {
        name: "LEADERSHIP",
        art: "lead",
        icon: "users",
        desc: "A passion for leading teams, taking initiative and helping a group move forward.",
        tag: "Initiative",
        info: true,
      },
    ],
  },
  growth: {
    layout: "growth",
    name: "Growth",
    soon: "More goals coming soon...",
    files: 4,
    projects: [
      {
        name: "AD EMENDATIONEM",
        art: "infinity",
        icon: "infinity",
        desc: "Latin for “to always improve”, the favorite motto behind every project: build, learn, then make it better.",
        tag: "Motto",
        info: true,
      },
      {
        name: "GOALS",
        art: "goal",
        icon: "target",
        desc: "To grow as a developer and as a leader, one project at a time.",
        tag: "Direction",
        info: true,
      },
      {
        name: "CONTINUOUS LEARNING",
        art: "learn",
        icon: "book-open",
        desc: "Picking up new tools and technologies and putting them straight into practice.",
        tag: "Habit",
        info: true,
      },
      {
        name: "HOBBIES",
        art: "hobby",
        icon: "heart",
        desc: "Developing new things and learning new technologies.",
        tag: "Interests",
        info: true,
      },
    ],
  },
  projects: {
    name: "Projects",
    soon: "More projects coming soon...",
    files: 9,
    projects: [
      {
        name: "BLOOMING INTERACTIVE FLOWER",
        desc: "TouchDesigner / generative flower that blooms through hand interaction.",
        img: "https://drive.google.com/thumbnail?id=18jhfNMeuhyleGUlN_bqmGNjDkcHMwjZ_&sz=w1000",
        tag: "TouchDesigner",
        live: false,
      },
      {
        name: "WISPY PARTICLES",
        desc: "TouchDesigner / flowing particle system playing in real time.",
        img: "https://drive.google.com/thumbnail?id=1jyeOr9mEq_lw6DMx7TcLPpmh1fn9G99h&sz=w1000",
        tag: "TouchDesigner",
        live: false,
      },
      {
        name: "FINGER TRACKING",
        desc: "Computer vision / hand landmark detection and skeletal visualization.",
        img: "https://drive.google.com/thumbnail?id=1jU7oDp2Q497vkYnbfcEZG9NizZuJDR2p&sz=w1000",
        tag: "Computer Vision",
        live: false,
      },
      {
        name: "BOUQUET BUILDER",
        desc: "Web app / build a custom bouquet by picking flowers, wrap, ribbon and a handwritten note, then send it.",
        img: "images/bouquet-builder.png",
        tag: "Web App",
        live: true,
        link: "https://arrilrj.github.io/boquet-builder/",
      },
      {
        name: "POMODORO",
        desc: "Web app / focus timer with session tracking, streak counter, and break management.",
        img: "https://drive.google.com/thumbnail?id=1AF634MPS43E_RIQ_67bzOJtfeOxr_1_F&sz=w1000",
        tag: "Web App",
        live: true,
        link: "https://arrilrj.github.io/pomodoro/",
      },
      {
        name: "TTPD STORYTELLING",
        desc: "Web project / interactive storytelling experience with dynamic visuals and narrative flow.",
        img: "https://drive.google.com/thumbnail?id=1CN1qSjIygaJ4k6Y_JteGwjJQPvkhR0ZC&sz=w1000",
        tag: "Web App",
        live: true,
        link: "https://arrilrj.github.io/TTPD-storytelling/",
      },
      {
        name: "COMSOC PCUD",
        desc: "Web project / a community website for COMSOC PCUD with events, announcements, transparency reports and officer profiles.",
        img: "https://drive.google.com/thumbnail?id=1WLihNYSpx7HaXYn5NKE1PMTSn6vv1BUQ&sz=w1920",
        tag: "Web App",
        live: true,
        link: "https://coinnect.infinityfreeapp.com/",
        external: true,
      },
      {
        name: "CAVITE RUSH",
        desc: "Web game / a 3D first-person motorcycle booking game set in Cavite, with pickups, drop-offs, a live map, garage upgrades and a photo mode.",
        img: "images/cavite-rush.jpg",
        tag: "Web App",
        live: true,
        link: "https://cavite-rush.vercel.app/",
        external: true,
      },
      {
        name: "CET LABORATORY INVENTORY",
        desc: "Web system / lets CET students check available equipment, request items and track every borrowing and return in the laboratories.",
        img: "images/cet-inventory.png",
        tag: "Web App",
        live: true,
        link: "https://cet-inventory.site.je/",
        external: true,
      },
    ],
  },
};

