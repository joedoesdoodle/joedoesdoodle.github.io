// Active le menu mobile et les animations (le site reste lisible sans JavaScript)
document.documentElement.classList.add("js");

// En-tête et menu mobile
(() => {
  const header = document.querySelector(".site-header");
  const button = header.querySelector(".menu-toggle");
  const setMenu = (open) => {
    header.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", open);
    button.textContent = open ? "Close" : "Menu";
  };
  button.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // Masqué en descendant, réaffiché en remontant
  let lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) <= 3 && y >= 24) return;
      header.classList.toggle("header-hidden", delta > 0 && y > 100);
      if (header.classList.contains("header-hidden")) setMenu(false);
      lastY = y;
    },
    { passive: true },
  );
})();

// Apparition du grand logo
(() => {
  const logo = document.querySelector(".reveal-logo");
  if (!logo) return;
  if (!("IntersectionObserver" in window)) return logo.classList.add("is-visible");
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      logo.classList.add("is-visible");
      observer.disconnect();
    },
    { threshold: 0.18 },
  ).observe(logo);
})();

// Formulaire d'appel
(() => {
  const form = document.querySelector(".contact-form");
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = document.querySelector(".form-status");
  const label = button.innerHTML;
  form.querySelector('[name="_next"]').value = new URL("merci.html", location.href).href;
  form.addEventListener("submit", (e) => {
    if (location.protocol === "file:") {
      e.preventDefault();
      status.textContent = "The form only works on the online site, not on a local file.";
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
  });
  window.addEventListener("pageshow", () => {
    button.disabled = false;
    button.innerHTML = label;
  });
})();
