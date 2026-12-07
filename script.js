(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav ---------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");

  const closeNav = () => {
    if (!navLinks || !hamburger) return;
    navLinks.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  };

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector(".site-header");
  const backToTop = document.getElementById("back-to-top");

  const onScrollChrome = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (backToTop) backToTop.classList.toggle("visible", y > 480);
  };

  window.addEventListener("scroll", onScrollChrome, { passive: true });
  onScrollChrome();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Active section highlighting ---------- */
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".nav-link[data-section]");

  const setActiveNav = () => {
    const offset = window.scrollY + 100;
    let current = "home";

    sections.forEach((section) => {
      if (section.offsetTop <= offset) {
        current = section.id;
      }
    });

    navItems.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === current);
    });
  };

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* ---------- Typing effect ---------- */
  const typedEl = document.getElementById("typed-text");
  const phrases = [
    "Frontend Developer",
    "Business Analyst",
    "Cloud Enthusiast",
    "Security Enthusiast",
  ];

  if (typedEl) {
    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const typeLoop = () => {
        const current = phrases[phraseIndex];

        if (!deleting) {
          typedEl.textContent = current.slice(0, charIndex + 1);
          charIndex += 1;
          if (charIndex === current.length) {
            deleting = true;
            setTimeout(typeLoop, 1600);
            return;
          }
        } else {
          typedEl.textContent = current.slice(0, charIndex - 1);
          charIndex -= 1;
          if (charIndex === 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
          }
        }

        setTimeout(typeLoop, deleting ? 40 : 75);
      };

      typeLoop();
    }
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  const revealInView = () => {
    revealEls.forEach((el) => {
      if (el.classList.contains("visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 40) {
        el.classList.add("visible");
      }
    });
  };

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -5% 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
    revealInView();
    window.addEventListener("scroll", revealInView, { passive: true });
    window.addEventListener("resize", revealInView);
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Project filters ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  filterBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
  });

  /* ---------- Contact form validation + Formspree ---------- */
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (fieldId, message) => {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(`${fieldId}-error`);
    if (input) input.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
  };

  const validateForm = () => {
    let valid = true;
    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const subject = document.getElementById("subject");
    const message = document.getElementById("message");

    if (!name || name.value.trim().length < 2) {
      setError("name", "Please enter your name (at least 2 characters).");
      valid = false;
    } else {
      setError("name", "");
    }

    if (!email || !emailPattern.test(email.value.trim())) {
      setError("email", "Please enter a valid email address.");
      valid = false;
    } else {
      setError("email", "");
    }

    if (!subject || subject.value.trim().length < 3) {
      setError("subject", "Please enter a subject (at least 3 characters).");
      valid = false;
    } else {
      setError("subject", "");
    }

    if (!message || message.value.trim().length < 10) {
      setError("message", "Please write a message (at least 10 characters).");
      valid = false;
    } else {
      setError("message", "");
    }

    return valid;
  };

  if (form) {
    ["name", "email", "subject", "message"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => setError(id, ""));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!formStatus || !submitBtn) return;

      formStatus.textContent = "";
      formStatus.className = "form-status";

      if (!validateForm()) {
        formStatus.textContent = "Please fix the highlighted fields and try again.";
        formStatus.classList.add("error");
        return;
      }

      const btnLabel = submitBtn.querySelector("span");
      submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "Sending...";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          form.reset();
          formStatus.textContent = "Message sent successfully. Thank you, I'll get back to you soon.";
          formStatus.classList.add("success");
        } else {
          let detail = "Something went wrong. Please try again or email me directly.";
          try {
            const data = await response.json();
            if (data && data.errors) {
              detail = data.errors.map((err) => err.message).join(" ");
            }
          } catch (_) {
            /* ignore parse errors */
          }
          formStatus.textContent = detail;
          formStatus.classList.add("error");
        }
      } catch (_) {
        formStatus.textContent =
          "Unable to send right now. Please email seagabophelo@gmail.com directly.";
        formStatus.classList.add("error");
      } finally {
        submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = "Send Message";
      }
    });
  }
})();
