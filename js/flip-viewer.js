document.querySelectorAll("[data-flip-viewer]").forEach((viewer) => {
  const image = viewer.querySelector(".flip-image");
  const current = viewer.querySelector("[data-current]");
  const total = viewer.querySelector("[data-total]");
  const prev = viewer.querySelector(".prev");
  const next = viewer.querySelector(".next");

  // Placeholder sequence: duplicate the same placeholder until real panels are added.
  const source = image.getAttribute("src");
  const panels = [source, source, source, source];
  let index = 0;

  total.textContent = panels.length;
  function render() {
    image.src = panels[index];
    current.textContent = index + 1;
    prev.disabled = index === 0;
    next.disabled = index === panels.length - 1;
  }
  prev.addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });
  next.addEventListener("click", () => {
    if (index < panels.length - 1) {
      index++;
      render();
    }
  });
  render();
});
