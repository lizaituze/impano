// Impano interactivity for a multi-page setup.
// Each feature initializes only when its matching page elements exist.

const STORAGE_KEY = "basketballBasicsHubState";
const AUTH_USERS_KEY = "basketballBasicsHubUsers";
const AUTH_SESSION_KEY = "basketballBasicsHubSession";
const HOSTED_RESET_KEY = "basketballBasicsHubHostedResetV1";
const CONTACT_RECEIVER_EMAIL = "your-email@example.com";

const defaultState = {
  assessment: {
    Shooting: 3,
    Dribbling: 3,
    Passing: 3,
    Defense: 3
  },
  bestSkill: "Not evaluated",
  focusSkill: "Not evaluated",
  recommendedPosition: "Not completed",
  recommendedReason: "",
  scenarioScore: 0,
  scenarioAnswered: 0,
  payments: [],
  bookings: [],
  passport: null,
  combine: []
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { ...defaultState };
    }

    return {
      ...defaultState,
      ...JSON.parse(saved),
      assessment: {
        ...defaultState.assessment,
        ...(JSON.parse(saved).assessment || {})
      }
    };
  } catch (error) {
    return { ...defaultState };
  }
}

function resetHostedStateIfNeeded() {
  try {
    if (localStorage.getItem(HOSTED_RESET_KEY) === "done") {
      return;
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.setItem(HOSTED_RESET_KEY, "done");
  } catch (error) {
    // If storage is unavailable, fall back to in-memory defaults.
  }
}

resetHostedStateIfNeeded();

const appState = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function loadAccounts() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(accounts));
}

function loadSession() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) {
      return null;
    }

    const session = JSON.parse(raw);
    if (!session || !session.email) {
      return null;
    }

    return session;
  } catch (error) {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(AUTH_SESSION_KEY);
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getTodayIsoDate() {
  return new Date().toISOString().split("T")[0];
}

function escapeHtml(input) {
  return String(input)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* ------------------------------------------------------------------
   Coach portraits: illustrated, generated from the coach's name so each
   coach always looks the same. Give a coach a `photo` path to use a real
   picture instead (for example "assets/coaches/eric.jpg").
------------------------------------------------------------------- */

const FEMALE_FIRST_NAMES = ["amina", "sarah", "gloria"];
const PORTRAIT_SKIN_TONES = ["#8d5524", "#6b3e1e", "#a0612f", "#7a4422", "#b9773e", "#5b3519"];

function hashString(input) {
  let hash = 0;
  for (const char of String(input)) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

function coachPortraitSvg(name, crop = false, gender = "") {
  const clean = String(name || "").replace(/^Coach\s+/i, "").trim();
  const first = clean.split(/\s+/)[0].toLowerCase();
  const hash = hashString(clean);
  const female = gender ? gender === "F" : FEMALE_FIRST_NAMES.includes(first);
  const skin = PORTRAIT_SKIN_TONES[hash % PORTRAIT_SKIN_TONES.length];
  const hair = "#1a1210";
  const navyBackground = hash % 2 === 0;
  const background = navyBackground ? "#1f2b47" : "#ff5a1f";
  const jersey = navyBackground ? "#ff5a1f" : "#1f2b47";
  const number = (hash % 33) + 1;
  const style = female ? (hash % 2 ? "long" : "bun") : ["buzz", "afro", "band", "bald"][hash % 4];

  let hairBack = "";
  let hairFront = "";
  if (style === "long") {
    hairBack = `<path d="M76 60C74 28 126 28 124 60L127 98C118 104 110 96 112 76H88C90 96 82 104 73 98Z" fill="${hair}"/>`;
    hairFront = `<path d="M80 56C79 32 121 32 120 56C114 42 86 42 80 56Z" fill="${hair}"/>`;
  } else if (style === "bun") {
    hairBack = `<circle cx="100" cy="29" r="11" fill="${hair}"/>`;
    hairFront = `<path d="M80 56C79 32 121 32 120 56C114 42 86 42 80 56Z" fill="${hair}"/>`;
  } else if (style === "afro") {
    hairBack = `<circle cx="100" cy="47" r="27" fill="${hair}"/>`;
  } else if (style === "buzz" || style === "band") {
    hairFront = `<path d="M81 55C80 33 120 33 119 55C116 43 84 43 81 55Z" fill="${hair}"/>`;
    if (style === "band") {
      hairFront += `<rect x="81" y="43" width="38" height="6" rx="3" fill="${navyBackground ? "#ffffff" : "#ff5a1f"}"/>`;
    }
  }

  const viewBox = crop ? "64 24 72 72" : "-28 4 256 126";
  return `<svg class="portrait" viewBox="${viewBox}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${escapeHtml(clean)}">
    <rect x="-60" y="-20" width="320" height="160" fill="${background}"/>
    <circle cx="100" cy="132" r="72" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2"/>
    <circle cx="100" cy="132" r="30" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2"/>
    ${hairBack}
    <rect x="92" y="70" width="16" height="22" rx="6" fill="${skin}"/>
    <rect x="92" y="70" width="16" height="22" rx="6" fill="rgba(0,0,0,.18)"/>
    <path d="M52 130C56 100 78 90 100 90S144 100 148 130Z" fill="${jersey}"/>
    <path d="M89 90L100 105L111 90Z" fill="${skin}"/>
    <path d="M87 90L100 107L113 90" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
    <text x="100" y="125" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="800" fill="#fff">${number}</text>
    <circle cx="81" cy="60" r="4.5" fill="${skin}"/>
    <circle cx="119" cy="60" r="4.5" fill="${skin}"/>
    <ellipse cx="100" cy="57" rx="19" ry="22" fill="${skin}"/>
    ${hairFront}
    <path d="M90 52.5h6M104 52.5h6" stroke="${hair}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="93" cy="58.5" r="2.2" fill="${hair}"/>
    <circle cx="107" cy="58.5" r="2.2" fill="${hair}"/>
    <path d="M94 67Q100 72 106 67" fill="none" stroke="#3a1d10" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

function coachPhotoHtml(coach, crop = false) {
  if (coach && coach.photo) {
    return `<img class="portrait" src="${escapeHtml(coach.photo)}" alt="${escapeHtml(coach.name)}" loading="lazy">`;
  }
  return coachPortraitSvg(coach ? coach.name : "", crop);
}

/* Small round portraits anywhere: <span class="avatar" data-portrait="Coach Name"> */
function initPortraits() {
  document.querySelectorAll("[data-portrait]").forEach((el) => {
    el.innerHTML = coachPortraitSvg(el.dataset.portrait, true);
  });
}

function initAuthForms() {
  const authWrap = document.getElementById("authPage");
  const loginForm = document.getElementById("loginForm");
  const resetForm = document.getElementById("resetForm");
  const signupForm = document.getElementById("signupForm");
  const openLoginBtn = document.getElementById("openLogin");
  const openSignupBtn = document.getElementById("openSignup");
  const openResetBtn = document.getElementById("openReset");
  const backToLoginBtn = document.getElementById("backToLogin");
  const authMessage = document.getElementById("authMessage");

  if (!authWrap || !loginForm || !resetForm || !signupForm || !authMessage) {
    return;
  }

  const activeSession = loadSession();
  if (activeSession) {
    authMessage.textContent = `You are already signed in as ${activeSession.name}. Redirecting to your dashboard...`;
    authMessage.className = "result-panel success";
    window.setTimeout(() => {
      window.location.href = "member-dashboard.html";
    }, 700);
    return;
  }

  function showPanel(mode) {
    const showLogin = mode === "login";
    const showReset = mode === "reset";
    const showSignup = mode === "signup";
    loginForm.classList.toggle("hidden", !showLogin);
    resetForm.classList.toggle("hidden", !showReset);
    signupForm.classList.toggle("hidden", !showSignup);
    authMessage.textContent = "";
    authMessage.className = "result-panel hidden";
  }

  if (openLoginBtn) {
    openLoginBtn.addEventListener("click", () => showPanel("login"));
  }

  if (openSignupBtn) {
    openSignupBtn.addEventListener("click", () => showPanel("signup"));
  }

  if (openResetBtn) {
    openResetBtn.addEventListener("click", () => showPanel("reset"));
  }

  if (backToLoginBtn) {
    backToLoginBtn.addEventListener("click", () => showPanel("login"));
  }

  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const name = String(formData.get("name") || "").trim();
    const email = normalizeEmail(formData.get("email"));
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (!name || !email || !password) {
      authMessage.textContent = "Please fill in all required fields.";
      authMessage.className = "result-panel fail";
      return;
    }

    if (password.length < 6) {
      authMessage.textContent = "Password must be at least 6 characters.";
      authMessage.className = "result-panel fail";
      return;
    }

    if (password !== confirmPassword) {
      authMessage.textContent = "Passwords do not match.";
      authMessage.className = "result-panel fail";
      return;
    }

    const accounts = loadAccounts();
    const exists = accounts.some((account) => normalizeEmail(account.email) === email);
    if (exists) {
      authMessage.textContent = "That email is already registered. Try logging in instead.";
      authMessage.className = "result-panel fail";
      return;
    }

    const account = {
      name,
      email,
      password,
      createdAt: Date.now()
    };

    accounts.push(account);
    saveAccounts(accounts);
    saveSession({ name: account.name, email: account.email });

    authMessage.textContent = "Account created successfully. Opening your dashboard...";
    authMessage.className = "result-panel success";

    window.setTimeout(() => {
      window.location.href = "member-dashboard.html";
    }, 700);
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const email = normalizeEmail(formData.get("email"));
    const password = String(formData.get("password") || "");

    const accounts = loadAccounts();
    const account = accounts.find((item) => normalizeEmail(item.email) === email && item.password === password);

    if (!account) {
      authMessage.textContent = "Invalid email or password. Please try again.";
      authMessage.className = "result-panel fail";
      return;
    }

    saveSession({ name: account.name, email: account.email });
    authMessage.textContent = "Login successful. Opening your dashboard...";
    authMessage.className = "result-panel success";

    window.setTimeout(() => {
      window.location.href = "member-dashboard.html";
    }, 700);
  });

  resetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(resetForm);
    const email = normalizeEmail(formData.get("email"));
    const newPassword = String(formData.get("newPassword") || "");
    const confirmNewPassword = String(formData.get("confirmNewPassword") || "");

    if (!email || !newPassword || !confirmNewPassword) {
      authMessage.textContent = "Please fill in all reset fields.";
      authMessage.className = "result-panel fail";
      return;
    }

    if (newPassword.length < 6) {
      authMessage.textContent = "New password must be at least 6 characters.";
      authMessage.className = "result-panel fail";
      return;
    }

    if (newPassword !== confirmNewPassword) {
      authMessage.textContent = "New passwords do not match.";
      authMessage.className = "result-panel fail";
      return;
    }

    const accounts = loadAccounts();
    const accountIndex = accounts.findIndex((account) => normalizeEmail(account.email) === email);

    if (accountIndex === -1) {
      authMessage.textContent = "No account found with that email.";
      authMessage.className = "result-panel fail";
      return;
    }

    accounts[accountIndex] = {
      ...accounts[accountIndex],
      password: newPassword
    };
    saveAccounts(accounts);

    const loginEmailInput = loginForm.querySelector('input[name="email"]');
    const loginPasswordInput = loginForm.querySelector('input[name="password"]');
    if (loginEmailInput) {
      loginEmailInput.value = email;
    }
    if (loginPasswordInput) {
      loginPasswordInput.value = "";
    }

    showPanel("login");
    authMessage.textContent = "Password updated. Please login with your new password.";
    authMessage.className = "result-panel success";
  });
}

function initCoachBookingDashboard() {
  const coachGrid = document.getElementById("coachGrid");
  const bookingList = document.getElementById("bookingList");
  const upcomingSessionsEl = document.getElementById("upcomingSessions");
  const coachWelcome = document.getElementById("coachWelcome");
  const logoutBtn = document.getElementById("logoutBtn") || document.getElementById("memberLogoutBtn");

  if (!coachGrid || !logoutBtn) {
    return;
  }

  const session = loadSession();
  if (!session) {
    window.location.replace("account.html");
    return;
  }

  if (coachWelcome) {
    coachWelcome.textContent = `Welcome, ${session.name}. Choose a coach and book your next training session.`;
  }

  const coaches = [
    {
      id: "coach-1",
      name: "Coach Eric Kamali",
      group: "The Community League",
      court: "Maison des Jeunes Kimisagara",
      price: 15000,
      slots: ["08:00 AM", "11:00 AM", "03:00 PM", "06:00 PM"]
    },
    {
      id: "coach-2",
      name: "Coach Amina Niyonkuru",
      group: "Ujaama Basketball Academy",
      court: "Ujaama Basketball Court",
      price: 15000,
      slots: ["09:00 AM", "01:00 PM", "04:00 PM", "07:00 PM"]
    },
    {
      id: "coach-3",
      name: "Coach Brian Uwizeyimana",
      group: "Ujaama Basketball Academy",
      court: "Ujaama Basketball Court",
      price: 15000,
      slots: ["07:30 AM", "10:30 AM", "05:30 PM"]
    },
    {
      id: "coach-4",
      name: "Coach Peter Mugenzi",
      group: "Cercle Sportif de Kigali",
      court: "Cercle Sportif de Kigali",
      price: 15000,
      slots: ["12:00 PM", "02:00 PM", "05:00 PM"]
    },
    {
      id: "coach-5",
      name: "Coach Sarah Nyirahabimana",
      group: "Rafiki Club",
      court: "Rafiki Club",
      price: 15000,
      slots: ["08:30 AM", "12:30 PM", "04:30 PM"]
    },
    {
      id: "coach-6",
      name: "Coach Claude Habimana",
      group: "The Community League",
      court: "The Community League",
      price: 15000,
      slots: ["06:30 AM", "09:30 AM", "06:30 PM"]
    },
    {
      id: "coach-7",
      name: "Coach Daniel Carter",
      group: "Cercle Sportif de Kigali",
      court: "Cercle Sportif de Kigali",
      price: 15000,
      slots: ["08:00 AM", "01:30 PM", "05:30 PM"]
    },
    {
      id: "coach-8",
      name: "Coach Gloria Uwimana",
      group: "Rafiki Club",
      court: "Rafiki Club",
      price: 15000,
      slots: ["09:00 AM", "12:00 PM", "07:00 PM"]
    }
  ];

  if (!Array.isArray(appState.bookings)) {
    appState.bookings = [];
  }

  function userBookings() {
    return appState.bookings.filter((booking) => normalizeEmail(booking.userEmail) === normalizeEmail(session.email));
  }

  function renderBookings() {
    const bookings = userBookings().sort((a, b) => b.createdAt - a.createdAt);
    const target = bookingList || upcomingSessionsEl;
    if (!target) {
      return;
    }

    target.innerHTML = "";

    if (!bookings.length) {
      const empty = document.createElement("li");
      empty.className = "booking-empty";
      empty.textContent = "No sessions booked yet.";
      target.appendChild(empty);
      return;
    }

    bookings.forEach((booking) => {
      const item = document.createElement("li");
      item.className = "booking-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(booking.coachName)}</strong>
          <p>Court: ${escapeHtml(booking.court || "Main Training Court")}</p>
          <p>${escapeHtml(booking.date)} at ${escapeHtml(booking.slot)} (${escapeHtml(booking.mode || "In-Person")})</p>
          <p>${escapeHtml(booking.priceLabel || "15,000 RWF / month")}</p>
        </div>
        <button type="button" class="btn btn-secondary booking-cancel" data-booking-id="${escapeHtml(booking.id)}">Cancel</button>
      `;
      target.appendChild(item);
    });

    target.querySelectorAll(".booking-cancel").forEach((button) => {
      button.addEventListener("click", () => {
        const bookingId = button.getAttribute("data-booking-id");
        appState.bookings = appState.bookings.filter((booking) => booking.id !== bookingId);
        saveState();
        renderBookings();
      });
    });
  }

  function createCoachCard(coach) {
    const card = document.createElement("article");
    card.className = "coach-card";
    let badgeClass = "coach-price-badge";
    let badgeText = "🆓 Free";
    if (coach.price === 5000) {
      badgeClass += " price-5000";
      badgeText = "5,000 RWF";
    } else if (coach.price === 10000) {
      badgeClass += " price-10000";
      badgeText = "10,000 RWF";
    } else if (coach.price === 15000) {
      badgeClass += " price-15000";
      badgeText = "15,000 RWF / month";
    }
    const initials = coach.name
      .replace(/^Coach\s+/i, "")
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase();
    const groupIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/></svg>';
    const pinIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';

    card.innerHTML = `
      <div class="coach-photo" data-initials="${escapeHtml(initials)}">
        ${coachPhotoHtml(coach)}
        <span class="${badgeClass}">${badgeText}</span>
      </div>
      <div class="coach-header">
        <div class="coach-title">
          <h3>${escapeHtml(coach.name)}</h3>
        </div>
      </div>
      <p class="coach-level">${groupIcon}${escapeHtml(coach.group || "Community League")}</p>
      ${coach.court && coach.court !== coach.group ? `<p class="coach-level">${pinIcon}${escapeHtml(coach.court)}</p>` : ""}
      <div class="coach-fields">
        <label>
          Date
          <input type="date" class="coach-date" min="${getTodayIsoDate()}">
        </label>
        <label>
          Time
          <select class="coach-slot">
            ${coach.slots.map((slot) => `<option value="${escapeHtml(slot)}">${escapeHtml(slot)}</option>`).join("")}
          </select>
        </label>
      </div>
      <button type="button" class="btn coach-book">Book Session</button>
      <p class="coach-status" aria-live="polite"></p>
    `;

    const dateInput = card.querySelector(".coach-date");
    const slotSelect = card.querySelector(".coach-slot");
    const bookBtn = card.querySelector(".coach-book");
    const status = card.querySelector(".coach-status");

    bookBtn.addEventListener("click", () => {
      const date = dateInput.value;
      if (!date) {
        status.textContent = "Choose a date before booking.";
        status.className = "coach-status fail";
        return;
      }

      const booking = {
        id: `${coach.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userEmail: session.email,
        coachName: coach.name,
        court: coach.court,
        date,
        slot: slotSelect.value,
        mode: "In-Person",
        priceLabel: coach.price === 15000 ? "15,000 RWF / month" : `${coach.price.toLocaleString()} RWF`,
        createdAt: Date.now()
      };

      appState.bookings.push(booking);
      saveState();
      renderBookings();

      status.textContent = "Session booked successfully.";
      status.className = "coach-status success";

      window.setTimeout(() => {
        window.location.href = "member-dashboard.html";
      }, 700);
    });

    return card;
  }

  coachGrid.innerHTML = "";
  coaches.forEach((coach) => {
    const card = createCoachCard(coach);
    card.dataset.court = coach.court;
    coachGrid.appendChild(card);
  });

  // Court filter chips
  const courts = [...new Set(coaches.map((coach) => coach.court))];
  coachGrid.parentNode.querySelectorAll(".court-filter").forEach((el) => el.remove());
  const filterBar = document.createElement("div");
  filterBar.className = "court-filter";
  filterBar.setAttribute("role", "group");
  filterBar.setAttribute("aria-label", "Filter coaches by court");
  filterBar.innerHTML = ["All courts", ...courts]
    .map((court, index) => `<button type="button" class="court-chip${index === 0 ? " is-active" : ""}" data-court="${index === 0 ? "" : escapeHtml(court)}" aria-pressed="${index === 0}">${escapeHtml(court)}</button>`)
    .join("");
  coachGrid.parentNode.insertBefore(filterBar, coachGrid);
  filterBar.addEventListener("click", (event) => {
    const chip = event.target.closest(".court-chip");
    if (!chip) return;
    const selected = chip.dataset.court;
    filterBar.querySelectorAll(".court-chip").forEach((btn) => {
      const active = btn === chip;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    coachGrid.querySelectorAll("[data-court]").forEach((card) => {
      card.hidden = Boolean(selected) && card.dataset.court !== selected;
    });
  });

  logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "account.html";
  });

  renderBookings();
}

function initMemberDashboard() {
  const memberDashboard = document.getElementById("memberDashboard");
  const memberName = document.getElementById("memberName");
  const memberPlan = document.getElementById("memberPlan");
  const memberProgress = document.getElementById("memberProgress");
  const memberPayments = document.getElementById("memberPayments");
  const paymentForm = document.getElementById("paymentForm");
  const paymentAmount = document.getElementById("paymentAmount");
  const paymentMethod = document.getElementById("paymentMethod");
  const paymentMessage = document.getElementById("paymentMessage");
  const upcomingSessions = document.getElementById("upcomingSessions");
  const logoutBtn = document.getElementById("memberLogoutBtn");

  if (!memberDashboard || !memberName || !memberPlan || !memberProgress || !memberPayments || !paymentForm || !paymentAmount || !paymentMethod || !paymentMessage || !upcomingSessions || !logoutBtn) {
    return;
  }

  const session = loadSession();
  if (!session) {
    window.location.replace("account.html");
    return;
  }

  if (!Array.isArray(appState.payments)) {
    appState.payments = [];
  }

  const userBookings = () => {
    return appState.bookings.filter((booking) => normalizeEmail(booking.userEmail) === normalizeEmail(session.email));
  };

  const userPayments = () => {
    return appState.payments.filter((payment) => normalizeEmail(payment.userEmail) === normalizeEmail(session.email));
  };

  function renderUpcomingSessions() {
    const bookings = userBookings().sort((a, b) => b.createdAt - a.createdAt);
    upcomingSessions.innerHTML = "";

    if (!bookings.length) {
      const empty = document.createElement("li");
      empty.className = "dashboard-empty";
      empty.textContent = "No coaching sessions booked yet.";
      upcomingSessions.appendChild(empty);
      return;
    }

    bookings.slice(0, 4).forEach((booking) => {
      const item = document.createElement("li");
      item.className = "dashboard-list-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(booking.coachName)}</strong>
          <p>${escapeHtml(booking.date)} at ${escapeHtml(booking.slot)}</p>
          <p>${escapeHtml(booking.court || "Main Training Court")}</p>
        </div>
        <span class="dashboard-pill">${escapeHtml(booking.mode || "Session")}</span>
      `;
      upcomingSessions.appendChild(item);
    });
  }

  function renderPayments() {
    const payments = userPayments().sort((a, b) => b.createdAt - a.createdAt);
    memberPayments.innerHTML = "";

    if (!payments.length) {
      const empty = document.createElement("li");
      empty.className = "dashboard-empty";
      empty.textContent = "No payments recorded yet.";
      memberPayments.appendChild(empty);
      return;
    }

    payments.forEach((payment) => {
      const item = document.createElement("li");
      item.className = "dashboard-list-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(payment.amountLabel || `${Number(payment.amount).toLocaleString()} RWF`)}</strong>
          <p>${escapeHtml(payment.method)} · ${escapeHtml(payment.note || "Monthly membership payment")}</p>
          <p>${escapeHtml(new Date(payment.createdAt).toLocaleDateString())}</p>
        </div>
        <span class="dashboard-pill success">Paid</span>
      `;
      memberPayments.appendChild(item);
    });
  }

  function updateSummary() {
    const bookingCount = userBookings().length;
    const paymentCount = userPayments().length;
    const latestPayment = userPayments().sort((a, b) => b.createdAt - a.createdAt)[0];

    memberName.textContent = session.name;
    memberPlan.textContent = "15,000 RWF / month membership";
    memberProgress.textContent = `${bookingCount} booked session${bookingCount === 1 ? "" : "s"}`;
    paymentMessage.textContent = latestPayment ? `Last payment: ${latestPayment.amountLabel || `${Number(latestPayment.amount).toLocaleString()} RWF`}` : "No payment made yet.";

    const planCount = document.getElementById("memberPlanCount");
    const paymentCountEl = document.getElementById("memberPaymentCount");
    const coachLinkCount = document.getElementById("memberCoachLinkCount");

    if (planCount) {
      planCount.textContent = "Monthly";
    }
    if (paymentCountEl) {
      paymentCountEl.textContent = String(paymentCount);
    }
    if (coachLinkCount) {
      coachLinkCount.textContent = String(Math.max(1, bookingCount));
    }
  }

  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const amount = Number(paymentAmount.value);
    if (!amount || amount < 15000) {
      paymentMessage.textContent = "Enter at least 15,000 RWF for the monthly payment.";
      paymentMessage.className = "dashboard-note fail";
      return;
    }

    if (!paymentMethod.value) {
      paymentMessage.textContent = "Choose a payment method.";
      paymentMessage.className = "dashboard-note fail";
      return;
    }

    const payment = {
      id: `payment-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userEmail: session.email,
      amount,
      amountLabel: `${amount.toLocaleString()} RWF / month`,
      method: paymentMethod.value,
      note: "Membership payment",
      createdAt: Date.now()
    };

    appState.payments.push(payment);
    saveState();
    renderPayments();
    updateSummary();

    paymentMessage.textContent = "Payment recorded successfully.";
    paymentMessage.className = "dashboard-note success";
    paymentForm.reset();
    paymentAmount.value = "15000";
    paymentMethod.value = "";
  });

  // Quick Actions removed from dashboard; no DOM adjustments needed here.

  logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "account.html";
  });

  updateSummary();
  renderUpcomingSessions();
  renderPayments();
  // Ensure coaches are rendered inside the member dashboard
  try {
    initCoachBookingDashboard();
  } catch (e) {
    // ignore if already initialized elsewhere
  }
}

