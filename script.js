const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      primaryNav.classList.remove("is-open");
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      document.querySelectorAll(".faq-item").forEach((otherItem) => {
        if (otherItem !== item) otherItem.open = false;
      });
    }
  });
});

const serviceAreaMap = document.querySelector(".service-area__map");
if (serviceAreaMap) {
  const countyImage = serviceAreaMap.querySelector(".map-county");
  const mapMarkers = Array.from(serviceAreaMap.querySelectorAll(".map-marker"));
  const mapTooltip = serviceAreaMap.querySelector(".map-label");
  const mapTooltipCounty = mapTooltip.querySelector(".map-label__county");
  const mapViewBox = { width: 326.8, height: 365.8 };
  let selectedMarker = null;
  let hoveredMarker = null;
  let focusedMarker = null;
  let displayedMarker = null;

  const mapPercentage = (coordinate, extent) => `${(Number(coordinate) / extent) * 100}%`;

  mapMarkers.forEach((marker) => {
    marker.style.setProperty("--marker-x", mapPercentage(marker.dataset.mapX, mapViewBox.width));
    marker.style.setProperty("--marker-y", mapPercentage(marker.dataset.mapY, mapViewBox.height));
  });

  const adjustTooltipPosition = (marker) => {
    requestAnimationFrame(() => {
      if (displayedMarker !== marker) return;

      const margin = 8;
      const preferredPosition = marker.dataset.tooltipPosition;
      let position = preferredPosition;
      let bounds = mapTooltip.getBoundingClientRect();

      if (bounds.right > window.innerWidth - margin) {
        if (position === "left-center") position = "right-center";
        else if (position === "top-left") position = "top-right";
      }

      mapTooltip.dataset.position = position;
      bounds = mapTooltip.getBoundingClientRect();

      if (bounds.left < margin) {
        if (position === "right-center") position = "left-center";
        else if (position === "top-right") position = "top-left";
      }

      mapTooltip.dataset.position = position;
      bounds = mapTooltip.getBoundingClientRect();

      if (bounds.left < margin || bounds.right > window.innerWidth - margin) {
        mapTooltip.dataset.position = "center-top";
      }
    });
  };

  const updateCountyDisplay = () => {
    const activeMarker = hoveredMarker || focusedMarker || selectedMarker;
    const activeMapSrc = activeMarker?.dataset.mapSrc || "assets/service-area-map/CKDumpster_MapArea_Blank.svg";

    if (countyImage.getAttribute("src") !== activeMapSrc) {
      countyImage.src = activeMapSrc;
    }
    countyImage.alt = activeMarker
      ? `Map showing ${activeMarker.dataset.county} County highlighted`
      : "Map of Northeast Florida counties";

    mapMarkers.forEach((marker) => {
      marker.setAttribute("aria-pressed", String(marker === selectedMarker));
      marker.classList.toggle("is-active", marker === activeMarker);
    });

    if (activeMarker) {
      mapTooltipCounty.textContent = `${activeMarker.dataset.county} County`;
      mapTooltip.style.setProperty("--tooltip-x", mapPercentage(activeMarker.dataset.mapX, mapViewBox.width));
      mapTooltip.style.setProperty("--tooltip-y", mapPercentage(activeMarker.dataset.mapY, mapViewBox.height));
      mapTooltip.dataset.position = activeMarker.dataset.tooltipPosition;
      mapTooltip.setAttribute("aria-hidden", "false");
      mapTooltip.classList.add("is-visible");
      displayedMarker = activeMarker;
      adjustTooltipPosition(activeMarker);
    } else {
      displayedMarker = null;
      mapTooltip.classList.remove("is-visible");
      mapTooltip.setAttribute("aria-hidden", "true");
    }
  };

  const selectCounty = (marker) => {
    selectedMarker = marker;
    updateCountyDisplay();
  };

  window.addEventListener("resize", () => {
    if (displayedMarker) adjustTooltipPosition(displayedMarker);
  });

  mapMarkers.forEach((marker) => {
    marker.addEventListener("focus", () => {
      focusedMarker = marker;
      updateCountyDisplay();
    });
    marker.addEventListener("blur", () => {
      if (focusedMarker === marker) focusedMarker = null;
      updateCountyDisplay();
    });
    marker.addEventListener("click", () => selectCounty(marker));
  });

  serviceAreaMap.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;

    const target = event.target;
    const marker = target instanceof Element ? target.closest(".map-marker") : null;
    
    if (marker && hoveredMarker !== marker) {
      hoveredMarker = marker;
      updateCountyDisplay();
    } else if (!mapTooltip.contains(target) && !marker && hoveredMarker) {
      hoveredMarker = null;
      updateCountyDisplay();
    }
  });

  serviceAreaMap.addEventListener("click", (event) => {
    if (event.target === countyImage || event.target === serviceAreaMap) {
      const rect = serviceAreaMap.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * mapViewBox.width;
      const y = ((event.clientY - rect.top) / rect.height) * mapViewBox.height;
      
      let closestMarker = null;
      let closestDistance = Infinity;
      
      mapMarkers.forEach((marker) => {
        const markerX = Number(marker.dataset.mapX);
        const markerY = Number(marker.dataset.mapY);
        const distance = Math.sqrt((x - markerX) ** 2 + (y - markerY) ** 2);
        
        if (distance < closestDistance && distance < 100) {
          closestDistance = distance;
          closestMarker = marker;
        }
      });
      
      if (closestMarker) {
        selectCounty(closestMarker);
      }
    }
  });

  serviceAreaMap.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") {
      hoveredMarker = null;
      selectedMarker = null;
      updateCountyDisplay();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (
      event.pointerType === "touch"
      && event.target instanceof Node
      && !serviceAreaMap.contains(event.target)
    ) {
      selectedMarker = null;
      hoveredMarker = null;
      const previouslyFocusedMarker = focusedMarker;
      focusedMarker = null;
      previouslyFocusedMarker?.blur();
      updateCountyDisplay();
    }
  });

  updateCountyDisplay();
}

