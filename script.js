const screens = [...document.querySelectorAll(".screen")];
const triggers = [...document.querySelectorAll(".nav-trigger")];
const tabButtons = [...document.querySelectorAll(".tab-button")];
const authPanels = [...document.querySelectorAll(".auth-panel")];
const navigationHighlights = [
  ...document.querySelectorAll(".topbar .nav-trigger, .footer .nav-trigger, .support-fab, .brand"),
];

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
showScreen(window.location.hash.replace("#", "") || "home", false);
