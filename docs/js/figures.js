// Toggle the visible state inside each case-study figure.
for (const figure of document.querySelectorAll(".case-figure")) {
  const controls = [...figure.querySelectorAll("button[aria-controls]")];

  // Show the panel named by the selected control.
  function showState(control) {
    for (const item of controls) {
      const selected = item === control;
      item.setAttribute("aria-pressed", String(selected));
      item.classList.remove("is-filling");
      const panel = figure.querySelector("#" + item.getAttribute("aria-controls"));
      if (!panel) continue;
      panel.hidden = !selected;
      if (selected) {
        for (const step of panel.querySelectorAll(".figure-sheet, .figure-callout")) {
          step.classList.add("is-lit");
        }
      }
    }
    control.classList.add("is-filling");
  }

  const active = controls.find((item) => item.getAttribute("aria-pressed") === "true");
  active?.classList.add("is-filling");

  for (const control of controls) {
    control.addEventListener("click", () => showState(control));
    control.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const index = controls.indexOf(control);
      const next = event.key === "ArrowRight"
        ? controls[(index + 1) % controls.length]
        : controls[(index - 1 + controls.length) % controls.length];
      next.focus();
      showState(next);
    });
  }
}
