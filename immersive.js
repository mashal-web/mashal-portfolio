/* Progressive 3D and interaction layer. Core site remains usable without WebGL/CDN. */
(() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const root = document.documentElement;
  let pointerFrame = 0;

  if (finePointer && !reduceMotion) {
    window.addEventListener("pointermove", (event) => {
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        root.style.setProperty("--im-pointer-x", event.clientX + "px");
        root.style.setProperty("--im-pointer-y", event.clientY + "px");
        pointerFrame = 0;
      });
    }, { passive: true });
  }

  const revealTargets = document.querySelectorAll(
    "main > section, main article, .pl-card, .pl-roadmap-grid article, .pl-controls"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("im-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach((element, index) => {
      if (element.matches(".creative-hero,.page-intro")) return;
      element.setAttribute("data-im-reveal", "");
      element.style.transitionDelay = (index % 4) * 45 + "ms";
      revealObserver.observe(element);
    });
  }

  const tiltTargets = document.querySelectorAll(
    ".work-card,.pl-card,.pl-roadmap-grid article,.project-card,.resource-card,.contact-card"
  );
  if (finePointer && !reduceMotion) {
    tiltTargets.forEach((card) => {
      card.setAttribute("data-im-tilt", "");
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 3.2).toFixed(2) +
          "deg) rotateY(" + (x * 3.2).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
    document.querySelectorAll(".creative-button,.pl-button,.hero-actions a").forEach((button) => {
      button.setAttribute("data-im-magnetic", "");
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        button.style.transform = "translate(" + (dx * .07).toFixed(1) + "px," + (dy * .09).toFixed(1) + "px)";
      });
      button.addEventListener("pointerleave", () => { button.style.transform = ""; });
    });
  }

  const scene = document.querySelector(".future-scene");
  const canvas = scene && scene.querySelector(".immersive-canvas");
  if (!scene || !canvas) return;

  const fallback = () => { canvas.hidden = true; scene.classList.remove("has-webgl"); };
  if (!("WebGLRenderingContext" in window) || reduceMotion && window.innerWidth < 700) {
    fallback();
    return;
  }

  import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js")
    .then((THREE) => {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: window.innerWidth > 700, powerPreference: "low-power" });
      } catch (_) { fallback(); return; }

      const width = Math.max(1, scene.clientWidth);
      const height = Math.max(1, scene.clientHeight);
      const world = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, .1, 100);
      camera.position.set(0, 0, 9.5);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1 : 1.45));
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

      const rig = new THREE.Group();
      world.add(rig);
      const coreGeometry = new THREE.TorusKnotGeometry(1.03, .27, 170, 18, 2, 5);
      const coreMaterial = new THREE.MeshStandardMaterial({
        color: 0x7cecff, metalness: .72, roughness: .23,
        emissive: 0x092b4b, emissiveIntensity: .8, wireframe: false
      });
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      rig.add(core);

      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.82, 2),
        new THREE.MeshBasicMaterial({ color: 0x5cecff, wireframe: true, transparent: true, opacity: .2 })
      );
      rig.add(shell);

      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x9b8cff, transparent: true, opacity: .62 });
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.25, .008, 8, 180), ringMaterial);
      ringA.rotation.set(.9, .25, .2); rig.add(ringA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.55, .006, 8, 180),
        new THREE.MeshBasicMaterial({ color: 0x5cecff, transparent: true, opacity: .42 }));
      ringB.rotation.set(1.35, -.45, .5); rig.add(ringB);

      world.add(new THREE.HemisphereLight(0x9bdfff, 0x101020, 1.5));
      const key = new THREE.PointLight(0x5cecff, 24, 16); key.position.set(3, 3, 5); world.add(key);
      const violet = new THREE.PointLight(0x9874ff, 18, 14); violet.position.set(-3, -2, 3); world.add(violet);

      const count = window.innerWidth < 700 ? 180 : 360;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - .5) * 8;
        positions[i * 3 + 1] = (Math.random() - .5) * 8;
        positions[i * 3 + 2] = (Math.random() - .5) * 5;
      }
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(particleGeometry,
        new THREE.PointsMaterial({ color: 0x9befff, size: .018, transparent: true, opacity: .58 }));
      world.add(particles);

      let targetX = 0, targetY = 0, raf = 0, active = true;
      const onPointer = (event) => {
        const rect = scene.getBoundingClientRect();
        targetY = ((event.clientX - rect.left) / rect.width - .5) * .5;
        targetX = ((event.clientY - rect.top) / rect.height - .5) * .35;
      };
      if (finePointer && !reduceMotion) scene.addEventListener("pointermove", onPointer, { passive: true });

      const resize = () => {
        const w = Math.max(1, scene.clientWidth), h = Math.max(1, scene.clientHeight);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1 : 1.45));
        renderer.setSize(w, h, false);
      };
      const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
      if (resizeObserver) resizeObserver.observe(scene);
      else window.addEventListener("resize", resize, { passive: true });

      const render = (time) => {
        if (!active) return;
        const t = time * .00022;
        if (!reduceMotion) {
          rig.rotation.y += (targetY - rig.rotation.y) * .035;
          rig.rotation.x += (targetX - rig.rotation.x) * .035;
          core.rotation.x = t * .7; core.rotation.y = t * 1.1;
          shell.rotation.y = -t * .55; shell.rotation.x = t * .22;
          ringA.rotation.z = t * .42; ringB.rotation.y = -t * .3;
          particles.rotation.y = t * .045;
        }
        renderer.render(world, camera);
        if (!reduceMotion) raf = requestAnimationFrame(render);
      };
      const visibility = new IntersectionObserver((entries) => {
        active = entries.some((entry) => entry.isIntersecting);
        if (active && !reduceMotion && !raf) raf = requestAnimationFrame(render);
        if (!active && raf) { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0.01 });
      visibility.observe(scene);
      scene.classList.add("has-webgl");
      canvas.hidden = false;
      render(0);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
        else if (active && !reduceMotion && !raf) raf = requestAnimationFrame(render);
      });
    })
    .catch(fallback);
})();