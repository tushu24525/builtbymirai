/* ============================================================
   MIRAI — VANILLA JAVASCRIPT
   Production interactions + graceful GSAP enhancement
   ============================================================ */

(() => {
  "use strict";

  const CONFIG = {
    whatsappNumber: "9123340420",
    cyclingPhrases: [
      "Next level.",
      "More visible.",
      "More powerful.",
      "Built better."
    ],
    cyclingInterval: 2800,
    maxTiltAngle: 4.5,
    magneticStrength: 0.22
  };

  const STATE = {
    isTouch: false,
    prefersReducedMotion: false,
    phraseIndex: 0,
    menuOpen: false,
    gsap: false,
    scrollTrigger: false
  };

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  const DOM = {
    header: $("#siteHeader"),
    hamburger: $("#hamburgerBtn"),
    mobileMenu: $("#mobileMenu"),
    cycling: $("#cyclingText"),
    heroVisual: $("#heroVisual"),
    glow: $("#ambientGlowTop"),
    form: $("#projectForm"),
    status: $("#formStatus"),
    packageSelect: $("#packageSelect"),
    directWhatsApp: $("#directWhatsAppBtn"),
    formWhatsApp: $("#formWhatsAppBtn"),
    year: $("#currentYear"),

    fields: {
      name: $("#clientName"),
      business: $("#businessName"),
      email: $("#clientEmail"),
      details: $("#projectDetails")
    },

    errors: {
      name: $("#nameError"),
      business: $("#businessError"),
      email: $("#emailError"),
      details: $("#detailsError")
    }
  };

  function init() {
    STATE.isTouch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches;

    STATE.prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    initHeader();
    initMobileMenu();
    initSmoothScroll();
    initCycling();
    initPointerParallax();
    initTilt();
    initMagnetic();
    initPackages();
    initForm();
    initWhatsApp();
    initButtons();
    initFooter();
    initAnimations();
    initAccessibility();

    document.body.classList.add("mirai-ready");
  }

  /* ============================================================
     HEADER
  ============================================================ */

  function initHeader() {
    if (!DOM.header) return;

    const update = () => {
      DOM.header.classList.toggle(
        "nav-scrolled",
        window.scrollY > 35
      );
    };

    update();

    window.addEventListener(
      "scroll",
      update,
      { passive: true }
    );
  }

  /* ============================================================
     MOBILE MENU
  ============================================================ */

  function initMobileMenu() {
    if (!DOM.hamburger || !DOM.mobileMenu) return;

    DOM.hamburger.addEventListener(
      "click",
      (event) => {
        event.stopPropagation();
        toggleMenu();
      }
    );

    $$(
      ".mobile-nav-link, .mobile-cta-link",
      DOM.mobileMenu
    ).forEach((link) => {
      link.addEventListener(
        "click",
        () => toggleMenu(false)
      );
    });

    document.addEventListener(
      "keydown",
      (event) => {
        if (
          event.key === "Escape" &&
          STATE.menuOpen
        ) {
          toggleMenu(false);
        }
      }
    );

    document.addEventListener(
      "click",
      (event) => {
        if (!STATE.menuOpen) return;

        if (
          !DOM.mobileMenu.contains(event.target) &&
          !DOM.hamburger.contains(event.target)
        ) {
          toggleMenu(false);
        }
      }
    );
  }

  function toggleMenu(force) {
    if (
      !DOM.hamburger ||
      !DOM.mobileMenu
    ) {
      return;
    }

    STATE.menuOpen =
      typeof force === "boolean"
        ? force
        : !STATE.menuOpen;

    DOM.hamburger.classList.toggle(
      "active",
      STATE.menuOpen
    );

    DOM.hamburger.setAttribute(
      "aria-expanded",
      String(STATE.menuOpen)
    );

    DOM.hamburger.setAttribute(
      "aria-label",
      STATE.menuOpen
        ? "Close menu"
        : "Open menu"
    );

    DOM.mobileMenu.classList.toggle(
      "open",
      STATE.menuOpen
    );

    DOM.mobileMenu.setAttribute(
      "aria-hidden",
      String(!STATE.menuOpen)
    );

    document.body.classList.toggle(
      "drawer-open",
      STATE.menuOpen
    );
  }

  /* ============================================================
     SMOOTH SCROLL
  ============================================================ */

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(
      (anchor) => {
        anchor.addEventListener(
          "click",
          (event) => {
            const id =
              anchor.getAttribute("href");

            if (!id || id === "#") return;

            let target;

            try {
              target =
                document.querySelector(id);
            } catch {
              return;
            }

            if (!target) return;

            event.preventDefault();

            const offset = DOM.header
              ? DOM.header.offsetHeight + 8
              : 85;

            const top =
              target.getBoundingClientRect()
                .top +
              window.scrollY -
              offset;

            window.scrollTo({
              top,
              behavior:
                STATE.prefersReducedMotion
                  ? "auto"
                  : "smooth"
            });
          }
        );
      }
    );
  }

  /* ============================================================
     HERO CYCLING TEXT
  ============================================================ */

  function initCycling() {
    if (
      !DOM.cycling ||
      STATE.prefersReducedMotion
    ) {
      return;
    }

    window.setInterval(() => {
      STATE.phraseIndex =
        (STATE.phraseIndex + 1) %
        CONFIG.cyclingPhrases.length;

      if (
        STATE.gsap &&
        window.gsap
      ) {
        gsap.to(DOM.cycling, {
          opacity: 0,
          y: -8,
          duration: 0.22,

          onComplete: () => {
            DOM.cycling.textContent =
              CONFIG.cyclingPhrases[
                STATE.phraseIndex
              ];

            gsap.fromTo(
              DOM.cycling,
              {
                opacity: 0,
                y: 8
              },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: "power3.out"
              }
            );
          }
        });
      } else {
        DOM.cycling.textContent =
          CONFIG.cyclingPhrases[
            STATE.phraseIndex
          ];
      }
    }, CONFIG.cyclingInterval);
  }

  /* ============================================================
     POINTER PARALLAX
  ============================================================ */

  function initPointerParallax() {
    if (
      STATE.isTouch ||
      STATE.prefersReducedMotion
    ) {
      return;
    }

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;

    window.addEventListener(
      "mousemove",
      (event) => {
        tx =
          (event.clientX /
            window.innerWidth -
            0.5) *
          28;

        ty =
          (event.clientY /
            window.innerHeight -
            0.5) *
          28;

        $$(".tilt-card").forEach(
          (card) => {
            const rect =
              card.getBoundingClientRect();

            card.style.setProperty(
              "--mouse-x",
              `${event.clientX - rect.left}px`
            );

            card.style.setProperty(
              "--mouse-y",
              `${event.clientY - rect.top}px`
            );
          }
        );
      },
      {
        passive: true
      }
    );

    const render = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;

      if (DOM.heroVisual) {
        DOM.heroVisual.style.transform =
          `translate3d(
            ${cx * 0.45}px,
            ${cy * 0.45}px,
            0
          )`;
      }

      if (DOM.glow) {
        DOM.glow.style.transform =
          `translate3d(
            ${cx * 0.2}px,
            ${cy * 0.2}px,
            0
          )`;
      }

      frame =
        requestAnimationFrame(render);
    };

    frame =
      requestAnimationFrame(render);

    window.addEventListener(
      "pagehide",
      () => {
        cancelAnimationFrame(frame);
      },
      {
        once: true
      }
    );
  }

  /* ============================================================
     3D CARD TILT
  ============================================================ */

  function initTilt() {
    if (
      STATE.isTouch ||
      STATE.prefersReducedMotion
    ) {
      return;
    }

    $$(".tilt-card").forEach(
      (card) => {
        card.addEventListener(
          "mousemove",
          (event) => {
            const rect =
              card.getBoundingClientRect();

            if (
              !rect.width ||
              !rect.height
            ) {
              return;
            }

            const x =
              event.clientX -
              rect.left;

            const y =
              event.clientY -
              rect.top;

            const rx =
              ((y / rect.height) - 0.5) *
              -CONFIG.maxTiltAngle;

            const ry =
              ((x / rect.width) - 0.5) *
              CONFIG.maxTiltAngle;

            if (
              STATE.gsap &&
              window.gsap
            ) {
              gsap.to(card, {
                rotateX: rx,
                rotateY: ry,
                y: -4,
                duration: 0.3,
                overwrite: true,
                ease: "power2.out"
              });
            } else {
              card.style.transform =
                `perspective(900px)
                 rotateX(${rx}deg)
                 rotateY(${ry}deg)
                 translateY(-4px)`;
            }
          }
        );

        card.addEventListener(
          "mouseleave",
          () => {
            if (
              STATE.gsap &&
              window.gsap
            ) {
              gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                y: 0,
                duration: 0.5,
                overwrite: true,
                ease: "power3.out"
              });
            } else {
              card.style.transform = "";
            }
          }
        );
      }
    );
  }

  /* ============================================================
     MAGNETIC BUTTONS
  ============================================================ */

  function initMagnetic() {
    if (
      STATE.isTouch ||
      STATE.prefersReducedMotion
    ) {
      return;
    }

    $$(".magnetic").forEach(
      (button) => {
        button.addEventListener(
          "mousemove",
          (event) => {
            const rect =
              button.getBoundingClientRect();

            const x =
              event.clientX -
              rect.left -
              rect.width / 2;

            const y =
              event.clientY -
              rect.top -
              rect.height / 2;

            const strength =
              button.classList.contains(
                "nav-cta"
              )
                ? 0.15
                : CONFIG.magneticStrength;

            if (
              STATE.gsap &&
              window.gsap
            ) {
              gsap.to(button, {
                x: x * strength,
                y: y * strength,
                duration: 0.3,
                overwrite: true,
                ease: "power3.out"
              });
            } else {
              button.style.transform =
                `translate(
                  ${x * strength}px,
                  ${y * strength}px
                )`;
            }
          }
        );

        button.addEventListener(
          "mouseleave",
          () => {
            if (
              STATE.gsap &&
              window.gsap
            ) {
              gsap.to(button, {
                x: 0,
                y: 0,
                duration: 0.45,
                overwrite: true,
                ease: "elastic.out(1,.55)"
              });
            } else {
              button.style.transform = "";
            }
          }
        );
      }
    );
  }

  /* ============================================================
     PACKAGE BUTTONS
  ============================================================ */

  function initPackages() {
    $$(".package-btn").forEach(
      (button) => {
        button.addEventListener(
          "click",
          () => {
            if (DOM.packageSelect) {
              DOM.packageSelect.value =
                button.dataset.package ||
                "";
            }

            const contact =
              $("#contact");

            if (!contact) return;

            const offset =
              DOM.header
                ? DOM.header.offsetHeight + 8
                : 85;

            const top =
              contact.getBoundingClientRect()
                .top +
              window.scrollY -
              offset;

            window.scrollTo({
              top,
              behavior:
                STATE.prefersReducedMotion
                  ? "auto"
                  : "smooth"
            });

            window.setTimeout(
              () => {
                DOM.fields.name?.focus();
              },
              STATE.prefersReducedMotion
                ? 0
                : 650
            );
          }
        );
      }
    );
  }

  /* ============================================================
     CONTACT FORM
  ============================================================ */

  function initForm() {
    if (!DOM.form) return;

    DOM.form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        clearErrors();

        const name =
          value(DOM.fields.name);

        const business =
          value(DOM.fields.business);

        const email =
          value(DOM.fields.email);

        const details =
          value(DOM.fields.details);

        let valid = true;

        if (!name) {
          showError(
            DOM.errors.name,
            "Please enter your name."
          );

          valid = false;
        }

        if (!business) {
          showError(
            DOM.errors.business,
            "Please enter your business name."
          );

          valid = false;
        }

        if (!email) {
          showError(
            DOM.errors.email,
            "Please enter your email."
          );

          valid = false;
        } else if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email
          )
        ) {
          showError(
            DOM.errors.email,
            "Please enter a valid email address."
          );

          valid = false;
        }

        if (!details) {
          showError(
            DOM.errors.details,
            "Please tell us about your project."
          );

          valid = false;
        }

        if (!valid) {
          setStatus(
            "Please check the highlighted fields.",
            "error"
          );

          return;
        }

        setStatus(
          "Opening WhatsApp with your project details…",
          "success"
        );

        window.setTimeout(
          () => {
            openWhatsApp(
              buildMessage()
            );
          },
          220
        );
      }
    );

    Object.values(
      DOM.fields
    ).forEach((field) => {
      field?.addEventListener(
        "input",
        () => {
          const key =
            Object.keys(
              DOM.fields
            ).find(
              (k) =>
                DOM.fields[k] === field
            );

          if (
            key &&
            DOM.errors[key]
          ) {
            hideError(
              DOM.errors[key]
            );
          }

          if (DOM.status) {
            DOM.status.textContent = "";
            DOM.status.className =
              "form-status";
          }
        }
      );
    });
  }

  function value(input) {
    return input
      ? input.value.trim()
      : "";
  }

  function clearErrors() {
    Object.values(
      DOM.errors
    ).forEach(hideError);
  }

  function showError(
    element,
    message
  ) {
    if (!element) return;

    element.textContent =
      message;

    element.hidden = false;

    element.classList.add(
      "visible"
    );
  }

  function hideError(element) {
    if (!element) return;

    element.textContent = "";

    element.hidden = true;

    element.classList.remove(
      "visible"
    );
  }

  function setStatus(
    message,
    type
  ) {
    if (!DOM.status) return;

    DOM.status.textContent =
      message;

    DOM.status.className =
      `form-status ${type}`;
  }

  /* ============================================================
     WHATSAPP MESSAGE
  ============================================================ */

  function buildMessage() {
    const parts = [
      "Hi Mirai! I'd like to discuss a project."
    ];

    const name =
      value(DOM.fields.name);

    const business =
      value(DOM.fields.business);

    const email =
      value(DOM.fields.email);

    const pack =
      DOM.packageSelect
        ? DOM.packageSelect.value.trim()
        : "";

    const details =
      value(DOM.fields.details);

    if (name) {
      parts.push(
        `\nName: ${name}`
      );
    }

    if (business) {
      parts.push(
        `Business: ${business}`
      );
    }

    if (email) {
      parts.push(
        `Email: ${email}`
      );
    }

    if (pack) {
      parts.push(
        `Interested in: ${pack}`
      );
    }

    if (details) {
      parts.push(
        `\nProject details:\n${details}`
      );
    }

    return parts.join("\n");
  }

  /* ============================================================
     WHATSAPP
  ============================================================ */

  function initWhatsApp() {
    DOM.directWhatsApp?.addEventListener(
      "click",
      (event) => {
        event.preventDefault();

        openWhatsApp(
          "Hi Mirai! I'd like to discuss a project."
        );
      }
    );

    DOM.formWhatsApp?.addEventListener(
      "click",
      () => {
        openWhatsApp(
          buildMessage()
        );
      }
    );
  }

  function openWhatsApp(message) {
    let number =
      String(
        CONFIG.whatsappNumber
      ).replace(/\D/g, "");

    if (number.length === 10) {
      number = `91${number}`;
    }

    if (!number) return;

    const url =
      `https://wa.me/${number}?text=${encodeURIComponent(
        message ||
          "Hi Mirai! I'd like to discuss a project."
      )}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /* ============================================================
     BUTTON PRESS EFFECT
  ============================================================ */

  function initButtons() {
    $$("a, button").forEach(
      (button) => {
        if (
          button.classList.contains(
            "magnetic"
          )
        ) {
          return;
        }

        const press = () =>
          button.classList.add(
            "is-pressed"
          );

        const release = () =>
          button.classList.remove(
            "is-pressed"
          );

        button.addEventListener(
          "mousedown",
          press
        );

        button.addEventListener(
          "mouseup",
          release
        );

        button.addEventListener(
          "mouseleave",
          release
        );

        button.addEventListener(
          "touchend",
          release,
          {
            passive: true
          }
        );
      }
    );
  }

  /* ============================================================
     FOOTER
  ============================================================ */

  function initFooter() {
    if (DOM.year) {
      DOM.year.textContent =
        new Date().getFullYear();
    }
  }

  /* ============================================================
     ACCESSIBILITY
  ============================================================ */

  function initAccessibility() {
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Tab") {
          document.body.classList.add(
            "keyboard-user"
          );
        }
      }
    );

    document.addEventListener(
      "mousedown",
      () => {
        document.body.classList.remove(
          "keyboard-user"
        );
      }
    );

    document.addEventListener(
      "touchstart",
      () => {
        document.body.classList.remove(
          "keyboard-user"
        );
      },
      {
        passive: true
      }
    );
  }

  /* ============================================================
     GSAP + SCROLLTRIGGER
  ============================================================ */

  function initAnimations() {
    if (
      typeof window.gsap ===
      "undefined"
    ) {
      return;
    }

    STATE.gsap = true;

    if (
      typeof window.ScrollTrigger !==
      "undefined"
    ) {
      STATE.scrollTrigger = true;

      gsap.registerPlugin(
        ScrollTrigger
      );
    }

    if (
      STATE.prefersReducedMotion
    ) {
      return;
    }

    const heroItems =
      $$(
        ".hero-eyebrow, .hero-title .hero-line, .cycling-wrap, .hero-description, .hero-actions, .hero-meta"
      );

    if (heroItems.length) {
      gsap.from(
        heroItems,
        {
          opacity: 0,
          y: 28,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.1
        }
      );
    }

    if (!STATE.scrollTrigger) {
      return;
    }

    $$(
      ".section-header, .service-card, .package-card, .process-card, .why-item, .work-card, .about-copy, .contact-form-wrapper"
    ).forEach((element) => {
      gsap.from(
        element,
        {
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          },

          opacity: 0,
          y: 34,
          duration: 0.7,
          ease: "power3.out"
        }
      );
    });

    $$(".ambient-glow").forEach(
      (glow) => {
        const section =
          glow.closest("section") ||
          glow;

        gsap.to(
          glow,
          {
            y: 70,
            ease: "none",

            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      }
    );
  }

  /* ============================================================
     START MIRAI
  ============================================================ */

  if (
    document.readyState ===
    "loading"
  ) {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      {
        once: true
      }
    );
  } else {
    init();
  }

})();