gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (!prefersReducedMotion) {
  gsap.set(".hero-copy > *", { opacity: 0, y: 30 });
  gsap.set(".hero-video", { opacity: 0, scale: 1.08 });


  const heroTimeline = gsap.timeline();
  heroTimeline
    .to(".hero-video", {
      opacity: 0.65,
      scale: 1.02,
      duration: 1.2,
      ease: "power2.out"
    })
    .to(
      ".hero-copy > *",
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12
      },
      0.5
    )

  const revealGroups = [
    ".proof-item",
    ".section-head",
    ".service-card",
    ".team-card",
    ".location-card",
    ".cta-panel"
  ];

  revealGroups.forEach((selector) => {
    gsap.utils.toArray(selector).forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%"
        }
      });
    });
  });

  gsap.from(".hero-stats > div", {
    opacity: 0,
    y: 20,
    duration: 0.6,
    stagger: 0.15,
    delay: 0.9,
    ease: "power2.out"
  });
} else {
  gsap.set([".hero-copy > *"], { opacity: 1, y: 0 });
  gsap.set([".hero-video"], { opacity: 0.65, scale: 1.02 });
}

const nav = document.querySelector("#site-nav");
const navToggle = document.querySelector(".nav-toggle");
const navOverlay = document.querySelector(".nav-overlay");
const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
const navMediaQuery = window.matchMedia("(max-width: 900px)");
let navIsOpen = false;
let navTimeline;

const setNavState = (open) => {
  navIsOpen = open;
  if (navToggle) {
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (nav) {
    nav.classList.toggle("is-open", open);
    nav.setAttribute("aria-hidden", open ? "false" : "true");
  }
  if (navOverlay) {
    navOverlay.classList.toggle("is-open", open);
  }
};

const buildNavTimeline = () => {
  if (!nav || !navOverlay) {
    return null;
  }

  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" }
  });

  timeline
    .to(navOverlay, { autoAlpha: 1, duration: 0.2 }, 0)
    .to(nav, { autoAlpha: 1, y: 0, scale: 1, duration: 0.25 }, 0)
    .fromTo(
      navLinks,
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.05 },
      0.05
    );

  return timeline;
};

const openNav = () => {
  if (!nav || !navToggle || !navMediaQuery.matches || navIsOpen) {
    return;
  }

  setNavState(true);

  if (prefersReducedMotion || !navTimeline) {
    if (navOverlay) {
      gsap.set(navOverlay, { autoAlpha: 1 });
    }
    gsap.set(nav, { autoAlpha: 1, y: 0, scale: 1 });
    gsap.set(navLinks, { autoAlpha: 1, y: 0 });
    return;
  }

  navTimeline.play(0);
};

const closeNav = () => {
  if (!nav || !navToggle || !navIsOpen) {
    return;
  }

  setNavState(false);

  if (prefersReducedMotion || !navTimeline) {
    if (navOverlay) {
      gsap.set(navOverlay, { autoAlpha: 0 });
    }
    gsap.set(nav, { autoAlpha: 0, y: -12, scale: 0.98 });
    return;
  }

  navTimeline.reverse();
};

const handleNavMediaChange = () => {
  if (navMediaQuery.matches) {
    if (!navTimeline) {
      navTimeline = buildNavTimeline();
    }
    if (nav) {
      nav.setAttribute("aria-hidden", navIsOpen ? "false" : "true");
    }
    return;
  }

  if (navTimeline) {
    navTimeline.kill();
    navTimeline = null;
  }
  setNavState(false);
  if (nav) {
    nav.removeAttribute("aria-hidden");
  }
  const navTargets = [navOverlay, nav].filter(Boolean);
  if (navTargets.length) {
    gsap.set(navTargets, { clearProps: "all" });
  }
  navLinks.forEach((link) => gsap.set(link, { clearProps: "all" }));
};

if (navToggle) {
  navToggle.addEventListener("click", () => {
    if (!navMediaQuery.matches) {
      return;
    }
    if (navIsOpen) {
      closeNav();
    } else {
      openNav();
    }
  });
}

if (navOverlay) {
  navOverlay.addEventListener("click", closeNav);
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (navMediaQuery.matches) {
      closeNav();
    }
  });
});

handleNavMediaChange();
navMediaQuery.addEventListener("change", handleNavMediaChange);

