/* Progressive enhancement for the futuristic homepage. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = document.querySelector(".future-scene");

  // Add scroll reveals only when the browser can observe them.
  const revealTargets = document.querySelectorAll(
    ".focus-strip, .creative-section, .work-card, .learning-feature, .journal-grid, .contact-section"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    revealTargets.forEach((element, index) => {
      element.setAttribute("data-reveal", "");
      if (element.classList.contains("work-card")) {
        element.style.setProperty("--reveal-delay", (index % 3) * 90 + "ms");
      }
    });

    document.body.classList.add("motion-enabled");
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -48px 0px" });

    revealTargets.forEach((element) => observer.observe(element));
  }

  // Small pointer parallax on fine-pointer devices; no continuous animation loop.
  if (scene && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    scene.addEventListener("pointermove", (event) => {
      const bounds = scene.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      scene.style.setProperty("--pointer-x", x.toFixed(3));
      scene.style.setProperty("--pointer-y", y.toFixed(3));
      scene.style.setProperty("--scene-tilt-x", (x * 9).toFixed(2) + "deg");
      scene.style.setProperty("--scene-tilt-y", (y * -7).toFixed(2) + "deg");
    }, { passive: true });

    scene.addEventListener("pointerleave", () => {
      scene.style.setProperty("--pointer-x", "0");
      scene.style.setProperty("--pointer-y", "0");
      scene.style.setProperty("--scene-tilt-x", "0deg");
      scene.style.setProperty("--scene-tilt-y", "0deg");
    }, { passive: true });
  }
})();
