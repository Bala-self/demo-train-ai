// ============================================================
// app.js — Shared Utilities for TN Rail
// Toast, Dark Mode, Nav, Date helpers, etc.
// ============================================================

// ─── CONSTANTS ────────────────────────────────────────────────
const LS_BOOKINGS       = 'tnrail_bookings';
const LS_CURRENT        = 'tnrail_current_booking';
const LS_DARKMODE       = 'tnrail_darkmode';
const LS_SEARCH_PARAMS  = 'tnrail_search_params';

// ─── DARK MODE ────────────────────────────────────────────────
function initDarkMode() {
  const isDark = localStorage.getItem(LS_DARKMODE) === 'true';
  document.documentElement.classList.toggle('dark', isDark);
  const btn = document.getElementById('darkToggle');
  if (btn) btn.innerHTML = isDark ? '☀️' : '🌙';
}

function toggleDarkMode() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem(LS_DARKMODE, isDark);
  const btn = document.getElementById('darkToggle');
  if (btn) btn.innerHTML = isDark ? '☀️' : '🌙';
}

// ─── TOAST NOTIFICATIONS ─────────────────────────────────────
let toastQueue = [];
let toastVisible = false;

function showToast(message, type = 'info', duration = 3500) {
  toastQueue.push({ message, type, duration });
  if (!toastVisible) processToastQueue();
}

function processToastQueue() {
  if (toastQueue.length === 0) { toastVisible = false; return; }
  toastVisible = true;
  const { message, type, duration } = toastQueue.shift();

  // Remove existing toast
  const existing = document.getElementById('tnToast');
  if (existing) existing.remove();

  const colors = {
    success: 'bg-emerald-500',
    error  : 'bg-red-500',
    warning: 'bg-amber-500',
    info   : 'bg-indigo-600',
  };
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };

  const toast = document.createElement('div');
  toast.id = 'tnToast';
  toast.className = `fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3
    px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-medium
    ${colors[type] || colors.info}
    transition-all duration-300 opacity-0 -translate-y-4 max-w-sm w-[90vw]`;
  toast.innerHTML = `<span class="text-lg">${icons[type] || '📢'}</span><span>${message}</span>`;

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.remove('opacity-0', '-translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');
  });

  // Animate out
  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-4');
    setTimeout(() => {
      toast.remove();
      setTimeout(processToastQueue, 200);
    }, 300);
  }, duration);
}

// ─── LOADING OVERLAY ─────────────────────────────────────────
function showLoading(message = 'Please wait...') {
  const el = document.getElementById('loadingOverlay');
  if (el) {
    el.querySelector('#loadingMsg').textContent = message;
    el.classList.remove('hidden');
  }
}

function hideLoading() {
  const el = document.getElementById('loadingOverlay');
  if (el) el.classList.add('hidden');
}

// ─── DATE HELPERS ─────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
  });
}

function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function minBookingDate() {
  return todayISO();
}

// ─── GENERATE PNR ─────────────────────────────────────────────
function generatePNR() {
  const digits = Math.floor(10000000 + Math.random() * 90000000);
  return `TN${digits}`;
}

// ─── URL PARAMS ───────────────────────────────────────────────
function getParam(key) {
  return new URLSearchParams(window.location.search).get(key) || '';
}

// ─── LOCAL STORAGE HELPERS ────────────────────────────────────
function getBookings() {
  try {
    const raw = localStorage.getItem(LS_BOOKINGS);
    const stored = raw ? JSON.parse(raw) : [];
    // Merge seed bookings (add only if PNR not already present)
    const all = [...stored];
    (typeof SEED_BOOKINGS !== 'undefined' ? SEED_BOOKINGS : []).forEach(sb => {
      if (!all.find(b => b.pnr === sb.pnr)) all.push(sb);
    });
    return all;
  } catch { return []; }
}

