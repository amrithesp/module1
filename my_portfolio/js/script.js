document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. HELPERS ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const navbar = $("#navbar");
  const navMenu = $("#nav-menu");
  const hamburger = $("#hamburger");
  const navLinks = $$(".nav-link");
  const backToTop = $("#back-to-top");


  /* ---------- 2. FOOTER YEAR ---------- */
  $("#year").textContent = new Date().getFullYear();


  /* ---------- 3. THEME TOGGLE ---------- */
  const themeToggle = $("#theme-toggle");
  const themeIcon = $("i", themeToggle);
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
      themeIcon.className = "fa-solid fa-sun";
    } else {
      root.removeAttribute("data-theme");
      themeIcon.className = "fa-solid fa-moon";
    }
  }

  // Load the saved choice (localStorage can be blocked, so use try/catch)
  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("theme") || "dark";
  } catch (e) { /* ignore */ }
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) { /* ignore */ }
  });


  /* ---------- 4. MOBILE MENU ---------- */
  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    hamburger.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";   // stop background scroll
  }

  hamburger.addEventListener("click", () => {
    setMenu(!navMenu.classList.contains("open"));
  });

  // Close the menu after tapping a link
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  // Close with the Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // Close when tapping outside the menu
  document.addEventListener("click", (e) => {
    if (
      navMenu.classList.contains("open") &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      setMenu(false);
    }
  });

  // Reset the menu if the window is resized to desktop width
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) setMenu(false);
  });


  /* ---------- 5. NAVBAR ON SCROLL + BACK-TO-TOP ---------- */
  function handleScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
    backToTop.classList.toggle("show", window.scrollY > 400);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();   // run once on load

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });


  /* ---------- 6. ACTIVE NAV LINK (SCROLL SPY) ---------- */
  const sections = $$("section[id]");

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    },
    // A section counts as "current" when it crosses the middle of the screen
    { rootMargin: "-50% 0px -50% 0px" }
  );

  sections.forEach((section) => spy.observe(section));


  /* ---------- 7. TYPING EFFECT ---------- */
  const typedEl = $("#typed");

  const roles = [
    "Python Developer",
    "Web Developer",
    "AI & Machine Learning Enthusiast",
    "Frontend Developer",
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function type() {
    const current = roles[roleIndex];

    charIndex += deleting ? -1 : 1;
    typedEl.textContent = current.substring(0, charIndex);

    let delay = deleting ? 50 : 110;

    if (!deleting && charIndex === current.length) {
      delay = 1600;               // pause at the end of a word
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }

  type();


  /* ---------- 8. SCROLL REVEAL ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);     // animate only once
        }
      });
    },
    { threshold: 0.12 }
  );

  $$(".reveal").forEach((el, i) => {
    // Small stagger so cards in a row don't all appear at once
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    revealObserver.observe(el);
  });


  /* ---------- 9. SKILL PROGRESS BARS ---------- */
  const barObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.width = `${entry.target.dataset.level}%`;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  $$(".progress-bar").forEach((bar) => barObserver.observe(bar));


  /* ---------- 10. ANIMATED COUNTERS ---------- */
  function animateCounter(el) {
    const target = Number(el.dataset.target);
    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(progress * target);
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  $$(".counter").forEach((counter) => counterObserver.observe(counter));


  /* ---------- 11. PROJECT FILTER ---------- */
  // Does nothing right now (no filter buttons in the HTML).
  // When you have more projects, add buttons like:
  //   <button class="filter-btn" data-filter="python">Python</button>
  const filterButtons = $$(".filter-btn");
  const projectCards = $$(".project-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((b) => b.classList.remove("active"));
      button.classList.add("active");

      projectCards.forEach((card) => {
        // Cards without a category (like "coming soon") always stay visible
        if (!card.dataset.category) return;

        const categories = card.dataset.category.split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.toggle("hide", !show);

        // Make sure a card revealed by the filter is actually visible
        if (show) card.classList.add("visible");
      });
    });
  });


  /* ---------- 12. CONTACT FORM VALIDATION ---------- */
  const form = $("#contact-form");
  const status = $("#form-status");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showError(input, message) {
    input.classList.add("invalid");
    $(".error", input.parentElement).textContent = message;
  }

  function clearError(input) {
    input.classList.remove("invalid");
    $(".error", input.parentElement).textContent = "";
  }

  // Returns an error message, or "" if the field is valid
  function getError(input) {
    const value = input.value.trim();

    if (input.name === "name" && value.length < 2) {
      return "Please enter your name (min 2 characters).";
    }
    if (input.name === "email") {
      if (!value) return "Email is required.";
      if (!emailPattern.test(value)) return "Please enter a valid email address.";
    }
    if (input.name === "message" && value.length < 10) {
      return "Message should be at least 10 characters.";
    }
    return "";
  }

  function validate(input) {
    const error = getError(input);
    if (error) {
      showError(input, error);
      return false;
    }
    clearError(input);
    return true;
  }

  const fields = $$("input, textarea", form);

  // Validate when the user leaves a field, and re-check while they fix it
  fields.forEach((field) => {
    field.addEventListener("blur", () => validate(field));
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validate(field);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";

    // Validate every field (don't stop at the first error)
    const allValid = fields.map(validate).every(Boolean);

    if (!allValid) {
      status.classList.add("fail");
      status.textContent = "Please fix the errors above.";
      return;
    }

    /* No backend yet, so this only simulates sending.
       To receive real messages, swap this block for a Formspree
       or EmailJS request (I can give you the exact code). */
    const button = $("button[type='submit']", form);
    button.disabled = true;

    setTimeout(() => {
      status.classList.add("success");
      status.textContent = "Thank you! Your message has been sent.";
      form.reset();
      button.disabled = false;
    }, 800);
  });

});