const gallery = document.querySelector(".gallery");
if (gallery) {
  const galleryPhotos = Array.from(gallery.querySelectorAll(".gallery__track img"));
  const setGalleryPhotoExpanded = (photo, expanded) => {
    photo.classList.toggle("is-enlarged", expanded);
    gallery.classList.toggle("has-enlarged-photo", expanded);
    if (photo.hasAttribute("aria-pressed")) {
      photo.setAttribute("aria-pressed", String(expanded));
      photo.setAttribute("aria-label", `${expanded ? "Close enlarged photo" : "Enlarge photo"}: ${photo.alt}`);
    }
  };
  const closeGalleryPhotos = () => {
    galleryPhotos.forEach((photo) => setGalleryPhotoExpanded(photo, false));
  };

  gallery.addEventListener("click", (event) => {
    const photo = event.target instanceof Element
      ? event.target.closest(".gallery__track img")
      : null;
    if (!photo) {
      closeGalleryPhotos();
      return;
    }

    const shouldExpand = !photo.classList.contains("is-enlarged");
    closeGalleryPhotos();
    if (shouldExpand) setGalleryPhotoExpanded(photo, true);
  });

  gallery.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") closeGalleryPhotos();
  });

  gallery.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeGalleryPhotos();
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && event.target instanceof HTMLImageElement) {
      event.preventDefault();
      event.target.click();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Node && !gallery.contains(event.target)) {
      closeGalleryPhotos();
    }
  });

  // Manual scrolling and touch swiping
  const galleryTrack = gallery.querySelector(".gallery__track");
  let isManuallyScrolling = false;
  let scrollTimeout;
  let touchStartX = 0;
  let touchStartY = 0;
  let lastScrollLeft = 0;
  let lastScrollTime = 0;

  const pauseAutoScroll = () => {
    isManuallyScrolling = true;
    galleryTrack.style.animationPlayState = "paused";
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isManuallyScrolling = false;
      galleryTrack.style.animationPlayState = "running";
    }, 2000);
  };

  galleryTrack.addEventListener("wheel", (event) => {
    pauseAutoScroll();
  }, { passive: true });

  galleryTrack.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
    lastScrollLeft = galleryTrack.scrollLeft;
    pauseAutoScroll();
  }, { passive: true });

  galleryTrack.addEventListener("touchmove", (event) => {
    if (Math.abs(event.touches[0].clientY - touchStartY) > Math.abs(event.touches[0].clientX - touchStartX)) {
      return;
    }
    pauseAutoScroll();
  }, { passive: true });

  galleryTrack.addEventListener("scroll", () => {
    lastScrollTime = Date.now();
    pauseAutoScroll();
  }, { passive: true });
}