function initContactForm() {
  const contactForm = document.getElementById("contactForm");
  const contactMessage = document.getElementById("contactMessage");
  const phoneCodeInput = document.getElementById("phoneCodeSearch");
  const phoneCodeList = document.getElementById("phoneCodeList");
  const phoneCodeSearch = document.getElementById("phoneCodeSearch");

  if (!contactForm || !contactMessage) {
    return;
  }

  let allPhoneCodes = [];

  async function loadWorldwidePhoneCodes() {
    if (!phoneCodeInput || !phoneCodeList) {
      return;
    }

    const fallbackCodes = [
      "+1",
      "+7",
      "+20",
      "+27",
      "+30",
      "+31",
      "+32",
      "+33",
      "+34",
      "+39",
      "+40",
      "+41",
      "+43",
      "+44",
      "+45",
      "+46",
      "+47",
      "+48",
      "+49",
      "+51",
      "+52",
      "+53",
      "+54",
      "+55",
      "+56",
      "+57",
      "+58",
      "+60",
      "+61",
      "+62",
      "+63",
      "+64",
      "+65",
      "+66",
      "+81",
      "+82",
      "+84",
      "+86",
      "+90",
      "+91",
      "+92",
      "+93",
      "+94",
      "+95",
      "+98",
      "+211",
      "+212",
      "+213",
      "+216",
      "+218",
      "+220",
      "+221",
      "+222",
      "+223",
      "+224",
      "+225",
      "+226",
      "+227",
      "+228",
      "+229",
      "+230",
      "+231",
      "+232",
      "+233",
      "+234",
      "+235",
      "+236",
      "+237",
      "+238",
      "+239",
      "+240",
      "+241",
      "+242",
      "+243",
      "+244",
      "+245",
      "+246",
      "+248",
      "+249",
      "+250",
      "+251",
      "+252",
      "+253",
      "+254",
      "+255",
      "+256",
      "+257",
      "+258",
      "+260",
      "+261",
      "+262",
      "+263",
      "+264",
      "+265",
      "+266",
      "+267",
      "+268",
      "+269",
      "+290",
      "+291",
      "+297",
      "+298",
      "+299",
      "+350",
      "+351",
      "+352",
      "+353",
      "+354",
      "+355",
      "+356",
      "+357",
      "+358",
      "+359",
      "+370",
      "+371",
      "+372",
      "+373",
      "+374",
      "+375",
      "+376",
      "+377",
      "+378",
      "+380",
      "+381",
      "+382",
      "+383",
      "+385",
      "+386",
      "+387",
      "+389",
      "+420",
      "+421",
      "+423",
      "+500",
      "+501",
      "+502",
      "+503",
      "+504",
      "+505",
      "+506",
      "+507",
      "+508",
      "+509",
      "+590",
      "+591",
      "+592",
      "+593",
      "+594",
      "+595",
      "+596",
      "+597",
      "+598",
      "+599",
      "+670",
      "+672",
      "+673",
      "+674",
      "+675",
      "+676",
      "+677",
      "+678",
      "+679",
      "+680",
      "+681",
      "+682",
      "+683",
      "+685",
      "+686",
      "+687",
      "+688",
      "+689",
      "+690",
      "+691",
      "+692",
      "+850",
      "+852",
      "+853",
      "+855",
      "+856",
      "+880",
      "+886",
      "+960",
      "+961",
      "+962",
      "+963",
      "+964",
      "+965",
      "+966",
      "+967",
      "+968",
      "+970",
      "+971",
      "+972",
      "+973",
      "+974",
      "+975",
      "+976",
      "+977",
      "+992",
      "+993",
      "+994",
      "+995",
      "+996",
      "+998"
    ];

    const africanPriorityCodes = [
      "+20",
      "+27",
      "+211",
      "+212",
      "+213",
      "+216",
      "+218",
      "+220",
      "+221",
      "+222",
      "+223",
      "+224",
      "+225",
      "+226",
      "+227",
      "+228",
      "+229",
      "+230",
      "+231",
      "+232",
      "+233",
      "+234",
      "+235",
      "+236",
      "+237",
      "+238",
      "+239",
      "+240",
      "+241",
      "+242",
      "+243",
      "+244",
      "+245",
      "+248",
      "+249",
      "+250",
      "+251",
      "+252",
      "+253",
      "+254",
      "+255",
      "+256",
      "+257",
      "+258",
      "+260",
      "+261",
      "+262",
      "+263",
      "+264",
      "+265",
      "+266",
      "+267",
      "+268",
      "+269",
      "+290",
      "+291",
      "+297"
    ];

    const fillSelect = (codes, searchValue = "") => {
      phoneCodeList.innerHTML = "";
      const normalizedCodes = Array.from(
        new Set(
          codes
            .map((code) => String(code).replace(/^\+/, "").trim())
            .filter((code) => /^\d+$/.test(code))
            .map((code) => `+${code}`)
        )
      );

      const query = String(searchValue || "").replace(/\D/g, "").trim();
      const rankedCodes = normalizedCodes
        .map((code) => {
          const digits = code.replace(/^\+/, "");
          const exactMatch = query && digits === query ? 0 : 1;
          const prefixMatch = query && digits.startsWith(query) && digits !== query ? 1 : 2;
          const containsMatch = query && !digits.startsWith(query) && digits.includes(query) ? 2 : 3;
          return {
            code,
            digits,
            group: africanPriorityCodes.includes(code) ? 0 : 1,
            score: query ? Math.min(exactMatch, prefixMatch, containsMatch) : 0
          };
        })
        .sort((a, b) => {
          if (query) {
            if (a.score !== b.score) {
              return a.score - b.score;
            }
          }

          if (a.group !== b.group) {
            return a.group - b.group;
          }

          return Number(a.digits) - Number(b.digits);
        });

      rankedCodes.forEach(({ code }) => {
        const option = document.createElement("option");
        option.value = code;
        phoneCodeList.appendChild(option);
      });
    };

    try {
      const response = await fetch("https://restcountries.com/v3.1/all?fields=idd");
      if (!response.ok) {
        throw new Error("Phone code dataset request failed");
      }

      const countries = await response.json();
      const codeSet = new Set();

      countries.forEach((country) => {
        const root = country && country.idd && country.idd.root ? country.idd.root : "";
        const suffixes = country && country.idd && Array.isArray(country.idd.suffixes) ? country.idd.suffixes : [];

        if (!root) {
          return;
        }

        const rootDigits = String(root).replace(/^\+/, "");
        if (/^[1-9]\d{0,2}$/.test(rootDigits)) {
          codeSet.add(`+${rootDigits}`);
        }

        suffixes.forEach((suffix) => {
          const fullDigits = `${rootDigits}${String(suffix || "").trim()}`;
          // Keep only valid country calling prefixes (1 to 3 digits total).
          if (/^[1-9]\d{0,2}$/.test(fullDigits)) {
            codeSet.add(`+${fullDigits}`);
          }
        });
      });

      const sortedCodes = Array.from(codeSet).sort(
        (a, b) => Number(String(a).replace(/^\+/, "")) - Number(String(b).replace(/^\+/, ""))
      );
      allPhoneCodes = sortedCodes.length ? sortedCodes : fallbackCodes;
      fillSelect(allPhoneCodes);
    } catch (error) {
      allPhoneCodes = fallbackCodes;
      fillSelect(allPhoneCodes);
    }
  }

  loadWorldwidePhoneCodes();

  if (phoneCodeSearch && phoneCodeList) {
    phoneCodeSearch.addEventListener("input", () => {
      fillSelect(allPhoneCodes, phoneCodeSearch.value);
    });
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = normalizeEmail(formData.get("email"));
    const phoneCode = String(phoneCodeInput ? phoneCodeInput.value : "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const fullPhone = phone ? (phoneCode ? `${phoneCode} ${phone}` : phone) : "";
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      contactMessage.textContent = "Please add your name, email, and message.";
      contactMessage.className = "result-panel fail";
      return;
    }

    if (CONTACT_RECEIVER_EMAIL === "your-email@example.com") {
      contactMessage.textContent = "Set your real email in script.js (CONTACT_RECEIVER_EMAIL) to receive messages.";
      contactMessage.className = "result-panel fail";
      return;
    }

    contactMessage.textContent = "Sending your message...";
    contactMessage.className = "result-panel";

    const payload = {
      name,
      email,
      phone: fullPhone,
      message,
      _subject: `New Contact Opportunity - ${name}`,
      _template: "table"
    };

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_RECEIVER_EMAIL)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Email gateway request failed");
      }

      contactMessage.textContent = "Message sent successfully. Check your inbox.";
      contactMessage.className = "result-panel success";
      contactForm.reset();
    } catch (error) {
      const subject = encodeURIComponent(`New Contact Opportunity - ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone: ${fullPhone || "N/A"}\n\nMessage:\n${message}`
      );
      window.location.href = `mailto:${CONTACT_RECEIVER_EMAIL}?subject=${subject}&body=${body}`;
      contactMessage.textContent = "Could not auto-send from browser. Your mail app was opened to send the message.";
      contactMessage.className = "result-panel success";
    }
  });
}

