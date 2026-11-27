document.addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const navLinkItems = Array.from(document.querySelectorAll(".nav-link"));
  const progressBar = document.getElementById("scrollProgressBar");
  const backToTopBtn = document.getElementById("backToTop");
  const toastEl = document.getElementById("toast");

  let toastTimer;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  };

  // Sticky Nav, Scroll Progress & Back-to-Top
  const trackedSections = ["about", "projects", "web-design", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const handleScroll = () => {
    const scrollY = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    if (nav) {
      nav.classList.toggle("is-scrolled", scrollY > 40);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 520);
    }

    // Active nav link highlight
    let currentId = "";
    const triggerY = scrollY + 140;
    trackedSections.forEach((sec) => {
      if (triggerY >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinkItems.forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", target === currentId && target !== "contact");
    });
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Mobile Menu Toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
    });

    navLinkItems.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (
        navLinks.classList.contains("is-open") &&
        !nav.contains(e.target)
      ) {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Back to Top
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Copy Email Buttons
  document.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`이메일 주소가 복사되었습니다: ${value}`);
      } catch {
        showToast(`이메일: ${value}`);
      }
    });
  });

  // Reveal & Progress Bar Animations (trigger once cleanly)
  const animateProgressBars = (target) => {
    target.querySelectorAll(".fill").forEach((fill) => {
      const targetWidth = fill.getAttribute("data-width");
      if (!targetWidth) return;
      requestAnimationFrame(() => {
        fill.style.width = targetWidth;
      });
    });
  };

  const revealTargets = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            animateProgressBars(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => {
      el.classList.add("is-visible");
      animateProgressBars(el);
    });
  }

  // Web Design Gallery Filtering + Show More Toggle
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const galleryItems = Array.from(
    document.querySelectorAll("#galleryGrid .banner-item")
  );
  const galleryToggleBtn = document.getElementById("galleryToggleBtn");
  const galleryMoreWrap = document.querySelector(".gallery-more-wrap");

  const INITIAL_ALL_LIMIT = 8;
  let activeFilter = "all";
  let isAllExpanded = false;

  const getFilteredItems = () =>
    galleryItems.filter(
      (item) =>
        activeFilter === "all" || item.dataset.category === activeFilter
    );

  const renderGallery = () => {
    const matched = getFilteredItems();

    galleryItems.forEach((item) => item.classList.add("is-hidden"));

    const visibleLimit =
      activeFilter === "all" && !isAllExpanded
        ? INITIAL_ALL_LIMIT
        : matched.length;

    matched.slice(0, visibleLimit).forEach((item) => {
      item.classList.remove("is-hidden");
    });

    if (galleryMoreWrap && galleryToggleBtn) {
      const showMoreControl =
        activeFilter === "all" && matched.length > INITIAL_ALL_LIMIT;
      galleryMoreWrap.classList.toggle("is-hidden", !showMoreControl);

      const label = galleryToggleBtn.querySelector("span");
      if (label) {
        label.textContent = isAllExpanded
          ? "접기"
          : `전체 ${matched.length}개 더 보기`;
      }
      galleryToggleBtn.classList.toggle("is-expanded", isAllExpanded);
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      isAllExpanded = false;

      filterBtns.forEach((b) => {
        const selected = b === btn;
        b.classList.toggle("active", selected);
        b.setAttribute("aria-selected", String(selected));
      });

      renderGallery();
    });
  });

  if (galleryToggleBtn) {
    galleryToggleBtn.addEventListener("click", () => {
      isAllExpanded = !isAllExpanded;
      renderGallery();
    });
  }

  renderGallery();

  // Enhanced Lightbox with Prev/Next & Keyboard Navigation
  const openLightbox = (items, startIndex) => {
    let currentIndex = startIndex;

    const overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lightbox-close";
    closeBtn.setAttribute("aria-label", "닫기");
    closeBtn.innerHTML = "&times;";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "lightbox-nav prev";
    prevBtn.setAttribute("aria-label", "이전 이미지");
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "lightbox-nav next";
    nextBtn.setAttribute("aria-label", "다음 이미지");
    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    const dialog = document.createElement("div");
    dialog.className = "lightbox-dialog";

    const scrollArea = document.createElement("div");
    scrollArea.className = "lightbox-scroll";

    const img = document.createElement("img");
    const meta = document.createElement("div");
    meta.className = "lightbox-meta";

    const captionEl = document.createElement("span");
    const counterEl = document.createElement("span");
    counterEl.className = "lightbox-counter";

    meta.append(captionEl, counterEl);
    scrollArea.appendChild(img);
    dialog.append(scrollArea, meta);
    overlay.append(closeBtn, prevBtn, nextBtn, dialog);

    const updateView = () => {
      const targetItem = items[currentIndex];
      const preview = targetItem.querySelector("img.banner-preview");
      const capText =
        targetItem.querySelector(".banner-caption")?.textContent ||
        preview?.alt ||
        "";

      img.src = preview ? preview.src : "";
      img.alt = capText;
      captionEl.textContent = capText;
      counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
      scrollArea.scrollTop = 0;

      const single = items.length <= 1;
      prevBtn.style.display = single ? "none" : "inline-flex";
      nextBtn.style.display = single ? "none" : "inline-flex";
    };

    const closeLightbox = () => {
      overlay.remove();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };

    const goPrev = () => {
      currentIndex = (currentIndex - 1 + items.length) % items.length;
      updateView();
    };

    const goNext = () => {
      currentIndex = (currentIndex + 1) % items.length;
      updateView();
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };

    dialog.addEventListener("click", (e) => e.stopPropagation());
    overlay.addEventListener("click", closeLightbox);
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeLightbox();
    });
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      goPrev();
    });
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      goNext();
    });

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    document.body.appendChild(overlay);
    updateView();
    closeBtn.focus();
  };

  galleryItems.forEach((item) => {
    const link = item.querySelector(".banner-link");
    if (!link) return;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const activeItems = getFilteredItems();
      const startIndex = Math.max(0, activeItems.indexOf(item));
      openLightbox(activeItems, startIndex);
    });
  });
});
