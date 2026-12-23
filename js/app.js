(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) {
    return;
  }

  /* ========================================================================
     SVG Icons (minimalist thin stroke icons matching card aesthetic)
     ======================================================================== */
  const ICONS = {
    education: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 9.5 12 4.5l10 5-10 5-10-5Z"/>
      <path d="M6 11.7V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.3"/>
      <path d="M22 9.5V15"/>
    </svg>`,
    home: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 11.2 12 4l9 7.2"/>
      <path d="M5.5 9.8V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.8"/>
      <path d="M12 16.6s-2.4-1.5-2.4-3.1a1.4 1.4 0 0 1 2.4-.9 1.4 1.4 0 0 1 2.4.9c0 1.6-2.4 3.1-2.4 3.1Z"/>
    </svg>`,
    consumables: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="6" width="16" height="4.2" rx="1.5"/>
      <path d="M4.5 12.6c0 .8.7 1.4 1.5 1.4h12c.8 0 1.5-.6 1.5-1.4"/>
      <path d="M4.5 16.6c0 .8.7 1.4 1.5 1.4h12c.8 0 1.5-.6 1.5-1.4"/>
    </svg>`,
    design: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="7.8" y="2.8" width="4.8" height="5.4" rx="1"/>
      <path d="M6.2 10.6c0-1.2 1-2.2 2.2-2.2h3.6c1.2 0 2.2 1 2.2 2.2V19a2.2 2.2 0 0 1-2.2 2.2H8.4A2.2 2.2 0 0 1 6.2 19v-8.4Z"/>
      <path d="M18.6 5.2v3.6M16.8 7h3.6"/>
      <path d="M18.2 13v2.6M16.9 14.3h2.6"/>
    </svg>`,
    placeholder: `<svg class="portfolio-tile__placeholder-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5"/>
      <circle cx="9" cy="10" r="1.6"/>
      <path d="m21 15.5-4.8-4.6a1.4 1.4 0 0 0-2 0L6 19"/>
    </svg>`
  };

  /* Helper to create DOM nodes cleanly */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === "string") {
      node.textContent = text;
    }
    return node;
  }

  /* ========================================================================
     1. Populate Static Text Slots (Hero, Brand, Footer)
     ======================================================================== */
  function renderTexts() {
    const brandName = document.getElementById("brand-name");
    if (brandName && data.master?.name) {
      brandName.textContent = data.master.name;
    }

    const heroGreeting = document.getElementById("hero-greeting");
    const heroTitle = document.getElementById("hero-title");
    const heroSubtitle = document.getElementById("hero-subtitle");
    const heroCta = document.getElementById("hero-cta");
    const heroCtaLabel = document.getElementById("hero-cta-label");

    if (heroGreeting && data.hero?.greeting) {
      heroGreeting.textContent = data.hero.greeting;
    }
    if (heroTitle && data.hero?.title) {
      heroTitle.textContent = data.hero.title;
    }
    if (heroSubtitle && data.hero?.subtitle) {
      heroSubtitle.textContent = data.hero.subtitle;
    }
    if (heroCta && data.hero?.ctaHref) {
      heroCta.setAttribute("href", data.hero.ctaHref);
    }
    if (heroCtaLabel && data.hero?.ctaLabel) {
      heroCtaLabel.textContent = data.hero.ctaLabel;
    }

    const footerClosing = document.getElementById("footer-closing");
    const footerWelcome = document.getElementById("footer-welcome");
    const footerMeta = document.getElementById("footer-meta");

    if (footerClosing && data.footer?.closingText) {
      footerClosing.textContent = data.footer.closingText;
    }
    if (footerWelcome && data.footer?.welcomeText) {
      footerWelcome.textContent = data.footer.welcomeText;
    }
    if (footerMeta && data.master?.name) {
      const year = new Date().getFullYear();
      footerMeta.textContent = `© ${year} ${data.master.name} · Маникюр и педикюр`;
    }
  }

  /* ========================================================================
     2. Render Price List
     ======================================================================== */
  function renderPrices() {
    const container = document.getElementById("price-grid");
    if (!container || !Array.isArray(data.priceCategories)) {
      return;
    }

    const fragment = document.createDocumentFragment();

    data.priceCategories.forEach((category) => {
      const card = el("article", "price-card");
      const badge = el("h3", "price-card__badge", category.title);
      const list = el("ul", "price-list");

      (category.items || []).forEach((item) => {
        const row = el("li", "price-row");
        const name = el("span", "price-row__name", item.name);
        const leader = el("span", "price-row__leader");
        leader.setAttribute("aria-hidden", "true");
        const value = el("span", "price-row__value", item.price);

        row.append(name, leader, value);
        list.appendChild(row);
      });

      card.append(badge, list);
      fragment.appendChild(card);
    });

    container.appendChild(fragment);
  }

  /* ========================================================================
     3. Render Important Info ("Важно перед встречей")
     ======================================================================== */
  function renderImportant() {
    const container = document.getElementById("info-list");
    if (!container || !Array.isArray(data.importantItems)) {
      return;
    }

    const fragment = document.createDocumentFragment();

    data.importantItems.forEach((item) => {
      const classes = ["amenity-row"];
      if (item.highlight) {
        classes.push("amenity-row--highlight");
      } else if (item.id === "education") {
        classes.push("amenity-row--soft");
      }
      const row = el("article", classes.join(" "));

      const iconWrap = el("div", "amenity-row__icon");
      iconWrap.innerHTML = ICONS[item.icon] || ICONS.design;

      const divider = el("span", "amenity-row__divider");
      divider.setAttribute("aria-hidden", "true");

      const content = el("div", "amenity-row__content");
      if (item.title && !item.highlight) {
        const title = el("h3", "amenity-row__title", item.title);
        content.appendChild(title);
      } else if (item.title && item.highlight) {
        const srTitle = el("h3", "visually-hidden", item.title);
        content.appendChild(srTitle);
      }

      const text = el("p", "amenity-row__text", item.text);
      content.appendChild(text);

      row.append(iconWrap, divider, content);
      fragment.appendChild(row);
    });

    container.appendChild(fragment);
  }

  /* ========================================================================
     4. Render Portfolio Grid (No Filters, Placeholders + Lazy Real Photos)
     ======================================================================== */
  let realPhotos = [];

  function createPlaceholderTile(text) {
    const tile = el("div", "portfolio-tile portfolio-tile--placeholder");
    tile.setAttribute("role", "img");
    tile.setAttribute("aria-label", text);
    tile.innerHTML = ICONS.placeholder;

    const label = el("p", "portfolio-tile__placeholder-text", text);
    tile.appendChild(label);
    return tile;
  }

  function renderPortfolio() {
    const container = document.getElementById("portfolio-grid");
    const actionsContainer = document.getElementById("portfolio-actions");
    const portfolioSection = document.getElementById("portfolio");
    if (!container) {
      return;
    }

    const fallbackText =
      data.portfolioPlaceholderText || "Скоро здесь появятся фото работ";
    const items = Array.isArray(data.portfolio) ? data.portfolio : [];
    const pageSize = Math.max(1, Number(data.portfolioPageSize) || 6);
    const collapseThreshold = 12;

    realPhotos = [];
    container.innerHTML = "";
    if (actionsContainer) {
      actionsContainer.innerHTML = "";
      actionsContainer.hidden = true;
    }

    // Empty folder fallback — graceful placeholder with zero console errors
    if (items.length === 0) {
      const placeholderFragment = document.createDocumentFragment();
      for (let i = 0; i < 2; i += 1) {
        placeholderFragment.appendChild(createPlaceholderTile(fallbackText));
      }
      container.appendChild(placeholderFragment);
      return;
    }

    // Build Lightbox entries for the ENTIRE portfolio array upfront
    const entries = items.map((item) => {
      const src = item && typeof item.src === "string" ? item.src.trim() : "";
      if (!src) {
        return { isPhoto: false, alt: (item && item.alt) || fallbackText };
      }
      const photoIndex = realPhotos.length;
      const alt = (item && item.alt) || "Работа мастера маникюра";
      realPhotos.push({ src, alt });
      return { isPhoto: true, src, alt, photoIndex };
    });

    function buildTile(entry) {
      if (!entry.isPhoto) {
        return createPlaceholderTile(entry.alt);
      }

      const button = el("button", "portfolio-tile portfolio-tile--photo tactile");
      button.type = "button";
      button.setAttribute(
        "aria-label",
        `Открыть фото ${entry.photoIndex + 1} из ${realPhotos.length}`
      );

      const img = el("img", "portfolio-tile__img");
      img.src = entry.src;
      img.alt = entry.alt;
      img.loading = "lazy";
      img.decoding = "async";

      const markLoaded = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener("load", markLoaded, { once: true });
      }

      img.addEventListener(
        "error",
        () => {
          button.replaceWith(createPlaceholderTile(fallbackText));
        },
        { once: true }
      );

      button.addEventListener("click", () => openLightbox(entry.photoIndex, button));
      button.appendChild(img);
      return button;
    }

    let renderedCount = 0;

    function appendBatch(count) {
      const nextEnd = Math.min(entries.length, renderedCount + count);
      const fragment = document.createDocumentFragment();
      for (let i = renderedCount; i < nextEnd; i += 1) {
        fragment.appendChild(buildTile(entries[i]));
      }
      container.appendChild(fragment);
      renderedCount = nextEnd;
    }

    function updateActionsButton(toggleBtn) {
      const remaining = entries.length - renderedCount;
      if (remaining > 0) {
        toggleBtn.textContent = `Показать ещё (ещё ${remaining})`;
        toggleBtn.setAttribute("aria-expanded", "false");
        actionsContainer.hidden = false;
      } else if (entries.length > collapseThreshold) {
        toggleBtn.textContent = "Свернуть";
        toggleBtn.setAttribute("aria-expanded", "true");
        actionsContainer.hidden = false;
      } else {
        actionsContainer.hidden = true;
      }
    }

    // Initial render: ONLY first portfolioPageSize cards enter the DOM
    appendBatch(pageSize);

    if (actionsContainer && entries.length > pageSize) {
      const toggleBtn = el("button", "portfolio-toggle tactile", "");
      toggleBtn.type = "button";
      toggleBtn.id = "portfolio-toggle";
      toggleBtn.setAttribute("aria-controls", "portfolio-grid");

      toggleBtn.addEventListener("click", () => {
        if (renderedCount < entries.length) {
          appendBatch(pageSize);
        } else {
          // Collapse extra tiles back out of the DOM
          while (container.children.length > pageSize) {
            container.removeChild(container.lastElementChild);
          }
          renderedCount = pageSize;
          if (portfolioSection) {
            const rect = portfolioSection.getBoundingClientRect();
            if (rect.top < 0) {
              portfolioSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        }
        updateActionsButton(toggleBtn);
      });

      actionsContainer.appendChild(toggleBtn);
      updateActionsButton(toggleBtn);
    }
  }

  /* ========================================================================
     5. Lightbox (Keyboard, Arrows, Touch Swipe, Focus Restore)
     ======================================================================== */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxStage = document.getElementById("lightbox-stage");

  let currentIndex = 0;
  let lastTrigger = null;
  let touchStartX = 0;
  let touchDeltaX = 0;

  function updateLightboxView() {
    if (!realPhotos.length || !lightboxImg) {
      return;
    }

    const entry = realPhotos[currentIndex];
    lightboxImg.src = entry.src;
    lightboxImg.alt = entry.alt;

    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${realPhotos.length}`;
    }

    const showNav = realPhotos.length > 1;
    if (lightboxPrev) {
      lightboxPrev.hidden = !showNav;
    }
    if (lightboxNext) {
      lightboxNext.hidden = !showNav;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox || !realPhotos.length) {
      return;
    }

    currentIndex = index;
    lastTrigger = triggerEl || document.activeElement;
    updateLightboxView();

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");

    if (lightboxClose) {
      lightboxClose.focus({ preventScroll: true });
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) {
      return;
    }

    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");

    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  function stepLightbox(delta) {
    if (realPhotos.length <= 1) {
      return;
    }
    currentIndex = (currentIndex + delta + realPhotos.length) % realPhotos.length;
    updateLightboxView();
  }

  function bindLightbox() {
    if (!lightbox) {
      return;
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        stepLightbox(-1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", (e) => {
        e.stopPropagation();
        stepLightbox(1);
      });
    }

    // Close when tapping outside the image or arrows
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target === lightboxStage) {
        closeLightbox();
      }
    });

    // Keyboard navigation
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) {
        return;
      }
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        stepLightbox(1);
      }
    });

    // Touch swipe support
    if (lightboxStage) {
      lightboxStage.addEventListener(
        "touchstart",
        (event) => {
          if (event.touches.length === 1) {
            touchStartX = event.touches[0].clientX;
            touchDeltaX = 0;
          }
        },
        { passive: true }
      );

      lightboxStage.addEventListener(
        "touchmove",
        (event) => {
          if (event.touches.length === 1) {
            touchDeltaX = event.touches[0].clientX - touchStartX;
          }
        },
        { passive: true }
      );

      lightboxStage.addEventListener(
        "touchend",
        () => {
          const swipeThreshold = 45;
          if (Math.abs(touchDeltaX) >= swipeThreshold) {
            stepLightbox(touchDeltaX < 0 ? 1 : -1);
          }
          touchDeltaX = 0;
        },
        { passive: true }
      );
    }
  }

  /* ========================================================================
     6. Contacts & Copy Phone Button (works on https and file://)
     ======================================================================== */
  let copyTimer = null;

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function showCopyFeedback(button, statusEl, message) {
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.classList.add("is-visible");
    }
    button.classList.add("is-copied");

    if (copyTimer) {
      clearTimeout(copyTimer);
    }
    copyTimer = setTimeout(() => {
      button.classList.remove("is-copied");
      if (statusEl) {
        statusEl.classList.remove("is-visible");
      }
    }, 2200);
  }

  function renderContacts() {
    const vkLink = document.getElementById("contact-vk");
    const vkLabel = document.getElementById("contact-vk-label");
    const phoneLink = document.getElementById("contact-phone");
    const phoneLabel = document.getElementById("contact-phone-label");
    const copyBtn = document.getElementById("copy-phone-btn");
    const copyStatus = document.getElementById("copy-status");

    if (vkLink && data.contacts?.vkUrl) {
      vkLink.setAttribute("href", data.contacts.vkUrl);
    }
    if (vkLabel && data.contacts?.vkLabel) {
      vkLabel.textContent = data.contacts.vkLabel;
    }
    if (phoneLink && data.contacts?.phoneHref) {
      phoneLink.setAttribute("href", data.contacts.phoneHref);
    }
    if (phoneLabel && data.contacts?.phoneDisplay) {
      phoneLabel.textContent = data.contacts.phoneDisplay;
    }

    if (copyBtn && data.contacts?.phoneRaw) {
      copyBtn.addEventListener("click", async () => {
        const value = data.contacts.phoneDisplay || data.contacts.phoneRaw;
        let copied = false;

        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(value);
            copied = true;
          } catch (_err) {
            copied = fallbackCopy(value);
          }
        } else {
          copied = fallbackCopy(value);
        }

        showCopyFeedback(
          copyBtn,
          copyStatus,
          copied ? "Номер скопирован" : value
        );
      });
    }
  }

  /* ========================================================================
     7. Scroll-Spy Active Nav Highlight (#important -> #portfolio -> #price -> #contacts)
     ======================================================================== */
  function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll('.site-nav__link[href^="#"]'));
    if (!navLinks.length) {
      return;
    }

    const entries = navLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        const section = document.getElementById(id);
        return section ? { id, link, section } : null;
      })
      .filter(Boolean);

    if (!entries.length) {
      return;
    }

    function setActive(activeId) {
      entries.forEach(({ id, link }) => {
        const isActive = id === activeId;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function updateFromScroll() {
      const doc = document.documentElement;
      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= doc.scrollHeight - 24;

      if (atBottom) {
        setActive(entries[entries.length - 1].id);
        return;
      }

      const probeY = window.scrollY + Math.min(200, window.innerHeight * 0.28);
      if (probeY < entries[0].section.offsetTop) {
        setActive(null);
        return;
      }

      let currentId = entries[0].id;
      entries.forEach(({ id, section }) => {
        if (section.offsetTop <= probeY) {
          currentId = id;
        }
      });
      setActive(currentId);
    }

    let rafId = null;
    function scheduleUpdate() {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateFromScroll();
      });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(scheduleUpdate, {
        rootMargin: "-15% 0px -55% 0px",
        threshold: [0, 0.25, 0.5]
      });
      entries.forEach(({ section }) => observer.observe(section));
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const id = link.getAttribute("href").slice(1);
        setActive(id);
      });
    });

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    updateFromScroll();
  }

  /* ========================================================================
     Init
     ======================================================================== */
  renderTexts();
  renderPrices();
  renderImportant();
  renderPortfolio();
  bindLightbox();
  renderContacts();
  initScrollSpy();
})();
