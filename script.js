const screens = [...document.querySelectorAll(".screen")];
const triggers = [...document.querySelectorAll(".nav-trigger")];
const tabButtons = [...document.querySelectorAll(".tab-button")];
const authPanels = [...document.querySelectorAll(".auth-panel")];
const navigationHighlights = [
  ...document.querySelectorAll(".topbar .nav-trigger, .footer .nav-trigger, .support-fab, .brand"),
];

const listingData = {
  "sodermalm-studio": {
    title: "Sodermalm Student Studio",
    price: "€820 / month",
    total: "€3,400",
    roomType: "Studio",
    availability: "Aug 25, 2026",
    rating: "4.8 rating",
    bookingAmount: "€940",
    description:
      "Furnished private studio in Sodermalm with kitchenette, desk, high-speed Wi-Fi, laundry access, and secure coded entry.",
    badges: [
      { label: "Verified listing", kind: "verified" },
      { label: "Refund policy shown", kind: "protected" },
    ],
    features: [
      "Approximate area: Medborgarplatsen, Stockholm",
      "12 minutes to Stockholm University",
      "Bills included in monthly price",
      "Available for semester stays",
    ],
    gallery: ["./images/3.jpg", "./images/4.jpg", "./images/5.jpg", "./images/6.jpg"],
  },
  "kungsholmen-flat": {
    title: "Kungsholmen Shared Flat",
    price: "€690 / month",
    total: "€2,960",
    roomType: "Private room",
    availability: "Available immediately",
    rating: "4.6 rating",
    bookingAmount: "€810",
    description:
      "Private room in a furnished shared flat near the metro, with a shared kitchen, study area, laundry access, and flexible move-in.",
    badges: [
      { label: "Verified listing", kind: "verified" },
      { label: "Secure booking", kind: "protected" },
    ],
    features: [
      "Approximate area: Kungsholmen, Stockholm",
      "18 minutes to KTH",
      "Shared kitchen and furnished common areas",
      "Available for immediate move-in",
    ],
    gallery: ["./images/1.jpg", "./images/5.jpg", "./images/6.jpg", "./images/4.jpg"],
  },
  "central-campus-room": {
    title: "Central Campus Room",
    price: "€760 / month",
    total: "€3,120",
    roomType: "Private room",
    availability: "Sep 1, 2026",
    rating: "4.7 rating",
    bookingAmount: "€880",
    description:
      "Quiet student room with laundry access, flexible stay terms, a shared kitchen, and easy access to campus and public transport.",
    badges: [
      { label: "Verified listing", kind: "verified" },
      { label: "Bills included", kind: "protected" },
    ],
    features: [
      "Approximate area: Central Stockholm",
      "9 minutes to SSE",
      "Bills included in monthly price",
      "Flexible semester-length stay",
    ],
    gallery: ["./images/2.jpg", "./images/4.jpg", "./images/6.jpg", "./images/5.jpg"],
  },
};

let selectedListingId = "sodermalm-studio";
let hasConfirmedBooking = false;

const screenMeta = [
  { id: "home", label: "Home", shortcut: "H" },
  { id: "how-it-works", label: "How It Works", shortcut: "W" },
  { id: "results", label: "Search Housing", shortcut: "S" },
  { id: "details", label: "Listing Details", shortcut: "D" },
  { id: "saved", label: "Saved Listings", shortcut: "V" },
  { id: "auth", label: "Log In / Sign Up", shortcut: "L" },
  { id: "booking-details", label: "Booking Details", shortcut: "B" },
  { id: "booking-payment", label: "Payment", shortcut: "P" },
  { id: "confirmation", label: "Confirmation", shortcut: "C" },
  { id: "dashboard", label: "My Bookings", shortcut: "M" },
  { id: "support", label: "Help", shortcut: "?" },
];

let commandState = {
  root: null,
  input: null,
  list: null,
  items: [],
  filtered: [],
  highlightedIndex: 0,
};

function setBackgroundImage(element, imagePath) {
  if (!element) {
    return;
  }

  element.style.backgroundImage = `url("${imagePath}")`;
  element.style.backgroundPosition = "center";
  element.style.backgroundSize = "cover";
  element.style.backgroundRepeat = "no-repeat";
}

function renderBadgeMarkup(badges = []) {
  return badges
    .map(({ label, kind }) => `<span class="badge ${kind}">${label}</span>`)
    .join("");
}

function renderFeatureMarkup(features = []) {
  return features.map((feature) => `<li>${feature}</li>`).join("");
}

