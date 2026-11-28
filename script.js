document.addEventListener("DOMContentLoaded", () => {
  // Set current year in footer
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Global ambient starfield particle canvas
  const starCanvas = document.getElementById("bg-starfield");
  if (starCanvas instanceof HTMLCanvasElement) {
    const ctx = starCanvas.getContext("2d");
    let stars = [];
    let animId = 0;

    function initStars() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      starCanvas.width = width * dpr;
      starCanvas.height = height * dpr;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const count = Math.min(Math.floor((width * height) / 14000), 110);
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.4,
        alpha: Math.random() * 0.45 + 0.15,
        speed: Math.random() * 0.14 + 0.04,
        isLime: idx % 4 === 0,
      }));
    }

    function drawStars() {
      if (!ctx) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        if (!reducedMotion) {
          s.y -= s.speed;
          if (s.y < -4) {
            s.y = height + 4;
            s.x = Math.random() * width;
          }
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.isLime
          ? `rgba(200, 243, 29, ${s.alpha})`
          : `rgba(244, 245, 243, ${s.alpha * 0.85})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(drawStars);
      }
    }

    initStars();
    drawStars();

    window.addEventListener("resize", () => {
      if (animId) window.cancelAnimationFrame(animId);
      initStars();
      drawStars();
    });
  }

  // Smooth scroll-reveal + SEO metric counter animations
  const revealElements = document.querySelectorAll("[data-reveal]");
  const countElements = document.querySelectorAll("[data-count-target]");

  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";
    const target = Number(el.getAttribute("data-count-target") || "0");
    const suffix = el.getAttribute("data-count-suffix") || "";
    if (!target || reducedMotion) {
      el.textContent = `${target.toLocaleString()}${suffix}`;
      return;
    }

    const duration = 900;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current.toLocaleString()}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  if (!reducedMotion && "IntersectionObserver" in window && revealElements.length > 0) {
    document.documentElement.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            const counters = entry.target.querySelectorAll("[data-count-target]");
            counters.forEach((counter) => animateCounter(counter));
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-revealed"));
    countElements.forEach((el) => animateCounter(el));
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      primaryNav.classList.toggle("is-open", !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
      });
    });
  }

  // Active nav highlighting on scroll
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const href = link.getAttribute("href");
              link.classList.toggle("is-active", href === `#${activeId}`);
            });
          }
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Project category filter tabs
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectRows = document.querySelectorAll(".showcase-project-row");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filterValue = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((otherBtn) => {
        const isSelected = otherBtn === btn;
        otherBtn.classList.toggle("is-active", isSelected);
        otherBtn.setAttribute("aria-selected", String(isSelected));
      });

      projectRows.forEach((row) => {
        const category = row.getAttribute("data-category") || "";
        const shouldShow = filterValue === "all" || category === filterValue;
        row.hidden = !shouldShow;
        if (shouldShow) {
          row.classList.add("is-revealed");
        }
      });
    });
  });

  // Copy email button
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.getAttribute("data-copy-value") || "shafquatali1819@gmail.com";
      const originalLabel = "Copy Email Address";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const tempInput = document.createElement("input");
          tempInput.value = value;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = originalLabel;
        }, 2000);
      } catch {
        copyBtn.textContent = "shafquatali1819@gmail.com";
        window.setTimeout(() => {
          copyBtn.textContent = originalLabel;
        }, 2000);
      }
    });
  }

  // Lightbox Modal
  const lightbox = document.getElementById("lightbox-overlay");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const mediaButtons = document.querySelectorAll("[data-lightbox-src]");
  let lastFocusedEl = null;

  function openLightbox(btn) {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxCaption) return;
    lastFocusedEl = document.activeElement;
    const src = btn.getAttribute("data-lightbox-src") || "";
    const title = btn.getAttribute("data-lightbox-title") || "";
    const caption = btn.getAttribute("data-lightbox-caption") || "";

    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) {
      lightboxImg.src = "";
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  mediaButtons.forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(btn));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // Contact form validation & submission (Name, Email, Message)
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const errorName = document.getElementById("error-name");
  const errorEmail = document.getElementById("error-email");
  const errorMessage = document.getElementById("error-message");
  const formStatus = document.getElementById("form-status");

  function clearFieldError(inputEl, errorEl) {
    if (inputEl) inputEl.classList.remove("is-invalid");
    if (errorEl) errorEl.textContent = "";
  }

  if (nameInput) {
    nameInput.addEventListener("input", () => clearFieldError(nameInput, errorName));
  }
  if (emailInput) {
    emailInput.addEventListener("input", () => clearFieldError(emailInput, errorEmail));
  }
  if (messageInput) {
    messageInput.addEventListener("input", () => clearFieldError(messageInput, errorMessage));
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const emailVal = emailInput ? emailInput.value.trim() : "";
      const messageVal = messageInput ? messageInput.value.trim() : "";

      let isValid = true;
      clearFieldError(nameInput, errorName);
      clearFieldError(emailInput, errorEmail);
      clearFieldError(messageInput, errorMessage);

      if (!nameVal) {
        isValid = false;
        if (nameInput) nameInput.classList.add("is-invalid");
        if (errorName) errorName.textContent = "Please enter your name.";
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal || !emailRegex.test(emailVal)) {
        isValid = false;
        if (emailInput) emailInput.classList.add("is-invalid");
        if (errorEmail) errorEmail.textContent = "Please enter a valid email address.";
      }

      if (!messageVal) {
        isValid = false;
        if (messageInput) messageInput.classList.add("is-invalid");
        if (errorMessage) errorMessage.textContent = "Please add a short note about your inquiry.";
      }

      if (!isValid) {
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = "form-status is-error";
          formStatus.textContent = "Please complete the highlighted fields above before sending.";
        }
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${nameVal}`);
      const bodyText = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`;
      const mailtoHref = `mailto:shafquatali1819@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyText)}`;

      if (formStatus) {
        formStatus.hidden = false;
        formStatus.className = "form-status is-success";
        formStatus.innerHTML = "";

        const summary = document.createElement("p");
        summary.style.margin = "0";
        summary.textContent = `Thanks, ${nameVal}. Your message is ready to send to Shafquat Ali (shafquatali1819@gmail.com).`;
        formStatus.appendChild(summary);

        const mailLink = document.createElement("a");
        mailLink.href = mailtoHref;
        mailLink.className = "form-status-link";
        mailLink.textContent = "Open in your email app to send";
        formStatus.appendChild(mailLink);
      }

      contactForm.reset();
    });
  }
});
