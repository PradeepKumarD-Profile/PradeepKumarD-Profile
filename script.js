const navWrap = document.querySelector(".nav-wrap");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const timelineItems = [...document.querySelectorAll(".timeline-item")];
const timelineProgress = document.querySelector("#timelineProgress");
const tourButton = document.querySelector("#tourButton");
const projectCards = [...document.querySelectorAll(".project-card")];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelector("#year").textContent = new Date().getFullYear();

window.addEventListener("scroll", () => {
  navWrap.classList.toggle("scrolled", window.scrollY > 24);
});

menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const timelineObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("active");
      const index = timelineItems.indexOf(entry.target);
      timelineProgress.style.height = `${((index + 1) / timelineItems.length) * 100}%`;
    });
  },
  { threshold: 0.55 }
);

timelineItems.forEach((item) => timelineObserver.observe(item));

projectCards.forEach((card) => {
  if (prefersReducedMotion) return;

  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--tilt-x", `${-y * 8}deg`);
    card.style.setProperty("--tilt-y", `${x * 8}deg`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
});

let tourTimer;
tourButton.addEventListener("click", () => {
  clearInterval(tourTimer);
  let index = 0;
  timelineItems.forEach((item) => item.classList.remove("active"));
  document.querySelector("#work").scrollIntoView({ behavior: "smooth" });
  tourTimer = setInterval(() => {
    if (index >= timelineItems.length) {
      clearInterval(tourTimer);
      tourButton.querySelector(".tour-label").textContent = "Replay career tour";
      return;
    }
    const item = timelineItems[index];
    item.classList.add("active");
    item.scrollIntoView({ behavior: "smooth", block: "center" });
    timelineProgress.style.height = `${((index + 1) / timelineItems.length) * 100}%`;
    index += 1;
  }, 900);
});

const canvas = document.querySelector("#particleCanvas");
const context = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles = Array.from({ length: Math.min(42, Math.floor(window.innerWidth / 28)) }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.12,
    vy: (Math.random() - 0.5) * 0.12,
    radius: Math.random() * 1.2 + 0.3,
  }));
}

function drawParticles() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
    if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = "rgba(67, 230, 195, 0.28)";
    context.fill();
  });
  requestAnimationFrame(drawParticles);
}

resizeCanvas();
drawParticles();
window.addEventListener("resize", resizeCanvas);
