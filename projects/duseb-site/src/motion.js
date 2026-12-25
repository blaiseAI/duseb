// Apply entrances once. Content is readable even if this script never runs.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || !window.IntersectionObserver) return;

  const root = document.documentElement;
  const finish = () => {
    document
      .querySelectorAll(".arriving")
      .forEach((node) => node.classList.remove("arriving"));
  };

  // Focus jumps must never wait for decoration or a scroll reveal.
  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (root.hasAttribute("data-keyboard")) return;
    root.dataset.keyboard = "";
    document.addEventListener("pointermove", usePointer, {
      passive: true,
      once: true,
    });
    finish();
  });
  function usePointer() {
    if (root.hasAttribute("data-keyboard")) delete root.dataset.keyboard;
  }
  document.addEventListener("pointerdown", usePointer, { passive: true });
  document.addEventListener("wheel", usePointer, { passive: true });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      observer.unobserve(node);
      if (root.hasAttribute("data-keyboard") || document.hidden) continue;
      node.classList.add("arriving");
      node.addEventListener(
        "animationend",
        () => node.classList.remove("arriving"),
        { once: true },
      );
    }
  });
  document
    .querySelectorAll(
      ".story > h2, .art img, .practice h2, .invite figure, footer .lines, .lead figure, #intro h2",
    )
    .forEach((node) => observer.observe(node));

  motion.addEventListener("change", () => {
    if (motion.matches) {
      observer.disconnect();
      finish();
    }
  });
})();
