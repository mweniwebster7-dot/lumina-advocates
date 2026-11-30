const filterButtons = document.querySelectorAll(".filter-btn");
const practiceCards = document.querySelectorAll("#practice-areas .card[data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    practiceCards.forEach((card) => {
      const matches = selected === "all" || card.dataset.category === selected;
      card.hidden = !matches;
    });
  });
});
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}
const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");


// --- Inquiry Storage & Contact Form ---
const STORAGE_KEY_INQUIRIES = "lumina_inquiries";
const STORAGE_KEY_ADMIN = "lumina_admin_logged_in";

// Demo credentials (front-end prototype only)
// Demo admin accounts (front-end prototype only)
const ADMIN_ACCOUNTS = [
  { username: "admin", password: "lumina2026", label: "Primary Admin" },
  { username: "admin2", password: "lumina2026backup", label: "Backup Admin" }
];

function getInquiries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY_INQUIRIES) || "[]");
}

function saveInquiry(entry) {
  const existing = getInquiries();
  existing.unshift(entry);
  localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(existing));
}

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = contactForm.querySelector("#name");
    const emailInput = contactForm.querySelector("#email");
    const matterSelect = contactForm.querySelector("#matter");
    const messageInput = contactForm.querySelector("#message");

    const visitorName = nameInput ? nameInput.value.trim() : "";
    const visitorEmail = emailInput ? emailInput.value.trim() : "";
    const selectedLabel = matterSelect
      ? matterSelect.options[matterSelect.selectedIndex].text
      : "General Inquiry";
    const messageText = messageInput ? messageInput.value.trim() : "";

    saveInquiry({
      name: visitorName,
      email: visitorEmail,
      matter: selectedLabel,
      message: messageText,
      date: new Date().toLocaleString()
    });

    formStatus.hidden = false;
    formStatus.textContent = `Thank you, ${visitorName}. Your inquiry regarding ${selectedLabel} has been recorded for Lumina & Lumina Advocates.`;

    contactForm.reset();
    renderInquiries();
  });
}

// --- Admin Panel Logic ---
const adminPanel = document.querySelector("#admin-panel");
const openAdminLink = document.querySelector("#open-admin-link");
const closeAdminBtn = document.querySelector("#close-admin-btn");
const adminLoginForm = document.querySelector("#admin-login-form");
const adminLoginError = document.querySelector("#admin-login-error");
const adminDashboard = document.querySelector("#admin-dashboard");
const adminLogoutBtn = document.querySelector("#admin-logout-btn");
const clearInquiriesBtn = document.querySelector("#clear-inquiries-btn");
const inquiryList = document.querySelector("#inquiry-list");
const inquiryCount = document.querySelector("#inquiry-count");

const inquirySearch = document.querySelector("#inquiry-search");

function renderInquiries() {
  if (!inquiryList || !inquiryCount) return;
  const allItems = getInquiries();
  const query = inquirySearch ? inquirySearch.value.trim().toLowerCase() : "";

  const filteredItems = query
    ? allItems.filter((item) =>
        `${item.name} ${item.email} ${item.matter} ${item.message} ${item.date}`
          .toLowerCase()
          .includes(query)
      )
    : allItems;

  inquiryCount.textContent =
    query && filteredItems.length !== allItems.length
      ? `${filteredItems.length} of ${allItems.length}`
      : String(allItems.length);

  if (allItems.length === 0) {
    inquiryList.innerHTML = "<p>No client inquiries submitted yet.</p>";
    return;
  }

  if (filteredItems.length === 0) {
    inquiryList.innerHTML = "<p>No matching inquiries found.</p>";
    return;
  }

  inquiryList.innerHTML = filteredItems
    .map(
      (item) => `
      <div class="inquiry-item">
        <div class="inquiry-item-header">
          <strong>${item.name} (${item.email})</strong>
          <span>${item.matter} &bull; ${item.date}</span>
        </div>
        <p>${item.message}</p>
      </div>
    `
    )
    .join("");
}

function updateAdminView() {
  if (!adminLoginForm || !adminDashboard) return;
  const isLoggedIn = localStorage.getItem(STORAGE_KEY_ADMIN) === "true";
  adminLoginForm.hidden = isLoggedIn;
  adminDashboard.hidden = !isLoggedIn;
  if (isLoggedIn) {
    if (adminPanel) adminPanel.hidden = false;
    renderInquiries();
  }
}

if (openAdminLink && adminPanel) {
  openAdminLink.addEventListener("click", (event) => {
    event.preventDefault();
    adminPanel.hidden = false;
    adminPanel.scrollIntoView({ behavior: "smooth" });
  });
}

if (closeAdminBtn && adminPanel) {
  closeAdminBtn.addEventListener("click", () => {
    adminPanel.hidden = true;
  });
}

if (adminLoginForm) {
  if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const userVal = document.querySelector("#admin-user").value.trim();
    const passVal = document.querySelector("#admin-pass").value;

    const matchedAdmin = ADMIN_ACCOUNTS.find(
      (acc) => acc.username === userVal && acc.password === passVal
    );

    if (matchedAdmin) {
      localStorage.setItem(STORAGE_KEY_ADMIN, "true");
      adminLoginError.hidden = true;
      adminLoginForm.reset();
      updateAdminView();

    } else {
      adminLoginError.hidden = false;
      adminLoginError.textContent = "Invalid administrator username or password.";
    }
  });
}
}
if (inquirySearch) {
  inquirySearch.addEventListener("input", renderInquiries);
}
if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_ADMIN);
    updateAdminView();
  });
}

if (clearInquiriesBtn) {
  clearInquiriesBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_INQUIRIES);
    renderInquiries();
  });
}

updateAdminView();