function getDashboardDistanceText(listingId) {
  if (listingId === "kungsholmen-flat") {
    return "18 min to KTH";
  }

  if (listingId === "central-campus-room") {
    return "9 min to SSE";
  }

  return "12 min to university";
}

function getDashboardStayText(listing) {
  if (listing.availability === "Available immediately") {
    return "Move in now - flexible stay";
  }

  if (listing.availability === "Sep 1, 2026") {
    return "From Sep 1, 2026 - semester stay";
  }

  return "Aug 25 - Dec 20, 2026";
}

function updateDashboardState() {
  const emptyState = document.getElementById("dashboard-empty-state");
  const bookedState = document.getElementById("dashboard-booked-state");

  if (!emptyState || !bookedState) {
    return;
  }

  emptyState.hidden = hasConfirmedBooking;
  bookedState.hidden = !hasConfirmedBooking;
}

function updateDashboardBooking(listingId) {
  const listing = listingData[listingId] || listingData["sodermalm-studio"];
  const listingTitle = document.getElementById("dashboard-listing-title");
  const listingStay = document.getElementById("dashboard-listing-stay");
  const listingDistance = document.getElementById("dashboard-listing-distance");
  const paymentAmount = document.getElementById("dashboard-payment-amount");

  if (listingTitle) listingTitle.textContent = listing.title;
  if (listingStay) listingStay.textContent = getDashboardStayText(listing);
  if (listingDistance) listingDistance.textContent = getDashboardDistanceText(listingId);
  if (paymentAmount) paymentAmount.textContent = `${listing.bookingAmount} paid`;
}

function updateListingDetails(listingId) {
  const listing = listingData[listingId] || listingData["sodermalm-studio"];

  selectedListingId = listingId in listingData ? listingId : "sodermalm-studio";

  const title = document.getElementById("details-title");
  const price = document.getElementById("details-price");
  const total = document.getElementById("details-total");
  const roomType = document.getElementById("details-room-type");
  const availability = document.getElementById("details-availability");
  const rating = document.getElementById("details-rating");
  const badges = document.getElementById("details-badges");
  const description = document.getElementById("details-description");
  const features = document.getElementById("details-features");
  const bookingSummaryTitle = document.getElementById("booking-summary-title");
  const bookingPaymentAmount = document.getElementById("booking-payment-amount");

  if (title) title.textContent = listing.title;
  if (price) price.textContent = listing.price;
  if (total) total.textContent = listing.total;
  if (roomType) roomType.textContent = listing.roomType;
  if (availability) availability.textContent = listing.availability;
  if (rating) rating.textContent = listing.rating;
  if (badges) badges.innerHTML = renderBadgeMarkup(listing.badges);
  if (description) description.textContent = listing.description;
  if (features) features.innerHTML = renderFeatureMarkup(listing.features);
  if (bookingSummaryTitle) bookingSummaryTitle.textContent = listing.title;
  if (bookingPaymentAmount) bookingPaymentAmount.textContent = listing.bookingAmount;

  setBackgroundImage(document.getElementById("details-gallery-main"), listing.gallery[0]);
  setBackgroundImage(document.getElementById("details-gallery-thumb-1"), listing.gallery[1]);
  setBackgroundImage(document.getElementById("details-gallery-thumb-2"), listing.gallery[2]);
  setBackgroundImage(document.getElementById("details-gallery-thumb-3"), listing.gallery[3]);
}

function getValidScreenId(targetId) {
  return screens.some((screen) => screen.id === targetId) ? targetId : "home";
}

function setAuthTab(tabId) {
  tabButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.authTab === tabId);
  });

  authPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.id === `${tabId}-panel`);
  });
}

function updateActiveNavigation(targetId) {
  navigationHighlights.forEach((trigger) => {
    const isActive = trigger.dataset.target === targetId;
    trigger.classList.toggle("is-active", isActive);

    if (isActive) {
      trigger.setAttribute("aria-current", "page");
    } else {
      trigger.removeAttribute("aria-current");
    }
  });

  document.body.dataset.screen = targetId;
}