function initSocialLinks() {
  const emailLink = document.getElementById("emailLink");
  if (emailLink && CONTACT_RECEIVER_EMAIL !== "your-email@example.com") {
    const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_RECEIVER_EMAIL)}`;
    if (!emailLink.getAttribute("href")) {
      emailLink.href = gmailCompose;
    }
    emailLink.dataset.mailto = `mailto:${CONTACT_RECEIVER_EMAIL}`;
    emailLink.dataset.gmail = gmailCompose;
    emailLink.style.cursor = "pointer";
    emailLink.addEventListener("click", () => {
      if (!emailLink.getAttribute("href")) {
        emailLink.href = gmailCompose;
      }
    });
  }
}

function applySavedSelectValues() {
  const form = document.getElementById("assessmentForm");
  if (!form) {
    return;
  }

  ["Shooting", "Dribbling", "Passing", "Defense"].forEach((skill) => {
    const select = form.querySelector(`select[name="${skill}"]`);
    if (select) {
      select.value = String(appState.assessment[skill]);
      return;
    }

    // Tap-rating (radio) version of the form
    const radio = form.querySelector(`input[type="radio"][name="${skill}"][value="${appState.assessment[skill]}"]`);
    if (radio) {
      radio.checked = true;
    }
  });
}

function updateDashboardView() {
  const dashQuiz = document.getElementById("dashQuiz");
  const dashAssessment = document.getElementById("dashAssessment");
  const dashScenario = document.getElementById("dashScenario");

  if (dashQuiz) {
    if (appState.recommendedPosition === "Not completed") {
      dashQuiz.textContent = "Not completed yet.";
    } else {
      dashQuiz.textContent = `${appState.recommendedPosition} - ${appState.recommendedReason}`;
    }
  }

  if (dashAssessment) {
    if (appState.bestSkill === "Not evaluated") {
      dashAssessment.textContent = "Not completed yet.";
    } else {
      dashAssessment.textContent = `Best: ${appState.bestSkill}. Improve: ${appState.focusSkill}.`;
    }
  }

  if (dashScenario) {
    dashScenario.textContent = `${appState.scenarioScore} correct out of ${appState.scenarioAnswered} answered.`;
  }

  // Readiness ring on the progress page
  const dashRing = document.getElementById("dashRing");
  const dashRingValue = document.getElementById("dashRingValue");
  const dashRingText = document.getElementById("dashRingText");
  if (dashRing && dashRingValue) {
    const latest = latestCombine();
    const percent = latest ? latest.total : 0;
    window.requestAnimationFrame(() => dashRing.style.setProperty("--p", String(percent)));
    dashRingValue.textContent = latest ? String(percent) : "—";
    const small = dashRing.querySelector(".ring-value small");
    if (small) small.textContent = latest ? "of 100" : "Score";
    if (dashRingText) {
      if (!latest) {
        dashRingText.textContent = "Run the Impano Combine to get your score.";
      } else {
        const tested = COMBINE_TESTS.filter((t) => latest.scores[t.id] !== undefined);
        const worst = tested.reduce((a, b) => (latest.scores[b.id] < latest.scores[a.id] ? b : a), tested[0]);
        dashRingText.textContent = `Self-reported, ${tierFor(percent).toLowerCase()} for ${latest.ageGroup}. Biggest gain: ${worst.name.toLowerCase()}.`;
      }
    }
  }

  renderAssessmentBars(".dash-bar-fill", ".dash-bar-value");
}

function renderAssessmentBars(fillSelector, valueSelector) {
  const fills = document.querySelectorAll(fillSelector);
  const values = document.querySelectorAll(valueSelector);

  if (fills.length) {
    fills.forEach((fill) => {
      const skill = fill.dataset.skill;
      const rating = appState.assessment[skill] || 1;
      fill.style.width = `${(rating / 5) * 100}%`;
    });
  }

  if (values.length) {
    values.forEach((valueEl) => {
      const skill = valueEl.dataset.value;
      valueEl.textContent = String(appState.assessment[skill] || 1);
    });
  }
}

function initMobileNav() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!menuToggle || !navLinks) {
    return;
  }

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initAssessment() {
  const assessmentForm = document.getElementById("assessmentForm");
  const assessmentSummary = document.getElementById("assessmentSummary");
  if (!assessmentForm) {
    return;
  }

  function updateChartBars() {
    renderAssessmentBars(".bar-fill", ".bar-value");
  }

  function syncAssessmentFromForm() {
    const formData = new FormData(assessmentForm);
    appState.assessment = {
      Shooting: Number(formData.get("Shooting")),
      Dribbling: Number(formData.get("Dribbling")),
      Passing: Number(formData.get("Passing")),
      Defense: Number(formData.get("Defense"))
    };
  }

  function analyzeAssessment() {
    const entries = Object.entries(appState.assessment);
    const sortedHigh = [...entries].sort((a, b) => b[1] - a[1]);
    const sortedLow = [...entries].sort((a, b) => a[1] - b[1]);

    const [bestSkill, bestValue] = sortedHigh[0];
    const [focusSkill, focusValue] = sortedLow[0];

    appState.bestSkill = bestSkill;
    appState.focusSkill = focusSkill;

    const avg = entries.reduce((sum, item) => sum + item[1], 0) / entries.length;
    let levelMessage = "You are building your foundation.";

    if (avg >= 4) {
      levelMessage = "Great progress! You already show strong beginner fundamentals.";
    } else if (avg >= 3) {
      levelMessage = "Good start! Keep practicing consistently to level up.";
    }

    if (assessmentSummary) {
      assessmentSummary.innerHTML = `
        <h3>Your Summary</h3>
        <p><strong>Strongest area:</strong> ${bestSkill} (${bestValue}/5)</p>
        <p><strong>Main improvement area:</strong> ${focusSkill} (${focusValue}/5)</p>
        <p>${levelMessage}</p>
      `;
    }

    saveState();
    updateDashboardView();
    updateChartBars();
  }

  applySavedSelectValues();
  updateChartBars();

  if (appState.bestSkill !== "Not evaluated") {
    analyzeAssessment();
  }

  assessmentForm.addEventListener("change", () => {
    syncAssessmentFromForm();
    analyzeAssessment();
  });

  assessmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    syncAssessmentFromForm();
    analyzeAssessment();
  });
}

function initPositionQuiz() {
  const quizQuestion = document.getElementById("quizQuestion");
  const quizAnswers = document.getElementById("quizAnswers");
  const quizResultWrap = document.getElementById("quizResult");
  const quizQuestionArea = document.getElementById("quizQuestionArea");
  const quizResultTitle = document.getElementById("quizResultTitle");
  const quizResultReason = document.getElementById("quizResultReason");
  const quizReset = document.getElementById("quizReset");
  const quizStepEl = document.getElementById("quizStep");
  const quizProgressEl = document.getElementById("quizProgress");

  if (!quizQuestion || !quizAnswers || !quizResultWrap || !quizQuestionArea || !quizResultTitle || !quizResultReason || !quizReset) {
    return;
  }

  const quizQuestions = [
    {
      question: "1) What do you enjoy most in a game?",
      answers: [
        { text: "Organizing teammates and passing", type: "Point Guard" },
        { text: "Scoring with jump shots", type: "Shooting Guard" },
        { text: "Doing a bit of everything", type: "Small Forward" },
        { text: "Playing strong near the basket", type: "Power Forward" },
        { text: "Protecting the rim and rebounding", type: "Center" }
      ]
    },
    {
      question: "2) Which skill feels most natural to you?",
      answers: [
        { text: "Ball control and quick decisions", type: "Point Guard" },
        { text: "Shot timing and scoring", type: "Shooting Guard" },
        { text: "Balanced offense and defense", type: "Small Forward" },
        { text: "Physical play and screens", type: "Power Forward" },
        { text: "Shot blocking and rebounds", type: "Center" }
      ]
    },
    {
      question: "3) How do you usually help your team most?",
      answers: [
        { text: "By creating chances for others", type: "Point Guard" },
        { text: "By finishing scoring chances", type: "Shooting Guard" },
        { text: "By adapting to what the team needs", type: "Small Forward" },
        { text: "By battling inside for extra possessions", type: "Power Forward" },
        { text: "By defending the paint", type: "Center" }
      ]
    },
    {
      question: "4) What describes your preferred court area?",
      answers: [
        { text: "Top of the key controlling pace", type: "Point Guard" },
        { text: "Wings/perimeter for shots", type: "Shooting Guard" },
        { text: "All over the court", type: "Small Forward" },
        { text: "Mid-post and short corner", type: "Power Forward" },
        { text: "Near the rim", type: "Center" }
      ]
    },
    {
      question: "5) Which role sounds most exciting?",
      answers: [
        { text: "Team leader with smart passes", type: "Point Guard" },
        { text: "Reliable scorer", type: "Shooting Guard" },
        { text: "Versatile two-way player", type: "Small Forward" },
        { text: "Strong interior helper", type: "Power Forward" },
        { text: "Defensive anchor", type: "Center" }
      ]
    }
  ];

  const positionExplanations = {
    "Point Guard": "You read the game well and like creating opportunities for teammates.",
    "Shooting Guard": "You enjoy scoring and can be a reliable offensive option.",
    "Small Forward": "You are flexible and can contribute in many situations.",
    "Power Forward": "You play with strength and help the team around the basket.",
    "Center": "You fit a protective role, focusing on rebounds and defense near the rim."
  };

  let quizIndex = 0;
  let quizScores = {
    "Point Guard": 0,
    "Shooting Guard": 0,
    "Small Forward": 0,
    "Power Forward": 0,
    "Center": 0
  };

  function showQuizResult() {
    const ranking = Object.entries(quizScores).sort((a, b) => b[1] - a[1]);
    const bestMatch = ranking[0][0];
    const reason = positionExplanations[bestMatch];

    appState.recommendedPosition = bestMatch;
    appState.recommendedReason = reason;
    saveState();

    quizResultTitle.textContent = bestMatch;
    quizResultReason.textContent = reason;
    if (quizStepEl) {
      quizStepEl.textContent = "Quiz complete";
    }
    if (quizProgressEl) {
      quizProgressEl.style.width = "100%";
    }

    quizQuestionArea.classList.add("hidden");
    quizResultWrap.classList.remove("hidden");
    updateDashboardView();
  }

  function renderQuizQuestion() {
    const current = quizQuestions[quizIndex];
    // The step label shows the number when present, so strip the "1) " prefix.
    quizQuestion.textContent = quizStepEl ? current.question.replace(/^\d+\)\s*/, "") : current.question;
    quizAnswers.innerHTML = "";
    if (quizStepEl) {
      quizStepEl.textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
    }
    if (quizProgressEl) {
      quizProgressEl.style.width = `${(quizIndex / quizQuestions.length) * 100}%`;
    }

    current.answers.forEach((answer) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-btn";
      button.textContent = answer.text;
      button.addEventListener("click", () => {
        quizScores[answer.type] += 1;
        quizIndex += 1;
        if (quizIndex < quizQuestions.length) {
          renderQuizQuestion();
        } else {
          showQuizResult();
        }
      });
      quizAnswers.appendChild(button);
    });
  }

  quizReset.addEventListener("click", () => {
    quizIndex = 0;
    quizScores = {
      "Point Guard": 0,
      "Shooting Guard": 0,
      "Small Forward": 0,
      "Power Forward": 0,
      "Center": 0
    };
    quizResultWrap.classList.add("hidden");
    quizQuestionArea.classList.remove("hidden");
    renderQuizQuestion();
  });

  renderQuizQuestion();
}

function initScenarios() {
  const scenarioScoreEl = document.getElementById("scenarioScore");
  const scenarioTotal = document.getElementById("scenarioTotal");
  const scenarioQuestion = document.getElementById("scenarioQuestion");
  const scenarioChoices = document.getElementById("scenarioChoices");
  const scenarioFeedback = document.getElementById("scenarioFeedback");
  const nextScenario = document.getElementById("nextScenario");
  const scenarioChartTitle = document.getElementById("scenarioChartTitle");
  const scenarioChartHint = document.getElementById("scenarioChartHint");
  const actionLine = document.getElementById("actionLine");
  const courtBall = document.getElementById("courtBall");
  const courtTeammate = document.getElementById("courtTeammate");
  const courtDefender = document.getElementById("courtDefender");
  const courtTarget = document.getElementById("courtTarget");
  const zonePaint = document.getElementById("zonePaint");
  const zoneWingLeft = document.getElementById("zoneWingLeft");
  const zoneWingRight = document.getElementById("zoneWingRight");
  const zoneTop = document.getElementById("zoneTop");
  const zoneBackcourt = document.getElementById("zoneBackcourt");

  if (!scenarioScoreEl || !scenarioTotal || !scenarioQuestion || !scenarioChoices || !scenarioFeedback || !nextScenario) {
    return;
  }

  const zoneLookup = {
    paint: zonePaint,
    wingLeft: zoneWingLeft,
    wingRight: zoneWingRight,
    top: zoneTop,
    backcourt: zoneBackcourt
  };

  const scenarioData = [
    {
      prompt: "You have the ball and your teammate is open near the basket. What should you do?",
      choices: [
        "Take a difficult shot immediately",
        "Pass to your open teammate",
        "Stop and hold the ball"
      ],
      correctIndex: 1,
      feedback: "Passing to an open teammate is usually the smartest and highest-percentage decision.",
      chart: {
        title: "Paint Pass Opportunity",
        hint: "This setup shows you with the ball while a teammate is open near the basket.",
        focusZone: "paint",
        ball: { x: 480, y: 298 },
        teammate: { x: 423, y: 138 },
        defender: { x: 574, y: 218 },
        target: { x: 423, y: 138 }
      }
    },
    {
      prompt: "You are defending and your opponent starts driving to the hoop. Best action?",
      choices: [
        "Reach with your hands and gamble",
        "Move your feet and stay in front",
        "Turn your back and run to the paint"
      ],
      correctIndex: 1,
      feedback: "Strong defense starts with footwork and body position, not risky reaching.",
      chart: {
        title: "Cut Off The Drive",
        hint: "This setup shows a defender facing a ball-handler driving toward the hoop.",
        focusZone: "wingRight",
        ball: { x: 649, y: 292 },
        teammate: { x: 536, y: 223 },
        defender: { x: 536, y: 223 },
        target: { x: 602, y: 234 }
      }
    },
    {
      prompt: "Your team misses a shot. What helps most right away?",
      choices: [
        "Watch where the ball goes",
        "Run to offense immediately",
        "Box out and fight for the rebound"
      ],
      correctIndex: 2,
      feedback: "Boxing out gives your team a better chance to secure the rebound.",
      chart: {
        title: "Rebound Positioning",
        hint: "This setup shows players positioned after a missed shot near the paint.",
        focusZone: "paint",
        ball: { x: 470, y: 181 },
        teammate: { x: 414, y: 250 },
        defender: { x: 489, y: 207 },
        target: { x: 461, y: 223 }
      }
    },
    {
      prompt: "You are pressured in the backcourt by two defenders. Best choice?",
      choices: [
        "Dribble between both defenders",
        "Use a safe outlet pass to a teammate",
        "Jump and throw the ball blindly"
      ],
      correctIndex: 1,
      feedback: "Against pressure, a calm outlet pass is safer than risky dribbles or panic passes.",
      chart: {
        title: "Backcourt Pressure Escape",
        hint: "This setup shows backcourt pressure with two defenders closing space.",
        focusZone: "backcourt",
        ball: { x: 423, y: 415 },
        teammate: { x: 301, y: 351 },
        defender: { x: 479, y: 383 },
        target: { x: 301, y: 351 }
      }
    },
    {
      prompt: "You are open on the wing, but a teammate has an easy layup. What should you do?",
      choices: [
        "Take your own contested three",
        "Swing the ball to the teammate for the layup",
        "Hold the ball until defense resets"
      ],
      correctIndex: 1,
      feedback: "Choose the highest-quality shot for the team, even if it is not your shot.",
      chart: {
        title: "Extra Pass For Better Shot",
        hint: "This setup shows you open on the wing while a teammate is near the rim.",
        focusZone: "wingLeft",
        ball: { x: 263, y: 271 },
        teammate: { x: 442, y: 133 },
        defender: { x: 338, y: 234 },
        target: { x: 442, y: 133 }
      }
    },
    {
      prompt: "Your teammate drives baseline and you are one pass away. Best support move?",
      choices: [
        "Stay still and watch",
        "Drift into passing lane for a kick-out",
        "Run into the same lane as your teammate"
      ],
      correctIndex: 1,
      feedback: "Drifting to open space gives the driver a clear passing option.",
      chart: {
        title: "Drive And Kick Support",
        hint: "This setup shows a baseline drive while you are one pass away for support.",
        focusZone: "top",
        ball: { x: 621, y: 255 },
        teammate: { x: 395, y: 255 },
        defender: { x: 564, y: 213 },
        target: { x: 461, y: 218 }
      }
    },
    {
      prompt: "Your defender helps off you toward the paint. Best reaction?",
      choices: [
        "Stand in same place",
        "Cut or relocate into open shooting space",
        "Run directly at the crowded paint"
      ],
      correctIndex: 1,
      feedback: "Relocating into open space punishes help defense and improves spacing.",
      chart: {
        title: "Punish Help Defense",
        hint: "This setup shows your defender helping toward the paint and leaving space.",
        focusZone: "wingRight",
        ball: { x: 583, y: 266 },
        teammate: { x: 451, y: 223 },
        defender: { x: 470, y: 176 },
        target: { x: 687, y: 234 }
      }
    },
    {
      prompt: "You are defending off-ball and your player cuts to the basket. What now?",
      choices: [
        "Ball-watch and lose your player",
        "Stay between your player and the basket",
        "Jog behind and hope for a miss"
      ],
      correctIndex: 1,
      feedback: "Good off-ball defense means staying connected and protecting the direct path to the rim.",
      chart: {
        title: "Off-Ball Deny Position",
        hint: "This setup shows off-ball defense against a player cutting toward the basket.",
        focusZone: "paint",
        ball: { x: 480, y: 266 },
        teammate: { x: 395, y: 186 },
        defender: { x: 480, y: 223 },
        target: { x: 442, y: 207 }
      }
    },
    {
      prompt: "Your team gets a defensive rebound. What is the best first decision?",
      choices: [
        "Dribble into traffic in the paint",
        "Find an outlet and start transition safely",
        "Throw a long pass without looking"
      ],
      correctIndex: 1,
      feedback: "Secure outlet passing starts fast breaks without unnecessary turnovers.",
      chart: {
        title: "Rebound To Outlet",
        hint: "This setup shows a defensive rebound moment with outlet options starting transition.",
        focusZone: "paint",
        ball: { x: 470, y: 186 },
        teammate: { x: 320, y: 303 },
        defender: { x: 546, y: 218 },
        target: { x: 320, y: 303 }
      }
    },
    {
      prompt: "Shot clock is low at the top of the key. What should you prioritize?",
      choices: [
        "Take a balanced, on-time shot",
        "Wait for the buzzer and force a panic shot",
        "Pick up your dribble and freeze"
      ],
      correctIndex: 0,
      feedback: "With little time left, create and take the best available balanced shot quickly.",
      chart: {
        title: "Late Clock Shot",
        hint: "This setup shows a late-shot-clock situation near the top of the key.",
        focusZone: "top",
        ball: { x: 470, y: 303 },
        teammate: { x: 338, y: 261 },
        defender: { x: 480, y: 261 },
        target: { x: 470, y: 245 }
      }
    },
    {
      prompt: "A teammate is posting up with inside position. What helps the most?",
      choices: [
        "Throw a high-risk pass through traffic",
        "Feed the post safely with angle and timing",
        "Ignore the mismatch and dribble away"
      ],
      correctIndex: 1,
      feedback: "Good angle and timing on post entries reduce turnovers and reward good positioning.",
      chart: {
        title: "Post Entry Pass",
        hint: "This setup shows a teammate posting up inside with defenders around the lane.",
        focusZone: "wingLeft",
        ball: { x: 273, y: 266 },
        teammate: { x: 395, y: 154 },
        defender: { x: 367, y: 197 },
        target: { x: 395, y: 154 }
      }
    },
    {
      prompt: "You are the weak-side defender while the ball is on the opposite wing. Best action?",
      choices: [
        "Stand in the corner and do nothing",
        "Sink toward help position while seeing both ball and player",
        "Run to trap the ball without communication"
      ],
      correctIndex: 1,
      feedback: "Smart help defense means staying between your player and the basket while ready to recover.",
      chart: {
        title: "Weak-Side Help Spot",
        hint: "This setup shows weak-side defense while the ball is on the opposite wing.",
        focusZone: "wingRight",
        ball: { x: 244, y: 261 },
        teammate: { x: 668, y: 266 },
        defender: { x: 668, y: 266 },
        target: { x: 574, y: 218 }
      }
    }
  ];

  // Ensure every scenario always has a chart title/hint, even after future edits.
  scenarioData.forEach((scenario, index) => {
    if (!scenario.chart) {
      scenario.chart = {};
    }
    if (!scenario.chart.title) {
      scenario.chart.title = `Scenario ${index + 1} Court View`;
    }
    if (!scenario.chart.hint) {
      scenario.chart.hint = "This chart visualizes the on-court setup described in the question.";
    }
  });

  let scenarioIndex = 0;
  let scenarioLocked = false;

  scenarioTotal.textContent = String(scenarioData.length);
  scenarioScoreEl.textContent = String(appState.scenarioScore);

  function setMarkerPosition(el, point) {
    if (!el) {
      return;
    }

    if (!point) {
      el.setAttribute("opacity", "0");
      return;
    }

    el.setAttribute("cx", String(point.x));
    el.setAttribute("cy", String(point.y));
    el.setAttribute("opacity", "1");
  }

  function renderScenarioChart(current) {
    if (!current.chart || !actionLine || !courtBall || !courtTarget) {
      return;
    }

    const chart = current.chart;
    const ballPoint = chart.ball || { x: 470, y: 303 };
    const targetPoint = chart.target || ballPoint;
    const allZones = [zonePaint, zoneWingLeft, zoneWingRight, zoneTop, zoneBackcourt];
    allZones.forEach((zone) => {
      if (zone) {
        zone.classList.remove("active");
      }
    });

    if (chart.focusZone && zoneLookup[chart.focusZone]) {
      zoneLookup[chart.focusZone].classList.add("active");
    }

    if (scenarioChartTitle) {
      scenarioChartTitle.textContent = chart.title || "Scenario Court View";
    }

    if (scenarioChartHint) {
      scenarioChartHint.textContent = chart.hint || "Review the marker movement to understand the best action.";
    }

    setMarkerPosition(courtBall, ballPoint);
    setMarkerPosition(courtTarget, targetPoint);
    setMarkerPosition(courtTeammate, chart.teammate);
    setMarkerPosition(courtDefender, chart.defender);

    actionLine.setAttribute("x1", String(ballPoint.x));
    actionLine.setAttribute("y1", String(ballPoint.y));
    actionLine.setAttribute("x2", String(targetPoint.x));
    actionLine.setAttribute("y2", String(targetPoint.y));
  }

  function renderScenario() {
    const current = scenarioData[scenarioIndex];
    scenarioQuestion.textContent = current.prompt;
    scenarioChoices.innerHTML = "";
    scenarioFeedback.textContent = "Choose an answer to see feedback.";
    scenarioFeedback.className = "feedback";
    nextScenario.disabled = true;
    scenarioLocked = false;
    renderScenarioChart(current);

    const scenarioStepEl = document.getElementById("scenarioStep");
    if (scenarioStepEl) {
      scenarioStepEl.textContent = `Scenario ${scenarioIndex + 1} of ${scenarioData.length}`;
    }

    current.choices.forEach((choice, idx) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-btn";
      button.textContent = choice;
      button.addEventListener("click", () => {
        if (scenarioLocked) {
          return;
        }

        scenarioLocked = true;
        appState.scenarioAnswered += 1;

        // Show which answer was right, which was picked, and dim the rest.
        scenarioChoices.querySelectorAll(".answer-btn").forEach((choiceBtn, choiceIdx) => {
          choiceBtn.setAttribute("aria-disabled", "true");
          if (choiceIdx === current.correctIndex) {
            choiceBtn.classList.add("is-correct");
          } else if (choiceBtn === button) {
            choiceBtn.classList.add("is-wrong");
          } else {
            choiceBtn.classList.add("is-dim");
          }
        });

        if (idx === current.correctIndex) {
          appState.scenarioScore += 1;
          scenarioFeedback.textContent = `Correct! ${current.feedback}`;
          scenarioFeedback.classList.add("success");
        } else {
          scenarioFeedback.textContent = `Not quite. ${current.feedback}`;
          scenarioFeedback.classList.add("fail");
        }

        scenarioScoreEl.textContent = String(appState.scenarioScore);
        saveState();
        updateDashboardView();
        nextScenario.disabled = false;
      });
      scenarioChoices.appendChild(button);
    });
  }

  nextScenario.addEventListener("click", () => {
    scenarioIndex += 1;
    if (scenarioIndex >= scenarioData.length) {
      scenarioIndex = 0;
    }
    renderScenario();
  });

  function resetScenarioProgress() {
    appState.scenarioScore = 0;
    appState.scenarioAnswered = 0;
    scenarioScoreEl.textContent = String(appState.scenarioScore);
    saveState();
    updateDashboardView();
  }

  function resetScenarioToStart() {
    scenarioIndex = 0;
    scenarioLocked = false;
    renderScenario();
  }

  window.addEventListener("pageshow", () => {
    resetScenarioProgress();
    resetScenarioToStart();
  });

  resetScenarioProgress();
  resetScenarioToStart();
}

function initRevealAnimations() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length || typeof IntersectionObserver === "undefined") {
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ------------------------------------------------------------------
   App shell: sidebar / top bar / bottom tabs, Today screen, tabs,
   activity streak and installable PWA.
------------------------------------------------------------------- */

const VISITS_KEY = "basketballBasicsHubVisits";

const DAILY_TIPS = [
  "Practice 20-30 minutes regularly instead of very long random sessions.",
  "Warm up before playing to avoid injuries and move better on court.",
  "Focus on one skill at a time so you can measure your progress.",
  "Watch games and notice movement when players do not have the ball.",
  "Do not fear mistakes. Every missed shot is a learning opportunity."
];

function toLocalIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";
}

function progressFlags() {
  return {
    passport: Boolean(appState.passport && appState.passport.name),
    combine: Array.isArray(appState.combine) && appState.combine.length > 0,
    quiz: appState.recommendedPosition !== "Not completed",
    assess: appState.bestSkill !== "Not evaluated",
    scenarios: appState.scenarioAnswered > 0
  };
}

/* Record today's visit and return the set of visited dates. */
function trackVisit() {
  let visits = [];
  try {
    visits = JSON.parse(localStorage.getItem(VISITS_KEY) || "[]");
    if (!Array.isArray(visits)) {
      visits = [];
    }
  } catch (error) {
    visits = [];
  }

  const today = toLocalIsoDate(new Date());
  if (!visits.includes(today)) {
    visits.push(today);
  }
  visits = visits.slice(-90);

  try {
    localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
  } catch (error) {
    // Storage unavailable: streak simply resets.
  }
  return new Set(visits);
}

function initShell() {
  const session = loadSession();
  const hubHref = session ? "member-dashboard.html" : "account.html";

  document.querySelectorAll("[data-hub-link]").forEach((link) => {
    link.setAttribute("href", hubHref);
  });

  const guestIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  document.querySelectorAll("[data-user-initials]").forEach((el) => {
    if (session) {
      el.textContent = getInitials(session.name);
    } else {
      el.innerHTML = guestIcon;
    }
  });
  document.querySelectorAll("[data-user-name]").forEach((el) => {
    el.textContent = session ? session.name : "Guest player";
  });
  document.querySelectorAll("[data-user-sub]").forEach((el) => {
    el.textContent = session ? "Member · View dashboard" : "Sign in to book coaches";
  });
  if (session) {
    document.querySelectorAll("[data-guest-only]").forEach((el) => el.classList.add("hidden"));
  }

  // Top bar gets a hairline once content scrolls under it.
  const topbar = document.querySelector(".topbar");
  if (topbar) {
    const update = () => topbar.classList.toggle("scrolled", window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  // Streak + week strip
  const visits = trackVisit();
  let streak = 0;
  const cursor = new Date();
  while (visits.has(toLocalIsoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  document.querySelectorAll("[data-streak]").forEach((el) => {
    el.textContent = String(streak);
  });

  const weekStrip = document.getElementById("weekStrip");
  if (weekStrip) {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const letters = ["M", "T", "W", "T", "F", "S", "S"];
    weekStrip.innerHTML = letters
      .map((letter, index) => {
        const day = new Date(monday);
        day.setDate(monday.getDate() + index);
        const iso = toLocalIsoDate(day);
        const classes = ["week-day"];
        if (visits.has(iso)) {
          classes.push("on");
        }
        if (iso === toLocalIsoDate(now)) {
          classes.push("today");
        }
        return `<span class="${classes.join(" ")}"><i></i>${letter}</span>`;
      })
      .join("");

    const weekLabel = document.getElementById("weekLabel");
    if (weekLabel) {
      const activeDays = weekStrip.querySelectorAll(".on").length;
      weekLabel.textContent = `${activeDays} / 7 days`;
    }
  }
}

function initToday() {
  const greeting = document.getElementById("greeting");
  if (!greeting) {
    return;
  }

  const session = loadSession();
  const sourceName = appState.passport && appState.passport.name ? appState.passport.name : session ? session.name : "";
  const firstName = sourceName ? String(sourceName).trim().split(/\s+/)[0] : "champ";
  greeting.innerHTML = `Muraho, ${escapeHtml(firstName)}`;

  // Next up: the first thing the player has not done yet.
  const flags = progressFlags();
  const hubHref = session ? "member-dashboard.html" : "account.html";
  const combine = latestCombine();
  let next = {
    title: "Create your Player Passport",
    text: "Your basketball ID: who you are, where you play and what you can do. Coaches and scouts all see the same card.",
    cta: "Create passport",
    href: "passport.html#edit"
  };
  if (flags.passport && !flags.combine) {
    next = {
      title: "Run the Impano Combine",
      text: "Six standard tests with a ball, a court and your phone's stopwatch. Get a score against players your age.",
      cta: "Start the combine",
      href: "training.html#combine"
    };
  } else if (flags.passport && flags.combine && !flags.quiz) {
    next = {
      title: "Find your best position",
      text: "Five quick questions to match your playing style to a spot on the court.",
      cta: "Take the quiz",
      href: "training.html#quiz"
    };
  } else if (flags.passport && flags.combine && flags.quiz) {
    next = appState.passport.listed
      ? {
          title: `Impano Score ${combine.total}. Keep climbing.`,
          text: "You're on the Talent Map. Share your passport with a coach, then re-run the combine in a few weeks to prove your progress.",
          cta: "Share passport",
          href: "passport.html"
        }
      : {
          title: "Get seen by scouts",
          text: "Your passport is ready. Switch on Talent Map listing so coaches and federations can find you.",
          cta: "Open passport",
          href: "passport.html#edit"
        };
  }

  const nextTitle = document.getElementById("nextUpTitle");
  const nextText = document.getElementById("nextUpText");
  const nextCta = document.getElementById("nextUpCta");
  if (nextTitle) {
    nextTitle.textContent = next.title;
  }
  if (nextText) {
    nextText.textContent = next.text;
  }
  if (nextCta) {
    nextCta.href = next.href;
    nextCta.firstChild.textContent = `${next.cta} `;
  }

  const statScenarios = document.getElementById("statScenarios");
  if (statScenarios) {
    statScenarios.textContent = String(appState.scenarioScore);
  }
  const statPosition = document.getElementById("statPosition");
  if (statPosition && flags.quiz) {
    const abbreviations = {
      "Point Guard": "PG",
      "Shooting Guard": "SG",
      "Small Forward": "SF",
      "Power Forward": "PF",
      "Center": "C"
    };
    statPosition.textContent = abbreviations[appState.recommendedPosition] || "—";
  }

  const startOfYear = new Date(new Date().getFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.now() - startOfYear.getTime()) / 86400000);
  const tipIndex = dayOfYear % DAILY_TIPS.length;
  const tipEl = document.getElementById("tipOfDay");
  const tipIndexEl = document.getElementById("tipIndex");
  if (tipEl) {
    tipEl.textContent = DAILY_TIPS[tipIndex];
  }
  if (tipIndexEl) {
    tipIndexEl.textContent = `Tip ${tipIndex + 1} of ${DAILY_TIPS.length}`;
  }
}

/* Marks the 3-step path (Today hero + Stats checklist). */
function renderPathProgress() {
  const flags = progressFlags();
  let done = 0;
  document.querySelectorAll("#pathList [data-step], #pathChecklist [data-step]").forEach((item) => {
    const isDone = Boolean(flags[item.dataset.step]);
    item.classList.toggle("done", isDone);
  });
  ["passport", "combine", "quiz"].forEach((step) => {
    if (flags[step]) {
      done += 1;
    }
  });
  const pathCount = document.getElementById("pathCount");
  if (pathCount) {
    pathCount.textContent = `${done} / 3`;
  }
}

function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const buttons = Array.from(group.querySelectorAll("[data-tab]"));
    const panels = Array.from(document.querySelectorAll("[data-panel]"));
    if (!buttons.length) {
      return;
    }

    const show = (name, updateHash) => {
      if (!buttons.some((button) => button.dataset.tab === name)) {
        return false;
      }
      buttons.forEach((button) => button.setAttribute("aria-selected", String(button.dataset.tab === name)));
      panels.forEach((panel) => panel.classList.toggle("hidden", panel.dataset.panel !== name));
      if (updateHash) {
        window.history.replaceState(null, "", `#${name}`);
      }
      return true;
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.tab, true));
    });

    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith("pos-")) {
        show("positions", false);
        return;
      }
      if (!show(hash, false)) {
        show(buttons[0].dataset.tab, false);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
  });
}

