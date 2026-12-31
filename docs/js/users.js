// Tick the About user count up slowly from 2679 toward 3000.
const countEl = document.getElementById("user-count");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const startCount = 2679;
const endCount = 3000;
const tickMs = 2800;
const highlightMs = 900;

// Format the count with a thousands separator.
function formatCount(value) {
  return value.toLocaleString("en-US");
}

// Build one rolling digit column for the odometer.
function digitColumn(digit) {
  const column = document.createElement("span");
  column.className = "digit";
  const strip = document.createElement("span");
  strip.className = "digit-strip";
  for (let n = 0; n <= 9; n += 1) {
    const cell = document.createElement("span");
    cell.textContent = String(n);
    strip.appendChild(cell);
  }
  strip.style.transform = "translateY(-" + digit + "em)";
  column.appendChild(strip);
  return column;
}

// Draw the current count as rolling digits, with a trailing tilde at 3000.
function renderCount(value) {
  const text = formatCount(Math.min(value, endCount));
  countEl.dataset.value = text;
  countEl.setAttribute("aria-label", (value >= endCount ? "About " : "") + formatCount(Math.min(value, endCount)) + " users of tools");
  countEl.replaceChildren();

  for (const char of text) {
    if (char === ",") {
      const sep = document.createElement("span");
      sep.className = "digit-sep";
      sep.textContent = ",";
      countEl.appendChild(sep);
    } else {
      countEl.appendChild(digitColumn(Number(char)));
    }
  }

  if (value >= endCount) {
    const tilde = document.createElement("span");
    tilde.className = "digit-sep";
    tilde.textContent = "~";
    countEl.appendChild(tilde);
  }
}

// Roll any digit that changed to its new value.
function tickCount(value) {
  const text = formatCount(Math.min(value, endCount));
  const previous = countEl.dataset.value || "";
  if (previous.length !== text.length) {
    renderCount(value);
    return;
  }

  countEl.dataset.value = text;
  countEl.setAttribute("aria-label", formatCount(value) + " users of tools");
  const columns = [...countEl.querySelectorAll(".digit")];
  const digits = [...text].filter((char) => char !== ",");
  columns.forEach((column, index) => {
    const strip = column.querySelector(".digit-strip");
    const nextDigit = digits[index];
    const previousDigit = [...previous].filter((char) => char !== ",")[index];
    strip.style.transform = "translateY(-" + nextDigit + "em)";
    column.classList.toggle("is-changing", nextDigit !== previousDigit);
  });

  window.setTimeout(() => {
    for (const column of columns) column.classList.remove("is-changing");
  }, highlightMs);

  if (value >= endCount && !countEl.querySelector(".digit-tilde")) {
    const tilde = document.createElement("span");
    tilde.className = "digit-sep digit-tilde";
    tilde.textContent = "~";
    countEl.appendChild(tilde);
    countEl.setAttribute("aria-label", "About " + formatCount(endCount) + " users of tools");
  }
}

if (countEl) {
  if (reduceMotion.matches) {
    renderCount(endCount);
  } else {
    let current = startCount;
    renderCount(current);
    const timer = window.setInterval(() => {
      current += 1;
      tickCount(current);
      if (current >= endCount) window.clearInterval(timer);
    }, tickMs);
  }
}