function saveBooking(booking) {
  try {
    const raw = localStorage.getItem(LS_BOOKINGS);
    const bookings = raw ? JSON.parse(raw) : [];
    bookings.unshift(booking);           // newest first
    localStorage.setItem(LS_BOOKINGS, JSON.stringify(bookings));
    return true;
  } catch { return false; }
}

function getCurrentBooking() {
  try {
    return JSON.parse(localStorage.getItem(LS_CURRENT)) || null;
  } catch { return null; }
}

function setCurrentBooking(data) {
  localStorage.setItem(LS_CURRENT, JSON.stringify(data));
}

function clearCurrentBooking() {
  localStorage.removeItem(LS_CURRENT);
}

function findBookingByPNR(pnr) {
  return getBookings().find(b => b.pnr === pnr.trim().toUpperCase()) || null;
}

// ─── NAVBAR BUILDER ───────────────────────────────────────────
function buildNavbar(activePage = '') {
  const links = [
    { href: 'index.html',      label: 'Home',        icon: '🏠', key: 'home'       },
    { href: 'search.html',     label: 'Search',      icon: '🔍', key: 'search'     },
    { href: 'mybookings.html', label: 'Bookings',    icon: '🎫', key: 'mybookings' },
    { href: 'pnr.html',        label: 'PNR Status',  icon: '📋', key: 'pnr'        },
  ];

  const desktopLinks = links.map(l => `
    <a href="${l.href}"
       class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
              ${activePage === l.key
                ? 'bg-white/20 text-white'
                : 'text-indigo-200 hover:bg-white/10 hover:text-white'}">
      <span>${l.icon}</span><span class="hidden lg:inline">${l.label}</span>
    </a>`).join('');

  const mobileLinks = links.map(l => `
    <a href="${l.href}"
       class="flex flex-col items-center gap-0.5 px-3 py-2 text-xs font-medium transition-all duration-200
              ${activePage === l.key
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600'}">
      <span class="text-lg leading-none">${l.icon}</span>
      <span>${l.label}</span>
    </a>`).join('');

  const navHTML = `
    <!-- Top Navbar -->
    <nav class="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 shadow-lg sticky top-0 z-40">
      <div class="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <!-- Logo -->
        <a href="index.html" class="flex items-center gap-2 text-white font-bold text-xl">
          <span class="text-2xl">🚂</span>
          <span class="font-poppins">TN <span class="text-amber-400">Rail</span></span>
        </a>
        <!-- Desktop Nav -->
        <div class="hidden sm:flex items-center gap-1">
          ${desktopLinks}
          <button id="darkToggle" onclick="toggleDarkMode()"
            class="ml-2 w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-lg
                   flex items-center justify-center transition-all duration-200">
            🌙
          </button>
        </div>
        <!-- Mobile dark toggle -->
        <button id="darkToggle" onclick="toggleDarkMode()"
          class="sm:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-lg
                 flex items-center justify-center">🌙</button>
      </div>
    </nav>

    <!-- Mobile Bottom Navigation -->
    <nav class="sm:hidden fixed bottom-0 left-0 right-0 z-40
                bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700
                shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-safe">
      <div class="flex items-center justify-around py-1">
        ${mobileLinks}
      </div>
    </nav>
  `;

  const placeholder = document.getElementById('navbarPlaceholder');
  if (placeholder) placeholder.innerHTML = navHTML;
  initDarkMode();
}

// ─── RATING STARS ─────────────────────────────────────────────
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ─── AVAILABILITY BADGE ───────────────────────────────────────
function availabilityBadge(count) {
  if (count <= 0)  return `<span class="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-semibold">WL</span>`;
  if (count <= 10) return `<span class="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-semibold">AVL ${count}</span>`;
  return `<span class="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-semibold">AVL ${count}</span>`;
}

// ─── INIT ON EVERY PAGE ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();

  // Close mobile menu on outside click (if applicable)
  document.addEventListener('click', e => {
    const menu = document.getElementById('mobileMenu');
    if (menu && !menu.contains(e.target) && !e.target.closest('#menuBtn')) {
      menu.classList.add('hidden');
    }
  });
});
