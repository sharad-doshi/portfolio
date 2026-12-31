// Collapse a section after it has scrolled past the top of the page.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const compactView = window.matchMedia("(max-width: 860px), (max-height: 500px), (pointer: coarse)");
const sections = [...document.querySelectorAll(".collapse-section")];
let ignoreScrollUntil = 0;

// Keep reading uninterrupted on phones, short screens, and touch devices.
function skipCollapse() {
  return reduceMotion.matches || compactView.matches;
}

// Measure the open height so the collapse can animate.
function setBodyHeight(section) {
  const body = section.querySelector(".collapse-body");
  if (!body || section.classList.contains("is-collapsed")) return;
  body.style.maxHeight = skipCollapse() ? "" : body.scrollHeight + "px";
}

// Open or close one section and keep the current scroll position steady.
function setCollapsed(section, collapsed) {
  const toggle = section.querySelector(".collapse-toggle");
  const body = section.querySelector(".collapse-body");
  if (!toggle || !body) return;
  if (section.classList.contains("is-collapsed") === collapsed) return;

  const before = section.getBoundingClientRect().height;
  if (!collapsed) {
    section.classList.remove("is-collapsed");
    body.style.maxHeight = skipCollapse() ? "" : body.scrollHeight + "px";
  } else {
    body.style.maxHeight = body.scrollHeight + "px";
    section.classList.add("is-collapsed");
    body.style.maxHeight = "0px";
  }
  toggle.setAttribute("aria-expanded", String(!collapsed));

  const after = section.getBoundingClientRect().height;
  if (section.getBoundingClientRect().bottom < 0) {
    window.scrollBy(0, after - before);
  }
}

for (const section of sections) {
  const toggle = section.querySelector(".collapse-toggle");
  setBodyHeight(section);
  toggle?.addEventListener("click", () => {
    if (skipCollapse()) return;
    const collapsed = section.classList.contains("is-collapsed");
    setCollapsed(section, !collapsed);
    if (collapsed) {
      ignoreScrollUntil = Date.now() + 500;
      section.scrollIntoView({ block: "start", behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
  });
}

// Collapse sections that have left the viewport, and reopen them on the way back.
function syncSections() {
  if (Date.now() < ignoreScrollUntil) return;
  if (skipCollapse()) {
    for (const section of sections) setCollapsed(section, false);
    return;
  }

  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 8) setCollapsed(section, true);
    else if (rect.top < window.innerHeight && rect.bottom > 72) setCollapsed(section, false);
  }
}

window.addEventListener("scroll", syncSections, { passive: true });
window.addEventListener("resize", () => {
  for (const section of sections) setBodyHeight(section);
  syncSections();
});
compactView.addEventListener("change", () => {
  for (const section of sections) setBodyHeight(section);
  syncSections();
});
syncSections();
