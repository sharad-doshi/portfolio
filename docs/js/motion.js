// Run one-time entrance motion for counts, rows, and figure steps.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reduceMotion.matches) document.documentElement.classList.add("has-motion");

// Format a counted value with its original prefix, suffix, and commas.
function formatCount(value, el) {
  const prefix = el.dataset.countPrefix || "";
  const suffix = el.dataset.countSuffix || "";
  const text = el.dataset.countComma === "true" ? value.toLocaleString("en-US") : String(value);
  return prefix + text + suffix;
}

// Count one number from zero to its final value, then stop.
function countUp(el) {
  if (el.dataset.counted === "true") return;
  el.dataset.counted = "true";
  const end = Number(el.dataset.countTo);
  if (!Number.isFinite(end) || reduceMotion.matches) {
    el.textContent = formatCount(end, el);
    return;
  }

  const duration = 1100;
  const start = performance.now();
  el.textContent = formatCount(0, el);

  // Advance the count with an ease-out curve.
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = formatCount(Math.round(end * eased), el);
    if (progress < 1) window.requestAnimationFrame(tick);
    else el.textContent = formatCount(end, el);
  }

  window.requestAnimationFrame(tick);
}

// Light figure boxes in reading order so the flow is visible once.
function lightFigure(figure) {
  if (figure.dataset.lit === "true") return;
  figure.dataset.lit = "true";
  const visibleSteps = [...figure.querySelectorAll(".figure-sheet, .figure-callout")].filter((step) => !step.closest(".figure-state[hidden]"));
  const hiddenSteps = [...figure.querySelectorAll(".figure-state[hidden] .figure-sheet, .figure-state[hidden] .figure-callout")];
  if (reduceMotion.matches) {
    for (const step of [...visibleSteps, ...hiddenSteps]) step.classList.add("is-lit");
    return;
  }
  visibleSteps.forEach((step, index) => {
    window.setTimeout(() => step.classList.add("is-lit"), index * 180);
  });
  window.setTimeout(() => {
    for (const step of hiddenSteps) step.classList.add("is-lit");
  }, visibleSteps.length * 180);
}

// Start the figure sequence once any part of it is on screen.
function maybeLightFigures() {
  for (const figure of figures) {
    const rect = figure.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) lightFigure(figure);
  }
}

const countEls = [...document.querySelectorAll("[data-count-to]")];
const figures = [...document.querySelectorAll(".case-figure")];

if (reduceMotion.matches) {
  for (const el of countEls) el.dataset.counted = "true";
  for (const figure of figures) lightFigure(figure);
} else {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (entry.target.matches("[data-count-to]")) countUp(entry.target);
      if (entry.target.matches(".case-figure")) lightFigure(entry.target);
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

  for (const el of countEls) observer.observe(el);
  for (const figure of figures) observer.observe(figure);
  maybeLightFigures();
  window.addEventListener("scroll", maybeLightFigures, { passive: true });
  window.addEventListener("resize", maybeLightFigures);
}
