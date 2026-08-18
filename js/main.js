/* ==========================================================================
   JT TRUCKS -- main.js v2.0
   Loads truck data, renders cards, handles modal, filters, search,
   scroll animations, header scroll effect, back-to-top, smooth scroll,
   and mobile nav drawer with overlay.
   ========================================================================== */

/* PLACEHOLDER -- swap this for your real WhatsApp business number.
   Format: country code + number, no + sign, no spaces, no leading 0.
   Example for a US number (800) 123-4567 -> "18001234567" */
const WHATSAPP_NUMBER = "18000000000"; // PLACEHOLDER -- replace with real number

/** Small inline WhatsApp glyph used on Enquire buttons. */
const WHATSAPP_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.02 2C6.5 2 2 6.48 2 12c0 1.85.5 3.58 1.36 5.07L2 22l5.06-1.33A9.94 9.94 0 0 0 12.02 22C17.5 22 22 17.52 22 12S17.5 2 12.02 2Zm5.78 14.24c-.24.68-1.4 1.3-1.93 1.34-.5.05-1.02.24-3.42-.71-2.9-1.16-4.76-4.1-4.9-4.29-.14-.19-1.17-1.56-1.17-2.98 0-1.42.75-2.11 1.02-2.4.27-.29.58-.36.78-.36.2 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.15.31-.3.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.45.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.38-.24.63-.15.26.1 1.65.78 1.93.92.29.15.48.22.55.34.07.13.07.73-.17 1.41Z"/></svg>';