function showScreen(targetId, shouldPushState = true) {
  const nextId = getValidScreenId(targetId);

  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.id === nextId);
  });

  updateActiveNavigation(nextId);

  if (shouldPushState) {
    window.location.hash = nextId;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function requestScreenChange(targetId, trigger) {
  const nextId = getValidScreenId(targetId);
  const listingId = trigger?.dataset.listing;

  if (listingId) {
    updateListingDetails(listingId);
  }

  if (nextId === "confirmation") {
    hasConfirmedBooking = true;
    updateDashboardBooking(selectedListingId);
    updateDashboardState();
  }

  if (trigger?.classList.contains("primary-button")) {
    trigger.classList.add("is-loading");

    window.setTimeout(() => {
      trigger.classList.remove("is-loading");
      showScreen(nextId);
    }, 180);

    return;
  }

  showScreen(nextId);
}

function renderCommandItems(query = "") {
  const normalized = query.trim().toLowerCase();

  commandState.filtered = commandState.items.filter((item) => {
    return (
      item.label.toLowerCase().includes(normalized) ||
      item.id.toLowerCase().includes(normalized)
    );
  });

  commandState.highlightedIndex = 0;

  if (commandState.filtered.length === 0) {
    commandState.list.innerHTML = '<div class="command-empty">No matching screens found.</div>';
    return;
  }

  commandState.list.innerHTML = commandState.filtered
    .map((item, index) => {
      const isActive = window.location.hash.replace("#", "") === item.id || (!window.location.hash && item.id === "home");
      return `
        <button class="command-item ${index === 0 ? "is-highlighted" : ""}" type="button" data-target="${item.id}">
          <span>${item.label}${isActive ? " • Current" : ""}</span>
          <small>${item.shortcut}</small>
        </button>
      `;
    })
    .join("");
}

function closeCommandPalette() {
  if (!commandState.root) {
    return;
  }

  commandState.root.classList.remove("is-open");
  document.body.style.overflow = "";
}

function openCommandPalette() {
  if (!commandState.root) {
    return;
  }

  commandState.root.classList.add("is-open");
  document.body.style.overflow = "hidden";
  renderCommandItems(commandState.input.value);
  commandState.input.focus();
  commandState.input.select();
}

function moveHighlight(direction) {
  if (commandState.filtered.length === 0) {
    return;
  }

  const maxIndex = commandState.filtered.length - 1;
  commandState.highlightedIndex =
    direction === "down"
      ? Math.min(maxIndex, commandState.highlightedIndex + 1)
      : Math.max(0, commandState.highlightedIndex - 1);

  [...commandState.list.querySelectorAll(".command-item")].forEach((item, index) => {
    item.classList.toggle("is-highlighted", index === commandState.highlightedIndex);
  });
}

function selectHighlightedCommand() {
  const selected = commandState.filtered[commandState.highlightedIndex];

  if (!selected) {
    return;
  }

  closeCommandPalette();
  showScreen(selected.id);
}

function createCommandPalette() {
  const root = document.createElement("div");
  root.className = "command-palette";
  root.innerHTML = `
    <div class="command-backdrop" data-command-close="true"></div>
    <div class="command-dialog" role="dialog" aria-modal="true" aria-label="Quick navigation">
      <input class="command-input" type="text" placeholder="Jump to a screen..." />
      <div class="command-list"></div>
    </div>
  `;

  document.body.appendChild(root);

  commandState = {
    root,
    input: root.querySelector(".command-input"),
    list: root.querySelector(".command-list"),
    items: screenMeta,
    filtered: screenMeta,
    highlightedIndex: 0,
  };

  renderCommandItems();

  root.addEventListener("click", (event) => {
    const closeTrigger = event.target.closest("[data-command-close='true']");
    const item = event.target.closest(".command-item");

    if (closeTrigger) {
      closeCommandPalette();
    }

    if (item) {
      closeCommandPalette();
      showScreen(item.dataset.target);
    }
  });

  commandState.input.addEventListener("input", (event) => {
    renderCommandItems(event.target.value);
  });

  commandState.input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveHighlight("down");
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight("up");
    }

    if (event.key === "Enter") {
      event.preventDefault();
      selectHighlightedCommand();
    }
  });
}

triggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const targetId = trigger.dataset.target;

    if (!targetId) {
      return;
    }

    requestScreenChange(targetId, trigger);
  });
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setAuthTab(button.dataset.authTab);
  });
});

window.addEventListener("hashchange", () => {
  const targetId = window.location.hash.replace("#", "") || "home";
  showScreen(targetId, false);
});

window.addEventListener("keydown", (event) => {
  const isMetaShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

  if (isMetaShortcut) {
    event.preventDefault();

    if (commandState.root.classList.contains("is-open")) {
      closeCommandPalette();
    } else {
      openCommandPalette();
    }
  }

  if (event.key === "Escape") {
    closeCommandPalette();
  }
});

createCommandPalette();
setAuthTab("signup");
updateListingDetails(selectedListingId);
updateDashboardBooking(selectedListingId);
updateDashboardState();
showScreen(window.location.hash.replace("#", "") || "home", false);