const mobileCta = document.querySelector(".mobile-cta");
if (mobileCta && !prefersReducedMotion) {
  gsap.fromTo(
    mobileCta,
    { scale: 1 },
    {
      scale: 1.08,
      duration: 0.55,
      repeat: 1,
      yoyo: true,
      ease: "power1.inOut",
      delay: 1
    }
  );
}

const modal = document.querySelector("#pricing-modal");
const modalTitle = modal?.querySelector(".modal-title");
const modalSub = modal?.querySelector(".modal-sub");
const modalBody = modal?.querySelector(".modal-body");
const modalBackdrop = modal?.querySelector(".modal-backdrop");
const modalPanel = modal?.querySelector(".modal-panel");
const modalCloseButtons = modal?.querySelectorAll("[data-modal-close]");
const priceSources = Array.from(document.querySelectorAll(".price-source"));
const locationPriceButtons = Array.from(
  document.querySelectorAll(".location-price")
);

const closeModal = () => {
  if (!modal) {
    return;
  }
  const finishClose = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (modalBody) {
      modalBody.innerHTML = "";
    }
  };

  if (modalBackdrop && modalPanel) {
    gsap.to(modalBackdrop, { opacity: 0, duration: 0.2, ease: "power1.out" });
    gsap.to(modalPanel, {
      opacity: 0,
      y: 18,
      scale: 0.98,
      duration: 0.22,
      ease: "power2.in",
      onComplete: finishClose
    });
  } else {
    finishClose();
  }
};

const openModalForLocation = (locationKey) => {
  if (!modal || !modalTitle || !modalSub || !modalBody) {
    return;
  }

  const source = priceSources.find(
    (item) => item.dataset.location === locationKey
  );
  if (!source) {
    return;
  }

  const sections = source.querySelectorAll(".price-section");
  modalTitle.textContent = source.dataset.title || "Cjenik";
  modalSub.textContent = source.dataset.sub || "";
  modalBody.innerHTML = "";
  sections.forEach((section) => {
    modalBody.appendChild(section.cloneNode(true));
  });

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  if (modalBackdrop && modalPanel) {
    gsap.set(modalBackdrop, { opacity: 0 });
    gsap.set(modalPanel, { opacity: 0, y: 18, scale: 0.98 });
    gsap.to(modalBackdrop, { opacity: 1, duration: 0.25, ease: "power1.out" });
    gsap.to(modalPanel, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.3,
      ease: "power2.out"
    });
  }
};

locationPriceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const locationKey = button.dataset.location;
    if (locationKey) {
      openModalForLocation(locationKey);
    }
  });
});

if (modalCloseButtons) {
  modalCloseButtons.forEach((button) => {
    button.addEventListener("click", closeModal);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeNav();
  }
});

const galleryTrack = document.querySelector(".gallery-track");
const galleryStrip = galleryTrack?.querySelector(".gallery-strip");
let galleryTween;
let galleryInView = false;
let resizeTimer;

const initGalleryAutoScroll = () => {
  if (!galleryTrack || !galleryStrip || prefersReducedMotion) {
    return;
  }

  if (!galleryStrip.dataset.cloned) {
    const items = Array.from(galleryStrip.children);
    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.style.opacity = "1";
      clone.style.transform = "none";
      galleryStrip.appendChild(clone);
    });
    galleryStrip.dataset.cloned = "true";
  }

  const distance = galleryStrip.scrollWidth / 2;
  if (distance <= 0) {
    return;
  }

  const speed = 90;
  const duration = distance / speed;
  const wrapX = gsap.utils.wrap(-distance, 0);

  if (galleryTween) {
    galleryTween.kill();
  }

  galleryTween = gsap.to(galleryStrip, {
    x: -distance,
    duration,
    ease: "none",
    repeat: -1,
    modifiers: {
      x: (value) => `${wrapX(parseFloat(value))}px`
    }
  });

  if (!galleryInView) {
    galleryTween.pause(0);
  }
};

if (galleryTrack && !prefersReducedMotion) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      galleryInView = entry.isIntersecting;
      if (galleryInView) {
        if (galleryTween) {
          galleryTween.play();
        } else {
          initGalleryAutoScroll();
        }
      } else if (galleryTween) {
        galleryTween.pause();
      }
    },
    { threshold: 0.2 }
  );

  observer.observe(galleryTrack);

  galleryTrack.addEventListener("mouseenter", () => {
    galleryTween?.pause();
  });

  galleryTrack.addEventListener("mouseleave", () => {
    if (galleryInView) {
      galleryTween?.play();
    }
  });

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      initGalleryAutoScroll();
    }, 200);
  });
}