function initPositionBrowser() {
  const buttons = Array.from(document.querySelectorAll(".pos-list [data-pos]"));
  const details = Array.from(document.querySelectorAll("[data-pos-detail]"));
  if (!buttons.length) {
    return;
  }

  const select = (n) => {
    buttons.forEach((button) => button.setAttribute("aria-selected", String(button.dataset.pos === n)));
    details.forEach((detail) => detail.classList.toggle("hidden", detail.dataset.posDetail !== n));
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      select(button.dataset.pos);
      window.history.replaceState(null, "", `#pos-${button.dataset.pos}`);
    });
  });

  const fromHash = () => {
    const match = window.location.hash.match(/^#pos-([1-5])/);
    if (match) {
      select(match[1]);
      return true;
    }
    return false;
  };

  if (!fromHash()) {
    // Open the player's quiz match first if they have one.
    const names = ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"];
    const matchIndex = names.indexOf(appState.recommendedPosition);
    select(String(matchIndex >= 0 ? matchIndex + 1 : 1));
  }
  window.addEventListener("hashchange", fromHash);
}

function initRails() {
  document.querySelectorAll("[data-rail-prev], [data-rail-next]").forEach((button) => {
    const id = button.dataset.railPrev || button.dataset.railNext;
    const rail = document.getElementById(id);
    if (!rail) {
      return;
    }
    const direction = button.dataset.railPrev ? -1 : 1;
    button.addEventListener("click", () => {
      rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: "smooth" });
    });
  });
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function initInstallPrompt() {
  const installBtn = document.getElementById("installBtn");
  const installHint = document.getElementById("installHint");
  const installSection = document.getElementById("install");
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  if (isStandalone && installSection) {
    installSection.classList.add("hidden");
    return;
  }

  if (/iphone|ipad|ipod/i.test(window.navigator.userAgent) && installHint) {
    installHint.innerHTML = "On iPhone or iPad: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.";
  }

  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (installBtn) {
      installBtn.classList.remove("hidden");
    }
    if (installHint) {
      installHint.textContent = "One tap and it's on your home screen. Opens full-screen and works offline.";
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) {
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.classList.add("hidden");
    });
  }

  window.addEventListener("appinstalled", () => {
    showToast("Installed! Find Impano on your home screen.");
    if (installSection) {
      installSection.classList.add("hidden");
    }
  });
}

