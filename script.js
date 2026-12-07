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
  const countyLabel = serviceAreaMap.querySelector(".map-label");
  const countyLabelName = serviceAreaMap.querySelector(".map-label__county");
  const mapMarkers = Array.from(serviceAreaMap.querySelectorAll(".map-marker"));
  let selectedMarker = mapMarkers.find((marker) => marker.getAttribute("aria-pressed") === "true");
  let hoveredMarker = null;
  let focusedMarker = null;

  const displayCounty = (marker) => {
    const county = marker.dataset.county;
    countyImage.src = marker.dataset.mapSrc;
    countyImage.alt = `Map showing ${county} County highlighted`;
    countyLabelName.textContent = `${county} County`;
    countyLabel.style.left = marker.dataset.labelX;
    countyLabel.style.top = marker.dataset.labelY;
  };

  const updateCountyDisplay = () => {
    const activeMarker = focusedMarker || hoveredMarker || selectedMarker;
    if (activeMarker) displayCounty(activeMarker);
  };

  const selectCounty = (marker) => {
    selectedMarker = marker;
    mapMarkers.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === marker));
    });
    updateCountyDisplay();
  };

  mapMarkers.forEach((marker) => {
    marker.addEventListener("mouseenter", () => {
      hoveredMarker = marker;
      updateCountyDisplay();
    });
    marker.addEventListener("mouseleave", () => {
      if (hoveredMarker === marker) hoveredMarker = null;
      updateCountyDisplay();
    });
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

  if (selectedMarker) {
    mapMarkers.forEach((marker) => {
      marker.setAttribute("aria-pressed", String(marker === selectedMarker));
    });
    updateCountyDisplay();
  }
}

const rentalDialog = document.querySelector("#rental-dialog");
if (rentalDialog) {
  const dialogContent = rentalDialog.querySelector(".rental-dialog__content");
  const closeButton = rentalDialog.querySelector(".rental-dialog__close");

  document.querySelectorAll(".rental-card").forEach((card) => {
    const openButton = card.querySelector(".rental-card__open");
    if (!openButton) return;

    openButton.addEventListener("click", () => {
      const detailCard = card.cloneNode(true);
      detailCard.classList.remove("reveal", "is-visible");
      detailCard.querySelector(".rental-card__open")?.remove();
      detailCard.querySelector("h3").id = "rental-dialog-title";
      dialogContent.replaceChildren(detailCard);
      rentalDialog.setAttribute("aria-labelledby", "rental-dialog-title");
      rentalDialog.showModal();
    });
  });

  closeButton.addEventListener("click", () => rentalDialog.close());
  rentalDialog.addEventListener("cancel", () => rentalDialog.close());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && rentalDialog.open) rentalDialog.close();
  });
  rentalDialog.addEventListener("click", (event) => {
    if (event.target === rentalDialog) rentalDialog.close();
    if (event.target instanceof Element && event.target.closest('a[href="#request"]')) {
      rentalDialog.close();
    }
  });
}

const rentalForm = document.querySelector("#rental-form");
const formNote = document.querySelector("#form-note");

if (rentalForm && formNote) {
  rentalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formNote.textContent = "This demo form isn't connected yet. Please call (904) 903-1184 to request your rental.";
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

if (window.lucide) {
  window.lucide.createIcons({ attrs: { "stroke-width": 3 } });
}