const deliveryDate = document.querySelector("#delivery-date");
if (deliveryDate instanceof HTMLInputElement) {
  const today = new Date();
  deliveryDate.min = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

const dumpsterField = document.querySelector(".request-form__field--dropdown");
const dumpsterControl = document.querySelector("#dumpster-control");
const dumpsterMenu = document.querySelector("#dumpster-options");
const dumpsterSelect = document.querySelector("#dumpster");
const dumpsterValue = document.querySelector("#dumpster-value");

if (
  dumpsterField instanceof HTMLElement &&
  dumpsterControl instanceof HTMLButtonElement &&
  dumpsterMenu instanceof HTMLUListElement &&
  dumpsterSelect instanceof HTMLSelectElement &&
  dumpsterValue instanceof HTMLSpanElement
) {
  const dumpsterOptions = Array.from(dumpsterMenu.querySelectorAll('[role="option"]'));
  let activeOptionIndex = -1;
  let typeahead = "";
  let typeaheadTimeout;

  const syncDumpsterValue = () => {
    const selectedOption = dumpsterOptions.find((option) => option.dataset.value === dumpsterSelect.value);
    dumpsterValue.textContent = selectedOption?.textContent.trim() ?? "Choose Dumpster";
    dumpsterOptions.forEach((option) => {
      option.setAttribute("aria-selected", String(option === selectedOption));
    });
  };

  const setActiveOption = (index) => {
    activeOptionIndex = index;
    dumpsterOptions.forEach((option, optionIndex) => {
      option.classList.toggle("is-active", optionIndex === index);
    });
    const activeOption = dumpsterOptions[index];
    dumpsterControl.setAttribute("aria-activedescendant", activeOption.id);
    const menuRect = dumpsterMenu.getBoundingClientRect();
    const optionRect = activeOption.getBoundingClientRect();
    const menuTop = menuRect.top + dumpsterMenu.clientTop;
    const menuBottom = menuTop + dumpsterMenu.clientHeight;
    if (optionRect.top < menuTop) {
      dumpsterMenu.scrollTop -= menuTop - optionRect.top;
    } else if (optionRect.bottom > menuBottom) {
      dumpsterMenu.scrollTop += optionRect.bottom - menuBottom;
    }
  };

  const updateDumpsterMenuHeight = () => {
    const availableHeight = window.innerHeight - dumpsterControl.getBoundingClientRect().bottom - 2;
    dumpsterMenu.style.setProperty("--dropdown-max-height", `${Math.max(0, availableHeight)}px`);
  };

  const closeDumpsterMenu = (restoreFocus = false) => {
    dumpsterMenu.hidden = true;
    dumpsterField.classList.remove("is-open");
    dumpsterControl.setAttribute("aria-expanded", "false");
    dumpsterControl.removeAttribute("aria-activedescendant");
    dumpsterOptions.forEach((option) => option.classList.remove("is-active"));
    activeOptionIndex = -1;
    if (restoreFocus) dumpsterControl.focus();
  };

  const openDumpsterMenu = (index) => {
    updateDumpsterMenuHeight();
    dumpsterMenu.hidden = false;
    dumpsterField.classList.add("is-open");
    dumpsterControl.setAttribute("aria-expanded", "true");
    const selectedIndex = dumpsterOptions.findIndex((option) => option.dataset.value === dumpsterSelect.value);
    setActiveOption(index ?? (selectedIndex >= 0 ? selectedIndex : 0));
  };

  const selectDumpsterOption = (option) => {
    const value = option.dataset.value;
    if (!value) return;
    dumpsterSelect.value = value;
    dumpsterSelect.dispatchEvent(new Event("input", { bubbles: true }));
    dumpsterSelect.dispatchEvent(new Event("change", { bubbles: true }));
    closeDumpsterMenu(true);
  };

  dumpsterControl.addEventListener("click", () => {
    if (dumpsterMenu.hidden) {
      openDumpsterMenu();
    } else {
      closeDumpsterMenu();
    }
  });

  dumpsterControl.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dumpsterMenu.hidden) {
      event.preventDefault();
      closeDumpsterMenu(true);
      return;
    }

    if (event.key === "Tab") {
      closeDumpsterMenu();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      if (dumpsterMenu.hidden) {
        const selectedIndex = dumpsterOptions.findIndex((option) => option.dataset.value === dumpsterSelect.value);
        const initialIndex = selectedIndex >= 0 ? selectedIndex : (direction > 0 ? 0 : dumpsterOptions.length - 1);
        openDumpsterMenu(initialIndex);
      } else {
        const nextIndex = (activeOptionIndex + direction + dumpsterOptions.length) % dumpsterOptions.length;
        setActiveOption(nextIndex);
      }
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const index = event.key === "Home" ? 0 : dumpsterOptions.length - 1;
      if (dumpsterMenu.hidden) openDumpsterMenu(index);
      else setActiveOption(index);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (dumpsterMenu.hidden) {
        openDumpsterMenu();
      } else if (activeOptionIndex >= 0) {
        selectDumpsterOption(dumpsterOptions[activeOptionIndex]);
      }
      return;
    }

    if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      typeahead += event.key.toLocaleLowerCase();
      window.clearTimeout(typeaheadTimeout);
      typeaheadTimeout = window.setTimeout(() => {
        typeahead = "";
      }, 500);
      const matchIndex = dumpsterOptions.findIndex((option) =>
        option.textContent.trim().toLocaleLowerCase().startsWith(typeahead)
      );
      if (matchIndex >= 0) {
        if (dumpsterMenu.hidden) openDumpsterMenu(matchIndex);
        else setActiveOption(matchIndex);
      }
    }
  });

  dumpsterMenu.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
    const option = event.target.closest('[role="option"]');
    const index = dumpsterOptions.indexOf(option);
    if (index >= 0 && index !== activeOptionIndex) setActiveOption(index);
  });

  dumpsterMenu.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const option = event.target.closest('[role="option"]');
    if (option instanceof HTMLLIElement && dumpsterOptions.includes(option)) {
      selectDumpsterOption(option);
    }
  });

  dumpsterSelect.addEventListener("change", syncDumpsterValue);
  dumpsterSelect.addEventListener("invalid", () => dumpsterControl.focus());
  dumpsterSelect.form?.addEventListener("reset", () => {
    window.setTimeout(syncDumpsterValue, 0);
    closeDumpsterMenu();
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Node && !dumpsterField.contains(event.target)) {
      closeDumpsterMenu();
    }
  });
  window.addEventListener("resize", updateDumpsterMenuHeight);
  window.addEventListener("scroll", () => {
    if (!dumpsterMenu.hidden) updateDumpsterMenuHeight();
  }, { passive: true });
}

const rentalForm = document.querySelector("#rental-form");
const formNote = document.querySelector("#form-note");

if (rentalForm && formNote) {
  rentalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formNote.textContent = "This demo form isn't connected yet. Please call (904) 903-1184 to request your rental.";
  });
}


// Back-to-top button
const backToTopButton = document.querySelector(".back-to-top");
if (backToTopButton) {
  const toggleBackToTopVisibility = () => {
    const isVisible = window.scrollY > 300;
    backToTopButton.classList.toggle("is-visible", isVisible);
  };

  window.addEventListener("scroll", toggleBackToTopVisibility, { passive: true });
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  toggleBackToTopVisibility();
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

if (window.lucide) {
  window.lucide.createIcons({ attrs: { "stroke-width": 3 } });
}
