// Toggle the visible state inside each case-study figure.
for (const figure of document.querySelectorAll(".case-figure")) {
  const controls = [...figure.querySelectorAll("button[aria-controls]")];

  // Show the panel named by the selected control.
  function showState(control) {
    for (const item of controls) {
      const selected = item === control;
      item.setAttribute("aria-pressed", String(selected));
      const panel = figure.querySelector("#" + item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    }
  }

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
