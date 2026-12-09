/* TransitEase — Shared Application State, Role Access Control & UI Helpers */
(() => {
  'use strict';

  const STORAGE_KEYS = {
    USER: 'te_current_user',
    ROUTES: 'te_routes_v1',
    APPLICATIONS: 'te_pass_applications_v1',
    FEEDBACK: 'te_feedback_v1',
    NOTICE: 'te_access_notice'
  };

  const DEFAULT_USER = {
    name: 'Ananya Rao',
    email: 'ananya.rao@college.edu',
    regNo: '26CJ046',
    role: 'Student',
    mobile: '9876543210'
  };

  const DEFAULT_ROUTES = [
    {
      id: 'TE-GP-01',
      busNo: 'BUS-101',
      routeName: 'Green Park Express',
      stops: 'Green Park Gate, Metro Hub, Library Junction, Main Campus',
      pickupTime: '07:25 AM',
      dropTime: '04:45 PM',
      fare: 1200,
      seatsLeft: 12,
      status: 'Running'
    },
    {
      id: 'TE-LH-02',
      busNo: 'BUS-104',
      routeName: 'Lakeview Heights Shuttle',
      stops: 'Lakeview Plaza, North Circle, Science Block, Main Campus',
      pickupTime: '07:35 AM',
      dropTime: '04:50 PM',
      fare: 1350,
      seatsLeft: 8,
      status: 'Running'
    },
    {
      id: 'TE-CV-03',
      busNo: 'BUS-108',
      routeName: 'Central Valley Line',
      stops: 'Central Mall, City Station, Tech Park, Main Campus',
      pickupTime: '07:15 AM',
      dropTime: '05:00 PM',
      fare: 1500,
      seatsLeft: 5,
      status: 'Running'
    },
    {
      id: 'TE-RS-04',
      busNo: 'BUS-112',
      routeName: 'Riverside Connector',
      stops: 'Riverside Bridge, East Market, Hostel Gate, Main Campus',
      pickupTime: '07:45 AM',
      dropTime: '04:40 PM',
      fare: 1100,
      seatsLeft: 16,
      status: 'Delayed'
    },
    {
      id: 'TE-AF-05',
      busNo: 'BUS-115',
      routeName: 'Airport & Foothills Route',
      stops: 'Foothills Enclave, Ring Road, Innovation Hub, Main Campus',
      pickupTime: '07:10 AM',
      dropTime: '05:10 PM',
      fare: 1650,
      seatsLeft: 10,
      status: 'Running'
    }
  ];

  const DEFAULT_APPLICATIONS = [
    {
      id: 'APP-2026-101',
      name: 'Ananya Rao',
      regNo: '26CJ046',
      email: 'ananya.rao@college.edu',
      route: 'TE-GP-01 — Green Park Express',
      stop: 'Metro Hub',
      passType: 'Semester',
      months: 6,
      submittedOn: '2026-12-01',
      status: 'Approved',
      step: 4
    },
    {
      id: 'APP-2026-102',
      name: 'Rohan Kulkarni',
      regNo: '25CS114',
      email: 'rohan.k@college.edu',
      route: 'TE-CV-03 — Central Valley Line',
      stop: 'City Station',
      passType: 'Monthly',
      months: 3,
      submittedOn: '2026-12-05',
      status: 'Pending',
      step: 2
    },
    {
      id: 'APP-2026-103',
      name: 'Meera Nair',
      regNo: '26EC029',
      email: 'meera.n@college.edu',
      route: 'TE-LH-02 — Lakeview Heights Shuttle',
      stop: 'North Circle',
      passType: 'Annual',
      months: 10,
      submittedOn: '2026-12-06',
      status: 'Pending',
      step: 2
    },
    {
      id: 'APP-2026-104',
      name: 'Siddharth Verma',
      regNo: '24ME088',
      email: 'siddharth.v@college.edu',
      route: 'TE-RS-04 — Riverside Connector',
      stop: 'East Market',
      passType: 'Monthly',
      months: 1,
      submittedOn: '2026-11-28',
      status: 'Rejected',
      step: 3
    }
  ];

  const DEFAULT_FEEDBACK = [
    {
      id: 'FB-301',
      bus: 'BUS-101 — Green Park Express',
      rating: 5,
      comment: 'Bus arrives consistently on time at Metro Hub and the seating is clean.',
      author: 'Ananya Rao (26CJ046)',
      date: '2026-12-03',
      status: 'Resolved',
      reply: 'Thank you for the positive feedback! We have shared this with the route driver.'
    },
    {
      id: 'FB-302',
      bus: 'BUS-112 — Riverside Connector',
      rating: 3,
      comment: 'Morning pickup at Riverside Bridge was delayed by 12 minutes due to road work.',
      author: 'Ananya Rao (26CJ046)',
      date: '2026-12-06',
      status: 'In Progress',
      reply: 'Transport desk is coordinating an alternate turn near East Market.'
    },
    {
      id: 'FB-303',
      bus: 'BUS-108 — Central Valley Line',
      rating: 4,
      comment: 'Air conditioning vent near the rear seats needs minor servicing.',
      author: 'Rohan Kulkarni (25CS114)',
      date: '2026-12-07',
      status: 'Open',
      reply: ''
    }
  ];

  const ADMIN_ONLY_PAGES = new Set(['admin-dashboard.html']);
  const STUDENT_ONLY_PAGES = new Set(['student-dashboard.html', 'pass-application.html', 'billing.html']);

  function getCurrentPage() {
    const path = window.location.pathname || '';
    const file = path.split('/').pop();
    return file || 'index.html';
  }

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        return structuredClone(fallback);
      }
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getUser() {
    const stored = getStoredUser();
    return stored ? { ...DEFAULT_USER, ...stored } : structuredClone(DEFAULT_USER);
  }

  function setUser(user) {
    writeStore(STORAGE_KEYS.USER, { ...DEFAULT_USER, ...user });
  }

  function setAccessNotice(message) {
    try {
      sessionStorage.setItem(STORAGE_KEYS.NOTICE, message);
    } catch {
      // Ignore storage error
    }
  }

  function consumeAccessNotice() {
    try {
      const msg = sessionStorage.getItem(STORAGE_KEYS.NOTICE);
      if (msg) {
        sessionStorage.removeItem(STORAGE_KEYS.NOTICE);
      }
      return msg;
    } catch {
      return null;
    }
  }

  function enforceRoleAccess() {
    const page = getCurrentPage();
    const storedUser = getStoredUser();

    if (ADMIN_ONLY_PAGES.has(page)) {
      if (!storedUser) {
        setAccessNotice('Please sign in with an Admin account to access the Admin Portal.');
        window.location.replace('signin.html');
        return false;
      }
      if (storedUser.role !== 'Admin') {
        setAccessNotice('Access denied: Student accounts cannot access the Admin Portal.');
        window.location.replace('student-dashboard.html');
        return false;
      }
    }

    if (STUDENT_ONLY_PAGES.has(page)) {
      if (storedUser && storedUser.role === 'Admin') {
        setAccessNotice('Access denied: Admin accounts cannot access Student Portal pages.');
        window.location.replace('admin-dashboard.html');
        return false;
      }
    }

    return true;
  }

  function getRoutes() {
    return readStore(STORAGE_KEYS.ROUTES, DEFAULT_ROUTES);
  }

  function saveRoutes(routes) {
    writeStore(STORAGE_KEYS.ROUTES, routes);
  }

  function getApplications() {
    return readStore(STORAGE_KEYS.APPLICATIONS, DEFAULT_APPLICATIONS);
  }

  function saveApplications(apps) {
    writeStore(STORAGE_KEYS.APPLICATIONS, apps);
  }

  function getFeedback() {
    return readStore(STORAGE_KEYS.FEEDBACK, DEFAULT_FEEDBACK);
  }

  function saveFeedback(items) {
    writeStore(STORAGE_KEYS.FEEDBACK, items);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function getStatusBadgeClass(status) {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'approved' || normalized === 'running' || normalized === 'active') {
      return 'badge-approved';
    }
    if (normalized === 'pending' || normalized === 'delayed' || normalized === 'open') {
      return 'badge-pending';
    }
    if (normalized === 'rejected' || normalized === 'inactive' || normalized === 'suspended') {
      return 'badge-rejected';
    }
    if (normalized === 'in progress') {
      return 'badge-progress';
    }
    if (normalized === 'resolved') {
      return 'badge-resolved';
    }
    return 'badge-progress';
  }

  function getInitials(name) {
    const parts = String(name || 'TE').trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildRoleSidebarNav(role, currentPage) {
    const isAdmin = role === 'Admin';
    const homeHref = isAdmin ? 'admin-dashboard.html' : 'student-dashboard.html';
    const homeLabel = isAdmin ? 'Admin Dashboard' : 'Student Dashboard';
    const homeIcon = isAdmin ? 'bi-shield-check' : 'bi-speedometer2';

    const routesLinks = isAdmin
      ? `<li><a class="nav-link ${currentPage === 'routes.html' ? 'active' : ''}" href="routes.html"><i class="bi bi-map"></i> Routes &amp; Timings</a></li>`
      : `<li><a class="nav-link ${currentPage === 'routes.html' ? 'active' : ''}" href="routes.html"><i class="bi bi-map"></i> Routes &amp; Timings</a></li>
         <li><a class="nav-link ${currentPage === 'billing.html' ? 'active' : ''}" href="billing.html"><i class="bi bi-receipt"></i> Book Transport / Billing</a></li>`;

    const passLinks = isAdmin
      ? `<li><a class="nav-link ${currentPage === 'application-status.html' ? 'active' : ''}" href="application-status.html"><i class="bi bi-check2-circle"></i> Pass Applications</a></li>`
      : `<li><a class="nav-link ${currentPage === 'pass-application.html' ? 'active' : ''}" href="pass-application.html"><i class="bi bi-file-earmark-plus"></i> Apply for Pass</a></li>
         <li><a class="nav-link ${currentPage === 'application-status.html' ? 'active' : ''}" href="application-status.html"><i class="bi bi-check2-circle"></i> Application Status</a></li>`;

    const feedbackLinks = `<li><a class="nav-link ${currentPage === 'feedback.html' ? 'active' : ''}" href="feedback.html"><i class="bi bi-chat-left-text"></i> Feedback &amp; Complaints</a></li>`;

    const accountLinks = `<li><a class="nav-link ${currentPage === 'profile.html' ? 'active' : ''}" href="profile.html"><i class="bi bi-person-badge"></i> My Profile</a></li>`;

    return `
      <ul class="nav nav-pills flex-column gap-1 mb-3">
        <li class="nav-item">
          <a class="nav-link ${currentPage === homeHref ? 'active' : ''}" href="${homeHref}">
            <i class="bi ${homeIcon}"></i> ${homeLabel}
          </a>
        </li>
      </ul>

      <button class="nav-section-toggle" type="button" data-bs-toggle="collapse" data-bs-target="#menuRoutes" aria-expanded="true">
        <span>Routes</span>
        <i class="bi bi-chevron-down"></i>
      </button>
      <div class="collapse show submenu mb-2" id="menuRoutes">
        <ul class="nav nav-pills flex-column gap-1 mt-1">${routesLinks}</ul>
      </div>

      <button class="nav-section-toggle" type="button" data-bs-toggle="collapse" data-bs-target="#menuPass" aria-expanded="true">
        <span>Transport Pass</span>
        <i class="bi bi-chevron-down"></i>
      </button>
      <div class="collapse show submenu mb-2" id="menuPass">
        <ul class="nav nav-pills flex-column gap-1 mt-1">${passLinks}</ul>
      </div>

      <button class="nav-section-toggle" type="button" data-bs-toggle="collapse" data-bs-target="#menuFeedback" aria-expanded="true">
        <span>Feedback</span>
        <i class="bi bi-chevron-down"></i>
      </button>
      <div class="collapse show submenu mb-2" id="menuFeedback">
        <ul class="nav nav-pills flex-column gap-1 mt-1">${feedbackLinks}</ul>
      </div>

      <button class="nav-section-toggle" type="button" data-bs-toggle="collapse" data-bs-target="#menuAccount" aria-expanded="true">
        <span>Account</span>
        <i class="bi bi-chevron-down"></i>
      </button>
      <div class="collapse show submenu" id="menuAccount">
        <ul class="nav nav-pills flex-column gap-1 mt-1">${accountLinks}</ul>
      </div>
    `;
  }

  function hydrateAppShell() {
    const user = getUser();
    const currentPage = getCurrentPage();
    const homeHref = user.role === 'Admin' ? 'admin-dashboard.html' : 'student-dashboard.html';

    // Keep sidebar and topbar brand links pointing to the user's own role home
    document.querySelectorAll('.sidebar .brand, .topbar .brand').forEach((brandLink) => {
      brandLink.setAttribute('href', homeHref);
    });

    // Render role-locked sidebar menu so Student never sees Admin links and Admin never sees Student links
    const sidebarNavContainer = document.querySelector('#teSidebar .overflow-y-auto');
    if (sidebarNavContainer) {
      sidebarNavContainer.innerHTML = buildRoleSidebarNav(user.role, currentPage);
    }

    document.querySelectorAll('[data-te-user-name]').forEach((el) => {
      el.textContent = user.name;
    });
    document.querySelectorAll('[data-te-user-role]').forEach((el) => {
      el.textContent = `${user.role} • ${user.regNo}`;
    });
    document.querySelectorAll('[data-te-user-avatar]').forEach((el) => {
      el.textContent = getInitials(user.name);
    });

    document.querySelectorAll('[data-te-signout]').forEach((link) => {
      link.addEventListener('click', () => {
        try {
          localStorage.removeItem(STORAGE_KEYS.USER);
        } catch {
          // Ignore storage error
        }
      });
    });

    // Display any access restriction notice if redirected
    const notice = consumeAccessNotice();
    if (notice) {
      const targetMain = document.querySelector('.main-content') || document.getElementById('signinAlert');
      if (targetMain && targetMain.id === 'signinAlert') {
        targetMain.textContent = notice;
        targetMain.classList.remove('d-none');
      } else if (targetMain) {
        const alertEl = document.createElement('div');
        alertEl.className = 'alert alert-warning alert-dismissible fade show mb-3 small';
        alertEl.setAttribute('role', 'alert');
        alertEl.innerHTML = `
          <i class="bi bi-shield-exclamation me-1"></i> ${escapeHtml(notice)}
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;
        targetMain.prepend(alertEl);
      }
    }
  }

  // Run strict access check immediately
  const allowed = enforceRoleAccess();

  if (allowed) {
    document.addEventListener('DOMContentLoaded', hydrateAppShell);
  }

  function buildQrSvg(seedText) {
    const size = 11;
    let hash = 2166136261;
    const str = String(seedText || 'TE-PASS');
    for (let i = 0; i < str.length; i += 1) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) =>
      (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);

    const cells = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        let filled = false;
        if (isFinder(r, c)) {
          const lr = r >= size - 3 ? r - (size - 3) : r;
          const lc = c >= size - 3 ? c - (size - 3) : c;
          filled = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
        } else {
          const bit = (hash ^ (r * 31 + c * 17)) & 1;
          filled = bit === 1 || ((r + c + str.length) % 3 === 0);
        }
        if (filled) {
          cells.push(`<rect x="${c * 10 + 10}" y="${r * 10 + 10}" width="9" height="9" rx="1.5" fill="#164E4A"/>`);
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="130" height="130" class="border rounded p-1 bg-white">${cells.join('')}</svg>`;
  }

  window.TransitEase = {
    getUser,
    getStoredUser,
    setUser,
    getRoutes,
    saveRoutes,
    getApplications,
    saveApplications,
    getFeedback,
    saveFeedback,
    escapeHtml,
    getStatusBadgeClass,
    getInitials,
    buildQrSvg
  };
})();