function initConnectivityToasts() {
  window.addEventListener("offline", () => showToast("You're offline. Saved pages still work."));
  window.addEventListener("online", () => showToast("Back online."));
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(window.location.protocol)) {
    return;
  }
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // Offline support is optional; the site works without it.
    });
  });
}

function initFooterYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = year;
  });
}

/* =========================================================
   Impano talent platform: passport, combine, talent map
   ========================================================= */

const RWANDA_DISTRICTS = {
  "Kigali City": ["Gasabo", "Kicukiro", "Nyarugenge"],
  "Northern": ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"],
  "Southern": ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
  "Eastern": ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"],
  "Western": ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"]
};
const PROVINCE_CODES = { "Kigali City": "KGL", "Northern": "NTH", "Southern": "STH", "Eastern": "EST", "Western": "WST" };
const POSITION_ABBR = { "Point Guard": "PG", "Shooting Guard": "SG", "Small Forward": "SF", "Power Forward": "PF", "Center": "C" };
const AGE_GROUPS = ["U14", "U16", "U18", "U20", "Senior"];
// Younger players are scored against easier targets.
const AGE_FACTOR = { U14: 0.78, U16: 0.88, U18: 0.95, U20: 1, Senior: 1 };

const COMBINE_TESTS = [
  { id: "freeThrows", name: "Free throws", short: "FT", unit: "made of 10", how: "10 shots from the free-throw line.", higher: true, poor: 2, elite: 9, max: 10 },
  { id: "spotShooting", name: "Spot shooting", short: "Spot", unit: "made of 10", how: "2 shots from each of 5 spots around the key, just inside the 3-point line.", higher: true, poor: 1, elite: 8, max: 10 },
  { id: "layups", name: "30-second layups", short: "Layup", unit: "made", how: "Alternate right and left layups for 30 seconds. Count the makes.", higher: true, poor: 3, elite: 12, max: 30 },
  { id: "sprint", name: "Full-court sprint", short: "Sprint", unit: "sec", how: "Baseline to baseline from a standing start.", higher: false, poor: 6.5, elite: 4.3, max: 20, timed: true },
  { id: "agility", name: "Lane agility", short: "Agility", unit: "sec", how: "Defensive slides around the key: across, up the lane, across, back down.", higher: false, poor: 15, elite: 10.5, max: 40, timed: true },
  { id: "dribble", name: "Weak-hand dribble", short: "Handle", unit: "sec", how: "Full court and back using only your weaker hand.", higher: false, poor: 16, elite: 9, max: 60, timed: true }
];

function ageFromBirthYear(year) {
  const y = Number(year);
  return y ? new Date().getFullYear() - y : null;
}

function ageGroupFor(year) {
  const age = ageFromBirthYear(year);
  if (age === null) return "Senior";
  if (age <= 13) return "U14";
  if (age <= 15) return "U16";
  if (age <= 17) return "U18";
  if (age <= 19) return "U20";
  return "Senior";
}

function scoreCombineTest(test, value, ageGroup) {
  const v = Number(value);
  if (value === "" || value === null || value === undefined || Number.isNaN(v)) return null;
  const f = AGE_FACTOR[ageGroup] || 1;
  let ratio;
  if (test.higher) {
    const poor = test.poor * f;
    const elite = test.elite * f;
    ratio = (v - poor) / (elite - poor);
  } else {
    const poor = test.poor / f;
    const elite = test.elite / f;
    ratio = (poor - v) / (poor - elite);
  }
  return Math.round(Math.max(0, Math.min(1, ratio)) * 100);
}