/** Build a wa.me link with a pre-filled message for a specific truck. */
function whatsappLinkForTruck(truck) {
  const msg = `Hello JT Trucks, I'm interested in the ${truck.name} (${truck.type === "sale" ? "for sale" : "for rent"}). Is it still available?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

/** Format a truck's price for display. */
function formatPrice(truck) {
  return truck.priceLabel || (truck.price ? `$${truck.price.toLocaleString()}` : "Contact for price");
}

/** Build the stamped status badge label. */
function statusLabel(status) {
  switch (status) {
    case "available": return "Available Now";
    case "rented": return "Currently Rented";
    case "sold": return "Sold";
    default: return status;
  }
}

/** Create a single truck card element. */
function createTruckCard(truck) {
  const card = document.createElement("article");
  card.className = "truck-card";
  card.dataset.type = truck.type;
  card.dataset.category = truck.category;

  card.innerHTML = `
    <div class="truck-card-media">
      <span class="stamp-badge status-${truck.status}">${statusLabel(truck.status)}</span>
      <img src="${truck.image}" alt="${truck.name}" loading="lazy" width="480" height="360">
    </div>
    <div class="truck-card-body">
      <span class="truck-card-type">${truck.type === "sale" ? "For Sale" : "For Rent"} &middot; ${truck.category}</span>
      <h3 class="truck-card-name">${truck.name}</h3>
      <p class="truck-card-spec">${truck.year} &middot; ${truck.capacity} &middot; ${truck.condition}</p>
      <p class="truck-card-price">${formatPrice(truck)}</p>
      <div class="truck-card-actions">
        <button type="button" class="btn btn-outline btn-details" data-id="${truck.id}">Details</button>
        <a class="btn btn-primary" href="${whatsappLinkForTruck(truck)}" target="_blank" rel="noopener">${WHATSAPP_ICON}Enquire</a>
      </div>
    </div>
  `;

  card.querySelector(".btn-details").addEventListener("click", () => openTruckModal(truck));
  return card;
}

/** Fetch data/trucks.json once and return the trucks array. Cached after first call. */
let trucksCache = null;
async function loadTrucks() {
  if (trucksCache) return trucksCache;
  try {
    const res = await fetch("data/trucks.json");
    if (!res.ok) throw new Error(`Failed to load trucks.json: ${res.status}`);
    const data = await res.json();
    trucksCache = data.trucks || [];
    return trucksCache;
  } catch (err) {
    console.error(err);
    return [];
  }
}

/* ---- HOME PAGE -- featured "yard row" ---- */
async function renderFeaturedTrucks() {
  const row = document.getElementById("yard-row");
  if (!row) return;
  const trucks = await loadTrucks();
  const featured = trucks.slice(0, 6);
  if (featured.length === 0) {
    row.innerHTML = `<p class="empty-state">No trucks listed yet -- check back soon.</p>`;
    return;
  }
  featured.forEach(truck => row.appendChild(createTruckCard(truck)));
}

/* ---- TRUCKS PAGE -- full grid + filter + search + category ---- */
async function renderTruckGrid() {
  const grid = document.getElementById("truck-grid");
  if (!grid) return;
  const trucks = await loadTrucks();

  function draw(filter) {
    grid.innerHTML = "";
    const filtered = filter === "all" ? trucks : trucks.filter(t => t.type === filter);
    if (filtered.length === 0) {
      grid.innerHTML = `<p class="empty-state">No trucks match this filter right now.</p>`;
      return;
    }
    filtered.forEach(truck => grid.appendChild(createTruckCard(truck)));
  }

  draw("all");

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      draw(btn.dataset.filter);
    });
  });
}

/* ---- TRUCK SEARCH & CATEGORY FILTER ---- */
function initTruckSearch() {
  const searchInput = document.getElementById("truck-search");
  const categoryBtns = document.querySelectorAll(".category-filter-btn");
  const grid = document.getElementById("truck-grid");
  if (!searchInput || !grid) return;

  let currentCategory = "all";
  let currentType = "all";

  async function filterTrucks() {
    const trucks = await loadTrucks();
    const term = searchInput.value.toLowerCase().trim();

    const filtered = trucks.filter(t => {
      const matchesSearch = !term ||
        t.name.toLowerCase().includes(term) ||
        t.category.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term);
      const matchesCategory = currentCategory === "all" || t.category === currentCategory;
      const matchesType = currentType === "all" || t.type === currentType;
      return matchesSearch && matchesCategory && matchesType;
    });

    const countEl = document.getElementById("results-count");
    if (countEl) countEl.textContent = `Showing ${filtered.length} of ${trucks.length} trucks`;

    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.innerHTML = `<p class="empty-state">No trucks match your search. Try different keywords or clear filters.</p>`;
      return;
    }
    filtered.forEach(truck => grid.appendChild(createTruckCard(truck)));
  }

  searchInput.addEventListener("input", debounce(filterTrucks, 250));

  categoryBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      categoryBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      filterTrucks();
    });
  });

  // Wire up the existing type filter buttons to work with search
  const typeBtns = document.querySelectorAll(".filter-btn");
  typeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentType = btn.dataset.filter;
      filterTrucks();
    });
  });
}

function debounce(fn, ms) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), ms);
  };
}

/* ---- TRUCK DETAIL MODAL ---- */
function openTruckModal(truck) {
  const overlay = document.getElementById("truck-modal");
  if (!overlay) return;

  overlay.querySelector(".modal-media img").src = truck.image;
  overlay.querySelector(".modal-media img").alt = truck.name;
  overlay.querySelector(".modal-media .stamp-badge").textContent = statusLabel(truck.status);
  overlay.querySelector(".modal-media .stamp-badge").className = `stamp-badge status-${truck.status}`;
  overlay.querySelector(".truck-card-type").textContent =
    `${truck.type === "sale" ? "For Sale" : "For Rent"} \u00b7 ${truck.category}`;
  overlay.querySelector(".modal-title").textContent = truck.name;
  overlay.querySelector(".modal-price").textContent = formatPrice(truck);
  overlay.querySelector(".modal-desc").textContent = truck.description;

  const specsList = overlay.querySelector(".modal-specs");
  specsList.innerHTML = "";
  (truck.specs || []).forEach(spec => {
    const li = document.createElement("li");
    li.textContent = spec;
    specsList.appendChild(li);
  });

  const modalWaBtn = overlay.querySelector(".modal-wa-btn");
  modalWaBtn.href = whatsappLinkForTruck(truck);
  modalWaBtn.innerHTML = `${WHATSAPP_ICON}Enquire on WhatsApp`;

  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeTruckModal() {
  const overlay = document.getElementById("truck-modal");
  if (!overlay) return;
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}

function initModal() {
  const overlay = document.getElementById("truck-modal");
  if (!overlay) return;
  overlay.querySelector(".modal-close").addEventListener("click", closeTruckModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeTruckModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTruckModal(); });
}

/* ---- MOBILE NAV TOGGLE with overlay ---- */
function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  let overlay = document.querySelector(".nav-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    document.body.appendChild(overlay);
    overlay.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    });
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    } else {
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    }
  });
}

/* ---- SCROLL REVEAL ---- */
function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach(el => observer.observe(el));
}

/* ---- HEADER SCROLL EFFECT ---- */
function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  window.addEventListener("scroll", () => {
    if (window.pageYOffset > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }, { passive: true });
}

/* ---- BACK TO TOP ---- */
function initBackToTop() {
  const btn = document.querySelector(".back-to-top");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    if (window.pageYOffset > 600) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  }, { passive: true });
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---- SMOOTH SCROLL for anchor links ---- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        e.preventDefault();
        const headerOffset = 72;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    });
  });
}

/* ---- INIT ---- */
document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initModal();
  initScrollReveal();
  initHeaderScroll();
  initBackToTop();
  initSmoothScroll();
  renderFeaturedTrucks();
  renderTruckGrid();
  initTruckSearch();
});