function scoreCombine(values, ageGroup) {
  const scores = {};
  const list = [];
  COMBINE_TESTS.forEach((test) => {
    const s = scoreCombineTest(test, values[test.id], ageGroup);
    if (s !== null) {
      scores[test.id] = s;
      list.push(s);
    }
  });
  const total = list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null;
  return { scores, total, count: list.length };
}

function tierFor(score) {
  if (score === null || score === undefined) return "Not tested";
  if (score >= 85) return "Elite prospect";
  if (score >= 70) return "Advanced";
  if (score >= 55) return "Competitive";
  if (score >= 40) return "Developing";
  return "Foundation";
}

function latestCombine() {
  const list = Array.isArray(appState.combine) ? appState.combine : [];
  return list.length ? list[list.length - 1] : null;
}

function passportId(p) {
  if (!p || !p.name) return "IMP-XXX-0000";
  const code = PROVINCE_CODES[p.province] || "RWA";
  const num = (hashString(`${p.name.trim().toLowerCase()}|${p.birthYear}`) % 9000) + 1000;
  return `IMP-${code}-${num}`;
}

function radarSvg(scores) {
  const cx = 100;
  const cy = 100;
  const r = 70;
  const n = COMBINE_TESTS.length;
  const point = (i, value) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const rr = (r * value) / 100;
    return [cx + rr * Math.cos(angle), cy + rr * Math.sin(angle)];
  };
  const ring = (v) => COMBINE_TESTS.map((_, i) => point(i, v).map((x) => x.toFixed(1)).join(",")).join(" ");
  const shape = COMBINE_TESTS.map((t, i) => point(i, scores && scores[t.id] !== undefined ? scores[t.id] : 0).map((x) => x.toFixed(1)).join(",")).join(" ");
  const labels = COMBINE_TESTS.map((t, i) => {
    const [x, y] = point(i, 128);
    return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${t.short}</text>`;
  }).join("");
  const spokes = COMBINE_TESTS.map((_, i) => {
    const [x, y] = point(i, 100);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  }).join("");
  return `<svg class="radar" viewBox="0 0 200 200" role="img" aria-label="Combine profile">
    <g class="radar-grid"><polygon points="${ring(100)}"/><polygon points="${ring(66)}"/><polygon points="${ring(33)}"/>${spokes}</g>
    ${scores ? `<polygon class="radar-shape" points="${shape}"/>` : ""}
    <g class="radar-labels">${labels}</g>
  </svg>`;
}

/* ---------- Trust: self-reported vs coach-verified ---------- */
const VERIFIED_KEY = "impanoVerified";
const VERIFIERS = ["Coach Eric Kamali", "Coach Amina Niyonkuru", "Coach Brian Uwizeyimana", "Coach Peter Mugenzi", "Coach Sarah Nyirahabimana", "Coach Claude Habimana", "Coach Daniel Carter", "Coach Gloria Uwimana"];
const VENUES = ["Cercle Sportif de Kigali", "Ujaama Basketball Court", "The Community League", "Maison des Jeunes Kimisagara", "Rafiki Club"];
// Results beyond these are physically implausible for young players and get flagged.
const PLAUSIBLE = { layups: { max: 20 }, sprint: { min: 3.9 }, agility: { min: 9 }, dribble: { min: 6.5 } };

function loadVerified() {
  try {
    return JSON.parse(localStorage.getItem(VERIFIED_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

function saveVerified(map) {
  localStorage.setItem(VERIFIED_KEY, JSON.stringify(map));
}

/* Flags on a self-reported entry: impossible numbers, exceptional claims, sudden jumps. */
function combineFlags(values, total, previous) {
  const flags = [];
  COMBINE_TESTS.forEach((test) => {
    const rule = PLAUSIBLE[test.id];
    const v = values[test.id];
    if (!rule || v === undefined) return;
    if ((rule.min !== undefined && v < rule.min) || (rule.max !== undefined && v > rule.max)) {
      flags.push(`${test.name}: ${v} ${test.unit} is beyond what young players record`);
    }
  });
  if (total >= 90) flags.push(`An Impano Score of ${total} is exceptional and needs a coach to confirm it`);
  if (previous && previous.total !== null && total - previous.total >= 25) {
    flags.push(`Score jumped ${total - previous.total} points since the last test`);
  }
  return flags;
}

/* Compare what a player claimed with what a coach measured. */
function trustStatus(self, verified) {
  if (self && self.flags && self.flags.length && !verified) return { key: "flagged", label: "Needs re-test" };
  if (!verified) return { key: "unverified", label: "Not verified" };
  if (!self || self.total === null || self.total === undefined) return { key: "accurate", label: "Verified" };
  const gap = self.total - verified.total;
  if (gap >= 15) return { key: "overstated", label: `Overstated +${gap}`, gap };
  if (gap >= 8) return { key: "high", label: `Slightly high +${gap}`, gap };
  return { key: "accurate", label: "Honest record", gap };
}

/* The passport card, used on the Passport page, shared links and the Talent Map.
   options.verified: a coach-verified combine entry (or null). */
function passportCardHtml(p, combine, options = {}) {
  const player = p || {};
  const verified = options.verified || null;
  const name = player.name && player.name.trim() ? player.name.trim() : "Your name";
  const ageGroup = ageGroupFor(player.birthYear);
  const age = ageFromBirthYear(player.birthYear);
  const shown = verified || combine;
  const total = shown ? shown.total : null;
  const where = [player.district, player.province].filter(Boolean).join(", ") || "District, province";
  const position = player.position || "Position not set";
  const dateOf = (entry) => (entry && entry.date ? new Date(entry.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Not yet");
  const facts = [
    ["Age", age !== null ? `${age} · ${ageGroup}` : "—"],
    ["Height", player.height ? `${player.height} cm` : "—"],
    ["Hand", player.hand || "—"],
    [verified ? "Verified" : "Combine", dateOf(shown)]
  ];
  const status = trustStatus(combine, verified);
  let scoreLabel = "Impano Score";
  if (!verified && combine) scoreLabel = "Self-reported score";
  if (verified) scoreLabel = "Verified Impano Score";
  const claim = verified && combine && combine.total !== null && combine.total !== undefined
    ? `<span class="pc-claim">Claimed ${combine.total} · ${escapeHtml(status.label)}</span>`
    : "";
  const foot = verified
    ? `<span class="pc-verified"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>${escapeHtml(verified.coach || "Coach")} · ${escapeHtml(verified.venue || "")}</span>`
    : combine && combine.flags && combine.flags.length
      ? '<span class="pc-flagged">Needs re-test</span>'
      : "<span>Self-reported, not yet verified</span>";
  return `<article class="passport-card${verified ? " is-verified" : ""}">
    <div class="pc-band" aria-hidden="true"></div>
    <div class="pc-top">
      <span class="pc-brand"><img src="assets/favicon.svg" alt="" width="22" height="22">IMPANO <em>Player Passport</em></span>
      <span class="pc-flag">RWA</span>
    </div>
    <div class="pc-main">
      <div class="pc-photo">${coachPortraitSvg(name, true, player.gender)}</div>
      <div class="pc-who">
        <h3>${escapeHtml(name)}</h3>
        <p class="pc-pos">${escapeHtml(position)}</p>
        <p class="pc-meta">${escapeHtml(where)}</p>
        <p class="pc-meta">${escapeHtml(player.club || "Club or school")}</p>
      </div>
    </div>
    <div class="pc-stats">
      <div class="pc-score">
        <strong>${total !== null ? total : "—"}</strong>
        <small>${scoreLabel}</small>
        <span class="pc-tier${!verified && combine && combine.flags && combine.flags.length ? " unconfirmed" : ""}">${escapeHtml(!verified && combine && combine.flags && combine.flags.length ? "Unconfirmed" : tierFor(total))}</span>
        ${claim}
      </div>
      ${radarSvg(shown ? shown.scores : null)}
    </div>
    <dl class="pc-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join("")}</dl>
    <div class="pc-foot"><code>${passportId(player)}</code>${foot}</div>
  </article>`;
}

/* ---------- Sharing: the passport travels inside the link ---------- */
function encodePassport(p, combine) {
  const data = { p, c: combine ? { d: combine.date, a: combine.ageGroup, v: combine.values } : null };
  const json = JSON.stringify(data);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodePassport(code) {
  try {
    const base = code.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(base)));
    const data = JSON.parse(json);
    let combine = null;
    if (data.c) {
      const result = scoreCombine(data.c.v || {}, data.c.a);
      combine = { date: data.c.d, ageGroup: data.c.a, values: data.c.v, scores: result.scores, total: result.total };
    }
    return { p: data.p || {}, combine };
  } catch (error) {
    return null;
  }
}

function passportShareUrl() {
  const base = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, "")}passport.html`;
  return `${base}#view=${encodePassport(appState.passport, latestCombine())}`;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } finally {
    area.remove();
  }
  return Promise.resolve();
}

/* ---------- Combine results list (Passport page) ---------- */
function renderCombineResults() {
  const box = document.getElementById("combineResults");
  if (!box) return;
  const sub = document.getElementById("combineSub");
  const history = Array.isArray(appState.combine) ? appState.combine : [];
  const latest = latestCombine();
  if (!latest) {
    box.innerHTML = `<div class="empty-state"><p>No combine yet. It takes about 15 minutes on any court, with a ball and a phone.</p><a class="btn btn-orange" href="training.html#combine">Run the combine</a></div>`;
    return;
  }
  const first = history[0];
  if (sub) {
    sub.textContent = `Latest test on ${new Date(latest.date).toLocaleDateString(undefined, { day: "numeric", month: "long" })}, scored against ${latest.ageGroup} players.`;
  }
  const rows = COMBINE_TESTS.map((test) => {
    const value = latest.values[test.id];
    const score = latest.scores[test.id];
    if (score === undefined) {
      return `<div class="cr-row muted"><span class="cr-name">${test.name}</span><span class="cr-val">Not tested</span><div class="bar-track"><div class="bar-fill" style="width:0"></div></div><strong class="cr-score">—</strong></div>`;
    }
    let delta = "";
    if (history.length > 1 && first.scores[test.id] !== undefined) {
      const d = score - first.scores[test.id];
      if (d !== 0) delta = `<em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d}</em>`;
    }
    return `<div class="cr-row"><span class="cr-name">${test.name}</span><span class="cr-val">${value} ${test.unit}</span><div class="bar-track"><div class="bar-fill" style="width:${score}%"></div></div><strong class="cr-score">${score}${delta}</strong></div>`;
  }).join("");
  const chips = history.slice(-6).map((entry) => `<span class="history-chip"><b>${entry.total}</b>${new Date(entry.date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>`).join("");
  const verified = appState.passport ? loadVerified()[passportId(appState.passport)] : null;
  const status = trustStatus(latest, verified);
  const note = verified
    ? `<div class="trust-box trust-${status.key}"><strong>Verified ${verified.total} by ${escapeHtml(verified.coach)}</strong><p>You claimed ${latest.total}. ${status.gap > 0 ? `That is ${status.gap} points above what was measured, and scouts can see the gap.` : "Your record matches what was measured."}</p></div>`
    : latest.flags && latest.flags.length
      ? `<div class="trust-box trust-flagged"><strong>Needs re-test</strong><ul class="flag-list">${latest.flags.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`
      : '<div class="trust-box trust-unverified"><strong>Self-reported</strong><p>These numbers are your own. Scouts rank coach-verified players first and see the gap between your claim and your tryout, so honest numbers are your best strategy.</p></div>';
  box.innerHTML = `${note}${rows}<div class="history"><span class="label">History</span>${chips}</div>`;
}

/* ---------- Passport page ---------- */
function initPassport() {
  const cardHost = document.getElementById("passportCard");
  if (!cardHost) return;

  // Viewing someone's shared passport
  const hash = window.location.hash;
  if (hash.startsWith("#view=")) {
    const shared = decodePassport(hash.slice(6));
    const main = document.querySelector("main.page");
    const title = document.querySelector(".topbar-title");
    if (title) {
      title.innerHTML = "<h1>Shared passport</h1><p>Opened from a link. Nothing here is saved.</p>";
    }
    if (!shared) {
      main.innerHTML = `<section class="widget shared-view"><h2>This link is broken</h2><p class="muted">Ask the player to share their passport again.</p><a class="btn btn-orange" href="passport.html">Create your own passport</a></section>`;
      return;
    }
    main.innerHTML = `<div class="shared-view">
      ${passportCardHtml(shared.p, shared.combine)}
      <section class="widget">
        <span class="label">What is this?</span>
        <h2>An Impano Player Passport</h2>
        <p class="muted">Impano gives every young player in Rwanda a basketball ID and a fair, standard test, so coaches and scouts can find talent anywhere.</p>
        <div class="trust-box trust-unverified"><strong>Scouts: treat these numbers as a claim</strong><p>A shared link only carries what the player entered. Official scores come from a registered coach at a combine day. Look up this Impano ID on the Talent Map to see the verified result and the gap with this claim.</p></div>
        <div class="btn-row"><a class="btn btn-orange" href="passport.html">Create your own</a><a class="btn btn-ghost" href="about.html">Why Impano</a></div>
      </section>
    </div>`;
    return;
  }

  const form = document.getElementById("passportForm");
  const provinceSelect = document.getElementById("provinceSelect");
  const districtSelect = document.getElementById("districtSelect");
  const guardianRow = document.getElementById("guardianRow");
  const message = document.getElementById("passportMessage");
  const whatsApp = document.getElementById("shareWhatsApp");
  const copyBtn = document.getElementById("copyPassportLink");

  const fillDistricts = (province, selected) => {
    const list = RWANDA_DISTRICTS[province] || [];
    districtSelect.innerHTML = list.length
      ? `<option value="" disabled ${selected ? "" : "selected"}>Choose</option>${list.map((d) => `<option ${d === selected ? "selected" : ""}>${d}</option>`).join("")}`
      : '<option value="" disabled selected>Choose a province first</option>';
  };

  const readForm = () => {
    const data = Object.fromEntries(new FormData(form).entries());
    data.listed = form.elements.listed.checked;
    data.guardian = form.elements.guardian.checked;
    return data;
  };

  const updateGuardian = () => {
    const age = ageFromBirthYear(form.elements.birthYear.value);
    guardianRow.classList.toggle("hidden", !(age !== null && age < 18));
  };

  const myVerified = () => (appState.passport ? loadVerified()[passportId(appState.passport)] || null : null);
  const render = (data) => {
    cardHost.innerHTML = passportCardHtml(data, latestCombine(), { verified: myVerified() });
  };

  const updateShare = () => {
    const has = Boolean(appState.passport && appState.passport.name);
    whatsApp.classList.toggle("is-disabled", !has);
    copyBtn.disabled = !has;
    if (has) {
      const p = appState.passport;
      const c = latestCombine();
      const text = `My Impano Player Passport: ${p.name}, ${p.position || "player"}, ${ageGroupFor(p.birthYear)}, ${p.district}. Impano ID ${passportId(p)}.${c ? ` Self-reported score ${c.total}.` : ""} ${passportShareUrl()}`;
      whatsApp.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    } else {
      whatsApp.removeAttribute("href");
    }
  };

  // Load saved passport into the form
  const saved = appState.passport || {};
  if (!saved.position && appState.recommendedPosition !== "Not completed") {
    saved.position = appState.recommendedPosition;
  }
  ["name", "gender", "birthYear", "height", "club", "position", "hand"].forEach((key) => {
    if (saved[key] !== undefined && form.elements[key]) form.elements[key].value = saved[key];
  });
  if (saved.province) {
    provinceSelect.value = saved.province;
    fillDistricts(saved.province, saved.district);
  }
  form.elements.listed.checked = Boolean(saved.listed);
  form.elements.guardian.checked = Boolean(saved.guardian);
  updateGuardian();
  render(appState.passport ? appState.passport : readForm());
  updateShare();

  provinceSelect.addEventListener("change", () => fillDistricts(provinceSelect.value, ""));
  form.addEventListener("input", () => {
    updateGuardian();
    render(readForm());
  });
  form.addEventListener("change", () => render(readForm()));

  whatsApp.addEventListener("click", (event) => {
    if (!appState.passport) {
      event.preventDefault();
      showToast("Save your passport first.");
    }
  });
  copyBtn.addEventListener("click", () => {
    copyText(passportShareUrl()).then(() => showToast("Passport link copied."));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = readForm();
    const age = ageFromBirthYear(data.birthYear);
    let error = "";
    if (!data.name || data.name.trim().split(/\s+/).length < 2) error = "Enter your first and last name.";
    else if (!data.gender) error = "Choose your gender.";
    else if (!age || age < 6 || age > 45) error = "Enter a valid year of birth.";
    else if (!data.province || !data.district) error = "Choose your province and district.";
    else if (data.listed && age < 18 && !data.guardian) error = "Players under 18 need a parent or guardian's consent to be listed.";
    if (error) {
      message.textContent = error;
      message.className = "dashboard-note fail";
      return;
    }
    data.name = data.name.trim().replace(/\s+/g, " ");
    data.updatedAt = Date.now();
    appState.passport = data;
    saveState();
    message.textContent = `Saved. Your Impano ID is ${passportId(data)}.`;
    message.className = "dashboard-note success";
    render(data);
    updateShare();
    renderPathProgress();
    showToast("Passport saved.");
  });

  renderCombineResults();
}

/* ---------- Combine (Train page) ---------- */
function initCombine() {
  const form = document.getElementById("combineForm");
  if (!form) return;
  const fields = document.getElementById("combineFields");
  const output = document.getElementById("combineOutput");
  const ageNote = document.getElementById("combineAgeNote");
  const timerIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6M12 2v3"/></svg>';

  const passportGroup = appState.passport && appState.passport.birthYear ? ageGroupFor(appState.passport.birthYear) : "";
  const last = latestCombine();
  fields.innerHTML = `
    <label class="combine-age">Age group
      <select name="ageGroup">${AGE_GROUPS.map((g) => `<option ${g === (passportGroup || (last && last.ageGroup) || "U18") ? "selected" : ""}>${g}</option>`).join("")}</select>
    </label>
    ${COMBINE_TESTS.map((test, index) => `
      <div class="combine-field">
        <span class="cf-num">${index + 1}</span>
        <div class="cf-text"><strong>${test.name}</strong><small>${test.how}</small></div>
        <div class="cf-input">
          <input type="number" name="${test.id}" id="cf-${test.id}" inputmode="decimal" min="0" max="${test.max}" step="${test.timed ? "0.01" : "1"}" placeholder="${test.timed ? "0.00" : "0"}" aria-label="${test.name} (${test.unit})">
          <span>${test.unit}</span>
          ${test.timed ? `<button type="button" class="icon-btn sw-pick" data-target="${test.id}" aria-label="Time ${test.name} with the stopwatch">${timerIcon}</button>` : ""}
        </div>
      </div>`).join("")}`;
  if (ageNote) {
    ageNote.textContent = passportGroup ? `Age group from your passport: ${passportGroup}` : "Tip: create a passport to set your age group automatically.";
  }

  // Stopwatch
  const display = document.getElementById("swDisplay");
  const startBtn = document.getElementById("swStart");
  const resetBtn = document.getElementById("swReset");
  const targetLabel = document.getElementById("swTarget");
  let target = null;
  let running = false;
  let startedAt = 0;
  let elapsed = 0;
  let frame = 0;
  const paint = () => {
    const ms = running ? elapsed + (performance.now() - startedAt) : elapsed;
    display.textContent = (ms / 1000).toFixed(2);
    if (running) frame = requestAnimationFrame(paint);
  };
  const setTarget = (id) => {
    target = id;
    const test = COMBINE_TESTS.find((t) => t.id === id);
    targetLabel.textContent = test ? `Timing: ${test.name}` : "Timing: nothing yet";
    fields.querySelectorAll(".sw-pick").forEach((btn) => btn.classList.toggle("active", btn.dataset.target === id));
  };
  fields.addEventListener("click", (event) => {
    const pick = event.target.closest(".sw-pick");
    if (!pick) return;
    setTarget(pick.dataset.target);
    elapsed = 0;
    paint();
    document.querySelector(".stopwatch").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  startBtn.addEventListener("click", () => {
    if (!running) {
      running = true;
      startedAt = performance.now();
      startBtn.textContent = "Stop";
      paint();
    } else {
      running = false;
      elapsed += performance.now() - startedAt;
      cancelAnimationFrame(frame);
      paint();
      startBtn.textContent = "Start";
      if (target) {
        const input = document.getElementById(`cf-${target}`);
        input.value = (elapsed / 1000).toFixed(2);
        showToast(`${COMBINE_TESTS.find((t) => t.id === target).name}: ${input.value} sec saved.`);
      }
    }
  });
  resetBtn.addEventListener("click", () => {
    running = false;
    cancelAnimationFrame(frame);
    elapsed = 0;
    startBtn.textContent = "Start";
    paint();
  });

  const showResult = (entry) => {
    const tested = COMBINE_TESTS.filter((t) => entry.scores[t.id] !== undefined);
    const best = tested.reduce((a, b) => (entry.scores[b.id] > entry.scores[a.id] ? b : a), tested[0]);
    const worst = tested.reduce((a, b) => (entry.scores[b.id] < entry.scores[a.id] ? b : a), tested[0]);
    output.innerHTML = `
      <span class="label">Self-reported result · ${entry.ageGroup}</span>
      <div class="result-score"><strong>${entry.total}</strong><div><b>${tierFor(entry.total)}</b><small>Impano Score out of 100</small></div></div>
      ${radarSvg(entry.scores)}
      <p><b>Strongest:</b> ${best.name}. <b>Work on:</b> ${worst.name}.</p>
      ${entry.flags && entry.flags.length
        ? `<div class="trust-box trust-flagged"><strong>Needs re-test</strong><ul class="flag-list">${entry.flags.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`
        : '<p class="muted self-note">Self-reported. Scouts rank coach-verified scores first, so get this confirmed at a combine day.</p>'}
      <div class="btn-row"><a class="btn btn-orange" href="passport.html">See your passport</a><a class="btn btn-ghost" href="basics.html#skills">Drills</a></div>`;
  };
  if (last) showResult(last);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const ageGroup = form.elements.ageGroup.value;
    const values = {};
    COMBINE_TESTS.forEach((test) => {
      const raw = form.elements[test.id].value.trim();
      if (raw === "") return;
      const v = Number(raw);
      if (!Number.isNaN(v) && v >= 0 && v <= test.max) values[test.id] = v;
    });
    const result = scoreCombine(values, ageGroup);
    if (result.count < 3) {
      output.innerHTML = `<span class="label">Your result</span><p class="feedback fail">Enter at least 3 tests to get a fair score.</p>`;
      return;
    }
    const entry = { date: new Date().toISOString(), ageGroup, values, scores: result.scores, total: result.total };
    entry.flags = combineFlags(values, result.total, latestCombine());
    if (!Array.isArray(appState.combine)) appState.combine = [];
    appState.combine.push(entry);
    saveState();
    showResult(entry);
    renderPathProgress();
    output.scrollIntoView({ behavior: "smooth", block: "nearest" });
    showToast(`Impano Score: ${entry.total}`);
  });
}

/* ---------- Talent Map (federation view) ---------- */
const SHORTLIST_KEY = "impanoShortlist";

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function demoPlayers() {
  const rand = seededRandom(2026);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const girls = ["Aline", "Diane", "Grace", "Divine", "Ange", "Esther", "Sandrine", "Josiane", "Clarisse", "Belyse", "Keza", "Ineza", "Isimbi", "Teta", "Kellia", "Joella", "Umutoni", "Gisele", "Nadia", "Liliane"];
  const boys = ["Eric", "Olivier", "Patrick", "Kevin", "Yves", "Fabrice", "Emmanuel", "Christian", "Moise", "Cedric", "Gad", "Shema", "Ganza", "Hirwa", "Gisa", "Ntwari", "Jean Paul", "Arsene", "Didier", "Thierry"];
  const surnames = ["Uwimana", "Mugisha", "Niyonzima", "Habimana", "Ndayisaba", "Nshimiyimana", "Iradukunda", "Mukamana", "Uwase", "Hakizimana", "Byiringiro", "Tuyishime", "Niyomugabo", "Ingabire", "Kayitesi", "Manzi", "Rwigema", "Mutesi", "Nkurunziza", "Bizimana"];
  const kigaliClubs = ["Cercle Sportif de Kigali", "Ujaama Basketball Academy", "The Community League", "Maison des Jeunes Kimisagara", "Rafiki Club"];
  const provinceWeights = [["Kigali City", 0.42], ["Northern", 0.14], ["Southern", 0.16], ["Eastern", 0.13], ["Western", 0.15]];
  const positions = ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"];
  const year = new Date().getFullYear();
  const players = [];
  const used = new Set();

  const valuesAt = (level, ageGroup, skip) => {
    const f = AGE_FACTOR[ageGroup];
    const values = {};
    COMBINE_TESTS.forEach((test, index) => {
      if (skip[index]) return;
      const l = Math.max(-0.1, Math.min(1.25, level[index]));
      if (test.higher) {
        values[test.id] = Math.max(0, Math.min(test.max, Math.round((test.poor + (test.elite - test.poor) * l) * f)));
      } else {
        values[test.id] = Number(((test.poor - (test.poor - test.elite) * l) / f).toFixed(2));
      }
    });
    return values;
  };
  const entry = (values, ageGroup, date, extra = {}) => {
    const result = scoreCombine(values, ageGroup);
    return { date, ageGroup, values, scores: result.scores, total: result.total, ...extra };
  };

  for (let i = 0; i < 72; i += 1) {
    let roll = rand();
    let province = "Kigali City";
    for (const [name, w] of provinceWeights) {
      if (roll < w) { province = name; break; }
      roll -= w;
    }
    const gender = rand() < 0.36 ? "F" : "M";
    let name;
    do {
      name = `${pick(gender === "F" ? girls : boys)} ${pick(surnames)}`;
    } while (used.has(name));
    used.add(name);
    const district = pick(RWANDA_DISTRICTS[province]);
    const age = 12 + Math.floor(rand() * 11);
    const birthYear = year - age;
    const ageGroup = ageGroupFor(birthYear);
    const position = pick(positions);
    const bigs = position === "Center" || position === "Power Forward" ? 9 : 0;
    const height = Math.round((gender === "F" ? 160 : 170) + bigs + Math.min(age - 12, 6) * 2 + rand() * 14);
    const club = province === "Kigali City" ? pick(kigaliClubs) : pick([`${district} Secondary School`, `${district} Community Court`, `${district} Youth Club`]);
    const talent = (rand() + rand() + rand()) / 3;
    const trueLevel = COMBINE_TESTS.map(() => talent + (rand() - 0.5) * 0.45);
    const skip = COMBINE_TESTS.map(() => rand() < 0.05);
    // Most players report honestly; about one in four inflates their numbers.
    const inflation = rand() < 0.26 ? 0.18 + rand() * 0.3 : (rand() - 0.5) * 0.08;
    const claimed = trueLevel.map((l) => l + inflation + (rand() - 0.5) * 0.06);
    const selfDate = new Date(year, 8, 1 + (i % 28)).toISOString();
    const selfValues = valuesAt(claimed, ageGroup, skip);
    const self = entry(selfValues, ageGroup, selfDate);
    self.flags = combineFlags(self.values, self.total, null);
    const isVerified = rand() < 0.58;
    const p = { name, gender, birthYear, height, province, district, club, position, hand: rand() < 0.86 ? "Right" : rand() < 0.5 ? "Left" : "Both" };
    const venue = province === "Kigali City" ? pick(VENUES) : `${district} combine day`;
    players.push({
      id: passportId(p),
      ...p,
      ageGroup,
      age,
      self,
      verifiedResult: isVerified ? entry(valuesAt(trueLevel, ageGroup, skip), ageGroup, new Date(year, 9, 4 + (i % 24)).toISOString(), { coach: pick(VERIFIERS), venue }) : null
    });
  }

  const me = appState.passport;
  if (me && me.listed && me.name) {
    players.unshift({
      id: passportId(me),
      ...me,
      ageGroup: ageGroupFor(me.birthYear),
      age: ageFromBirthYear(me.birthYear),
      self: latestCombine(),
      verifiedResult: null,
      isYou: true
    });
  }

  // Results recorded by scouts and coaches at tryouts on this device
  const overrides = loadVerified();
  players.forEach((player) => {
    if (overrides[player.id]) player.verifiedResult = overrides[player.id];
  });
  return players;
}

function initTalentMap() {
  const table = document.getElementById("prospectTable");
  if (!table) return;
  let players = demoPlayers();
  const tbody = table.querySelector("tbody");
  const loadShortlist = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]"));
    } catch (error) {
      return new Set();
    }
  };
  const shortlist = loadShortlist();
  const saveShortlist = () => localStorage.setItem(SHORTLIST_KEY, JSON.stringify([...shortlist]));
  const verifiedOf = (p) => (p.verifiedResult ? p.verifiedResult.total : null);
  const selfOf = (p) => (p.self && p.self.total !== null && p.self.total !== undefined ? p.self.total : null);
  // Verified players always rank above unverified claims.
  const rankKey = (p) => (verifiedOf(p) !== null ? 1000 + verifiedOf(p) : selfOf(p) !== null ? selfOf(p) : -1);
  const f = {
    search: document.getElementById("fSearch"),
    province: document.getElementById("fProvince"),
    gender: document.getElementById("fGender"),
    age: document.getElementById("fAge"),
    position: document.getElementById("fPosition"),
    trust: document.getElementById("fTrust"),
    shortlist: document.getElementById("fShortlist")
  };

  const map = document.getElementById("provinceMap");
  const pipeline = document.getElementById("pipeline");
  const areas = { "Northern": "n", "Western": "w", "Kigali City": "k", "Eastern": "e", "Southern": "s" };

  function renderSummary() {
    const girls = players.filter((p) => p.gender === "F").length;
    const verified = players.filter((p) => verifiedOf(p) !== null);
    const overstated = players.filter((p) => trustStatus(p.self, p.verifiedResult).key === "overstated").length;
    const avg = Math.round(verified.reduce((sum, p) => sum + verifiedOf(p), 0) / (verified.length || 1));
    const top = [...verified].sort((a, b) => verifiedOf(b) - verifiedOf(a))[0];
    document.getElementById("kpiPlayers").textContent = players.length;
    document.getElementById("kpiPlayersSub").textContent = `${verified.length} verified by a coach (${Math.round((verified.length / players.length) * 100)}%)`;
    document.getElementById("kpiGirls").textContent = `${Math.round((girls / players.length) * 100)}%`;
    document.getElementById("kpiGirlsSub").textContent = `${girls} girls · ${players.length - girls} boys`;
    document.getElementById("kpiDistricts").textContent = new Set(players.map((p) => p.district)).size;
    document.getElementById("kpiScore").textContent = avg;
    document.getElementById("kpiScoreSub").textContent = `${overstated} overstated claims caught${top ? ` · Top: ${top.name.split(" ")[0]}, ${verifiedOf(top)}` : ""}`;

    const counts = {};
    Object.keys(RWANDA_DISTRICTS).forEach((prov) => {
      const list = players.filter((p) => p.province === prov);
      const v = list.filter((p) => verifiedOf(p) !== null);
      counts[prov] = {
        total: list.length,
        girls: list.filter((p) => p.gender === "F").length,
        verified: v.length,
        districts: new Set(list.map((p) => p.district)).size
      };
    });
    const maxCount = Math.max(...Object.values(counts).map((c) => c.total), 1);
    map.innerHTML = Object.keys(RWANDA_DISTRICTS).map((prov) => {
      const c = counts[prov];
      const strength = 0.12 + 0.88 * (c.total / maxCount);
      return `<button type="button" class="prov-tile${strength > 0.55 ? " hot" : ""}" data-province="${prov}" style="grid-area:${areas[prov]};--s:${strength.toFixed(2)}" aria-pressed="false">
        <span class="prov-name">${prov}</span>
        <strong>${c.total}</strong>
        <small>${c.girls} girls · ${c.verified} verified</small>
        <small>${c.districts}/${RWANDA_DISTRICTS[prov].length} districts</small>
      </button>`;
    }).join("") + '<p class="map-note">Stylised layout, not to scale</p>';

    const maxGroup = Math.max(...AGE_GROUPS.map((g) => players.filter((p) => p.ageGroup === g).length), 1);
    pipeline.innerHTML = AGE_GROUPS.map((g) => {
      const list = players.filter((p) => p.ageGroup === g);
      const gGirls = list.filter((p) => p.gender === "F").length;
      const gBoys = list.length - gGirls;
      return `<div class="pipe-row">
        <span class="pipe-label">${g}</span>
        <div class="pipe-bar" style="width:${(list.length / maxGroup) * 100}%">
          <i class="boys" style="flex:${gBoys}" title="${gBoys} boys"></i><i class="girls" style="flex:${gGirls}" title="${gGirls} girls"></i>
        </div>
        <span class="pipe-num">${list.length}<small>${gGirls} girls</small></span>
      </div>`;
    }).join("") + `<div class="pipe-legend"><span><i class="boys"></i>Boys</span><span><i class="girls"></i>Girls</span></div>`;
  }

  map.addEventListener("click", (event) => {
    const tile = event.target.closest(".prov-tile");
    if (!tile) return;
    f.province.value = f.province.value === tile.dataset.province ? "" : tile.dataset.province;
    render();
  });

  const filtered = () => {
    const q = f.search.value.trim().toLowerCase();
    return players
      .filter((p) => !f.province.value || p.province === f.province.value)
      .filter((p) => !f.gender.value || p.gender === f.gender.value)
      .filter((p) => !f.age.value || p.ageGroup === f.age.value)
      .filter((p) => !f.position.value || p.position === f.position.value)
      .filter((p) => {
        const key = trustStatus(p.self, p.verifiedResult).key;
        if (f.trust.value === "verified") return verifiedOf(p) !== null;
        if (f.trust.value === "unverified") return verifiedOf(p) === null;
        if (f.trust.value === "issues") return key === "overstated" || key === "flagged";
        return true;
      })
      .filter((p) => !f.shortlist.checked || shortlist.has(p.id))
      .filter((p) => !q || `${p.name} ${p.club} ${p.district} ${p.id}`.toLowerCase().includes(q))
      .sort((a, b) => rankKey(b) - rankKey(a));
  };

  const starIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  const shieldIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';

  function render() {
    const list = filtered();
    document.getElementById("prospectCount").textContent = `${list.length} of ${players.length} players · ${shortlist.size} shortlisted · verified players rank first`;
    map.querySelectorAll(".prov-tile").forEach((tile) => {
      const on = tile.dataset.province === f.province.value;
      tile.classList.toggle("active", on);
      tile.setAttribute("aria-pressed", String(on));
    });
    if (!list.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No players match these filters.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map((p) => {
      const v = verifiedOf(p);
      const s = selfOf(p);
      const status = trustStatus(p.self, p.verifiedResult);
      const starred = shortlist.has(p.id);
      return `<tr data-id="${p.id}" tabindex="0" class="${v === null ? "is-unverified" : ""}">
        <td class="star-cell"><button type="button" class="star${starred ? " on" : ""}" data-star="${p.id}" aria-pressed="${starred}" aria-label="${starred ? "Remove from" : "Add to"} shortlist">${starIcon}</button></td>
        <td class="player-cell"><span class="avatar">${coachPortraitSvg(p.name, true, p.gender)}</span><div><strong>${escapeHtml(p.name)}${p.isYou ? ' <span class="you-pill">You</span>' : ""}</strong><small>${p.id}</small></div></td>
        <td data-label="Age">${p.ageGroup}<small>${p.age} yrs · ${p.gender === "F" ? "Girl" : "Boy"}</small></td>
        <td data-label="Position">${POSITION_ABBR[p.position] || "—"}<small>${p.height ? `${p.height} cm` : ""}</small></td>
        <td data-label="Province">${escapeHtml(p.district)}<small>${escapeHtml(p.province)}</small></td>
        <td data-label="Club" class="club-cell">${escapeHtml(p.club || "—")}</td>
        <td data-label="Claimed" class="self-cell">${s !== null ? s : "—"}<small class="trust trust-${status.key}">${escapeHtml(status.label)}</small></td>
        <td class="num score-cell">${v !== null
          ? `<span class="score-badge${v >= 70 ? " high" : " mid"}">${v}</span><small class="verified-tag">${shieldIcon}Verified</small>`
          : `<span class="score-badge none">—</span><small>Awaiting test</small>`}</td>
      </tr>`;
    }).join("");
  }

  // Player dialog with tryout verification
  const dialog = document.getElementById("playerDialog");
  const dialogCard = document.getElementById("dialogCard");
  const dialogShortlist = document.getElementById("dialogShortlist");
  const verifyBox = document.getElementById("dialogVerify");
  let openId = null;
  const syncDialogButton = () => {
    dialogShortlist.textContent = shortlist.has(openId) ? "Remove from shortlist" : "Add to shortlist";
  };
  const toggleStar = (id) => {
    if (shortlist.has(id)) shortlist.delete(id);
    else shortlist.add(id);
    saveShortlist();
    render();
  };

  const trustSummary = (p) => {
    const status = trustStatus(p.self, p.verifiedResult);
    const s = selfOf(p);
    const v = verifiedOf(p);
    const flags = p.self && p.self.flags && p.self.flags.length ? `<ul class="flag-list">${p.self.flags.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "";
    if (v === null) {
      return `<div class="trust-box trust-${status.key}"><strong>${s !== null ? `Claims ${s}, not yet verified.` : "No results yet."}</strong><p>Self-reported numbers never rank above verified ones. Measure this player at a tryout to confirm.</p>${flags}</div>`;
    }
    const gapText = s !== null ? (status.gap > 0 ? `Claimed ${s}, measured ${v}: ${status.gap} points lower than claimed.` : `Claimed ${s}, measured ${v}. The record is honest.`) : `Measured ${v}.`;
    return `<div class="trust-box trust-${status.key}"><strong>${escapeHtml(status.label)}</strong><p>${gapText} Verified by ${escapeHtml(p.verifiedResult.coach)} at ${escapeHtml(p.verifiedResult.venue)}.</p></div>`;
  };

  const verifyForm = (p) => `
    <form class="verify-form" id="verifyForm" novalidate>
      <h3>Record tryout results</h3>
      <p class="muted">Enter what you measured on the court. This becomes the player's official score and the gap with their claim is shown to every scout.</p>
      <div class="verify-grid">
        ${COMBINE_TESTS.map((t) => `<label>${t.name}<span class="vf-in"><input type="number" name="${t.id}" inputmode="decimal" min="0" max="${t.max}" step="${t.timed ? "0.01" : "1"}" placeholder="${p.self && p.self.values[t.id] !== undefined ? `claimed ${p.self.values[t.id]}` : t.unit}"><small>${t.unit}</small></span></label>`).join("")}
        <label>Verified by<select name="coach">${VERIFIERS.map((c) => `<option>${c}</option>`).join("")}</select></label>
        <label>Venue<select name="venue">${VENUES.map((c) => `<option>${c}</option>`).join("")}</select></label>
      </div>
      <p class="verify-msg" aria-live="polite"></p>
      <div class="btn-row"><button type="submit" class="btn btn-orange">Save verified results</button><button type="button" class="btn btn-ghost" data-cancel-verify>Cancel</button></div>
    </form>`;

  const showPlayer = (p) => {
    dialogCard.innerHTML = passportCardHtml(p, p.self, { verified: p.verifiedResult }) + trustSummary(p);
    verifyBox.innerHTML = `<button type="button" class="btn btn-orange verify-open">${shieldIcon} ${p.verifiedResult ? "Re-test at tryout" : "Verify at tryout"}</button>`;
    syncDialogButton();
  };

  const openPlayer = (id) => {
    const p = players.find((x) => x.id === id);
    if (!p) return;
    openId = id;
    showPlayer(p);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  };

  verifyBox.addEventListener("click", (event) => {
    const p = players.find((x) => x.id === openId);
    if (!p) return;
    if (event.target.closest(".verify-open")) {
      verifyBox.innerHTML = verifyForm(p);
      verifyBox.querySelector("input").focus();
    } else if (event.target.closest("[data-cancel-verify]")) {
      showPlayer(p);
    }
  });

  verifyBox.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const p = players.find((x) => x.id === openId);
    const values = {};
    COMBINE_TESTS.forEach((t) => {
      const raw = form.elements[t.id].value.trim();
      if (raw === "") return;
      const v = Number(raw);
      if (!Number.isNaN(v) && v >= 0 && v <= t.max) values[t.id] = v;
    });
    const ageGroup = p.ageGroup;
    const result = scoreCombine(values, ageGroup);
    if (result.count < 3) {
      form.querySelector(".verify-msg").textContent = "Measure at least 3 tests to verify.";
      return;
    }
    const entry = { date: new Date().toISOString(), ageGroup, values, scores: result.scores, total: result.total, coach: form.elements.coach.value, venue: form.elements.venue.value };
    const overrides = loadVerified();
    overrides[p.id] = entry;
    saveVerified(overrides);
    p.verifiedResult = entry;
    showPlayer(p);
    renderSummary();
    render();
    const status = trustStatus(p.self, entry);
    showToast(status.gap > 0 ? `Verified ${entry.total}. ${status.label}.` : `Verified ${entry.total}.`);
  });

  dialogShortlist.addEventListener("click", () => {
    toggleStar(openId);
    syncDialogButton();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  tbody.addEventListener("click", (event) => {
    const star = event.target.closest("[data-star]");
    if (star) {
      toggleStar(star.dataset.star);
      return;
    }
    const row = event.target.closest("tr[data-id]");
    if (row) openPlayer(row.dataset.id);
  });
  tbody.addEventListener("keydown", (event) => {
    const row = event.target.closest("tr[data-id]");
    if (row && event.key === "Enter" && event.target === row) openPlayer(row.dataset.id);
  });

  Object.values(f).forEach((el) => el.addEventListener("input", render));

  document.getElementById("exportCsv").addEventListener("click", () => {
    const head = ["Impano ID", "Name", "Gender", "Birth year", "Age group", "Position", "Height (cm)", "Province", "District", "Club", "Verified score", "Claimed score", "Trust status", "Verified by", "Venue", ...COMBINE_TESTS.map((t) => `${t.name} verified (${t.unit})`)];
    const cell = (v) => {
      const s = v === undefined || v === null ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = filtered().map((p) => {
      const vr = p.verifiedResult;
      return [p.id, p.name, p.gender, p.birthYear, p.ageGroup, p.position, p.height, p.province, p.district, p.club, vr ? vr.total : "", selfOf(p), trustStatus(p.self, vr).label, vr ? vr.coach : "", vr ? vr.venue : "", ...COMBINE_TESTS.map((t) => (vr ? vr.values[t.id] : ""))];
    });
    const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
    const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `impano-prospects-${toLocalIsoDate(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${rows.length} players.`);
  });

  renderSummary();
  render();
}


initShell();
// A saved passport personalises the shell for players without a coach account.
(function personaliseShell() {
  const p = appState.passport;
  if (!p || !p.name) return;
  document.querySelectorAll("[data-guest-only]").forEach((el) => el.classList.add("hidden"));
  if (loadSession()) return;
  document.querySelectorAll("[data-user-name]").forEach((el) => { el.textContent = p.name; });
  document.querySelectorAll("[data-user-sub]").forEach((el) => { el.textContent = passportId(p); });
  document.querySelectorAll("[data-user-initials]").forEach((el) => { el.textContent = getInitials(p.name); });
})();
initPortraits();
initTabs();
initPositionBrowser();
initRails();
initMobileNav();
initAssessment();
initPositionQuiz();
initScenarios();
initAuthForms();
initMemberDashboard();
initCoachBookingDashboard();
initContactForm();
initSocialLinks();
updateDashboardView();
initToday();
initPassport();
initCombine();
initTalentMap();
renderPathProgress();
initRevealAnimations();
initInstallPrompt();
initConnectivityToasts();
initFooterYear();
registerServiceWorker();
