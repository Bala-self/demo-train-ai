// ============================================================
// booking.js — Core Booking Flow Logic for TN Rail
// Seat Selection, Passenger Details, Payment, Confirmation
// ============================================================

// ─── SEARCH PAGE LOGIC ───────────────────────────────────────
function initSearchPage() {
  buildNavbar('search');
  renderSearchSummary();
  renderTrainList();
  setupSortFilter();
}

function renderSearchSummary() {
  const from  = getParam('from');
  const to    = getParam('to');
  const date  = getParam('date');
  const fromSt = getStation(from);
  const toSt   = getStation(to);

  const el = document.getElementById('searchSummary');
  if (!el) return;

  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2">
        <span class="font-bold text-indigo-900 dark:text-white text-lg">${fromSt.city}</span>
        <span class="text-gray-400 text-xl">→</span>
        <span class="font-bold text-indigo-900 dark:text-white text-lg">${toSt.city}</span>
      </div>
      <span class="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300
                   text-sm rounded-full font-medium">${formatDate(date)}</span>
      <a href="index.html"
         class="ml-auto px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white text-sm
                rounded-lg font-medium transition-colors flex items-center gap-1">
        ✏️ Modify
      </a>
    </div>`;
}

function renderTrainList(sortBy = 'departure') {
  const from   = getParam('from');
  const to     = getParam('to');
  const date   = getParam('date');
  const cls    = document.getElementById('filterClass')?.value || '';

  const container = document.getElementById('trainList');
  if (!container) return;

  let trains = filterTrains(from, to);

  // Filter by class
  if (cls) trains = trains.filter(t => t.classes.includes(cls));

  // Sort
  if (sortBy === 'departure') trains.sort((a,b) => a.departure.localeCompare(b.departure));
  if (sortBy === 'duration')  trains.sort((a,b) => a.duration.localeCompare(b.duration));
  if (sortBy === 'price')     trains.sort((a,b) => Math.min(...Object.values(a.price)) - Math.min(...Object.values(b.price)));
  if (sortBy === 'rating')    trains.sort((a,b) => b.rating - a.rating);

  if (trains.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center py-20 text-center">
        <div class="text-6xl mb-4">🚆</div>
        <h3 class="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Trains Found</h3>
        <p class="text-gray-500 dark:text-gray-400 mb-6">
          No trains available for this route.<br>Try a different date or route.
        </p>
        <a href="index.html"
           class="px-6 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
          ← Back to Search
        </a>
      </div>`;
    return;
  }

  container.innerHTML = trains.map(train => buildTrainCard(train, date)).join('');
}

function buildTrainCard(train, date) {
  const classButtons = train.classes.map(cls => {
    const avail = getAvailableCount(train, cls);
    const badge = availabilityBadge(avail);
    return `
      <button onclick="selectTrainClass('${train.id}','${cls}','${date}')"
        class="flex flex-col items-center p-2 border-2 border-transparent
               hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30
               rounded-xl transition-all duration-200 cursor-pointer group min-w-[80px]">
        <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">${cls}</span>
        <span class="text-xs text-gray-500 dark:text-gray-400 font-medium">₹${train.price[cls]}</span>
        <div class="mt-1">${badge}</div>
      </button>`;
  }).join('');

  const amenityIcons = { 'Pantry':'🍛','Charging':'🔌','Wifi':'📶','Blanket':'🛏','Meals':'🍱' };
  const amenities = (train.amenities || []).map(a =>
    `<span class="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
       ${amenityIcons[a] || '•'} ${a}</span>`
  ).join('');

  const typeColor = TRAIN_TYPE_COLORS[train.type] || 'bg-gray-100 text-gray-700';

  const dayDots = DAYS_SHORT.map((d, i) => `
    <span title="${d}" class="w-6 h-6 rounded-full text-xs flex items-center justify-center font-medium
      ${train.daysOfWeek.includes(i)
        ? 'bg-indigo-600 text-white'
        : 'bg-gray-100 dark:bg-gray-700 text-gray-400'}">${d[0]}</span>`).join('');

  return `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-md
                border border-gray-100 dark:border-gray-700 overflow-hidden
                transition-all duration-300 hover:-translate-y-0.5">
      <!-- Train Header -->
      <div class="p-4 pb-3">
        <div class="flex items-start justify-between gap-2 mb-3">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="font-bold text-gray-900 dark:text-white text-base leading-tight">${train.name}</h3>
              <span class="px-2 py-0.5 text-xs font-semibold rounded-full ${typeColor}">${train.type}</span>
            </div>
            <p class="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              #${train.number} · <span class="text-amber-500">★ ${train.rating}</span>
            </p>
          </div>
          <div class="text-right">
            <p class="text-xs text-gray-400 dark:text-gray-500">from</p>
            <p class="text-indigo-700 dark:text-indigo-300 font-bold text-lg">₹${Math.min(...Object.values(train.price))}</p>
          </div>
        </div>

        <!-- Times -->
        <div class="flex items-center gap-3">
          <div class="text-center">
            <p class="text-2xl font-bold text-gray-900 dark:text-white font-poppins">${train.departure}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${getStation(train.from).city}</p>
          </div>
          <div class="flex-1 flex flex-col items-center">
            <p class="text-xs text-gray-400 dark:text-gray-500 mb-1">${train.duration}</p>
            <div class="w-full flex items-center gap-1">
              <div class="h-0.5 flex-1 bg-gradient-to-r from-indigo-300 to-indigo-500 rounded"></div>
              <span class="text-indigo-500 text-xs">🚆</span>
              <div class="h-0.5 flex-1 bg-gradient-to-r from-indigo-500 to-indigo-300 rounded"></div>
            </div>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-gray-900 dark:text-white font-poppins">${train.arrival}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${getStation(train.to).city}</p>
          </div>
        </div>

        <!-- Days + Amenities -->
        <div class="flex items-center gap-2 mt-3 flex-wrap">
          ${dayDots}
          <span class="text-gray-300 mx-1">|</span>
          ${amenities}
        </div>
      </div>

      <!-- Divider -->
      <div class="border-t border-dashed border-gray-200 dark:border-gray-700"></div>

      <!-- Class Selection -->
      <div class="p-3">
        <p class="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-wide">
          Select Class & Book
        </p>
        <div class="flex gap-2 flex-wrap">
          ${classButtons}
        </div>
      </div>
    </div>`;
}

function selectTrainClass(trainId, cls, date) {
  const train = getTrainById(trainId);
  if (!train) return;
  const avail = getAvailableCount(train, cls);
  if (avail <= 0) { showToast('No seats available in this class!', 'error'); return; }

  setCurrentBooking({ train, cls, date, step: 'seat' });
  window.location.href = `seat.html`;
}

function setupSortFilter() {
  const sort  = document.getElementById('sortSelect');
  const cls   = document.getElementById('filterClass');
  if (sort) sort.addEventListener('change', () => renderTrainList(sort.value));
  if (cls)  cls.addEventListener('change',  () => renderTrainList(sort?.value || 'departure'));
}

// ─── SEAT SELECTION PAGE ─────────────────────────────────────
let selectedSeats = [];
const MAX_SEATS   = 6;

function initSeatPage() {
  buildNavbar('search');
  const current = getCurrentBooking();
  if (!current || !current.train) {
    showToast('Session expired. Please search again.', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return;
  }

  renderSeatJourneyInfo(current);
  renderSeatLayout(current);
  updateSeatSummary();
}

function renderSeatJourneyInfo(booking) {
  const el = document.getElementById('seatJourneyInfo');
  if (!el) return;
  const { train, cls, date } = booking;
  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-3 text-sm">
      <div class="flex items-center gap-2 font-bold text-white text-base">
        <span>${getStation(train.from).city}</span>
        <span class="text-indigo-300">→</span>
        <span>${getStation(train.to).city}</span>
      </div>
      <span class="text-indigo-200">|</span>
      <span class="text-indigo-200">${train.name} (${train.number})</span>
      <span class="text-indigo-200">|</span>
      <span class="text-indigo-200">${CLASS_NAMES[cls] || cls}</span>
      <span class="text-indigo-200">|</span>
      <span class="bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full font-semibold text-xs">
        ₹${train.price[cls]} / seat
      </span>
    </div>
    <p class="text-indigo-300 text-xs mt-1">📅 ${formatDate(date)}</p>`;
}

function renderSeatLayout(booking) {
  const { train, cls } = booking;
  const total  = train.totalSeats[cls]  || 60;
  const booked = train.bookedSeats[cls] || 0;
  const seats  = generateSeats(Math.min(total, 80), Math.min(booked, 80), cls);

  const container = document.getElementById('seatGrid');
  if (!container) return;

  // Group into bays of 8 (or 6 for chair car)
  const baySize  = ['CC','EC','2S'].includes(cls) ? 5 : 8;
  const bays     = [];
  for (let i = 0; i < seats.length; i += baySize) {
    bays.push(seats.slice(i, i + baySize));
  }

  container.innerHTML = bays.slice(0, 10).map((bay, bi) => `
    <div class="mb-4">
      <p class="text-xs text-gray-400 dark:text-gray-500 mb-2 font-medium">Bay ${bi + 1}</p>
      <div class="grid grid-cols-4 gap-2">
        ${bay.map(seat => buildSeatButton(seat)).join('')}
      </div>
    </div>`).join('');
}

function buildSeatButton(seat) {
  const colors = {
    available: `bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700
                text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40
                hover:border-emerald-500 cursor-pointer`,
    booked   : `bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800
                text-red-400 dark:text-red-600 cursor-not-allowed opacity-60`,
    selected : `bg-indigo-600 border-indigo-700 text-white shadow-md shadow-indigo-200
                dark:shadow-indigo-900 scale-105 cursor-pointer`,
  };
  return `
    <button id="seat_${seat.number}"
      onclick="toggleSeat(${seat.number}, '${seat.berth}', '${seat.berthCode}')"
      ${seat.status === 'booked' ? 'disabled' : ''}
      title="${seat.berth}"
      class="relative border-2 rounded-xl p-2 text-center transition-all duration-200 font-medium
             ${colors[seat.status]}">
      <div class="text-sm font-bold">${seat.number}</div>
      <div class="text-[10px] leading-tight mt-0.5 opacity-80 truncate">${seat.berthCode}</div>
    </button>`;
}

function toggleSeat(number, berth, berthCode) {
  const idx = selectedSeats.findIndex(s => s.number === number);
  if (idx > -1) {
    // Deselect
    selectedSeats.splice(idx, 1);
    const btn = document.getElementById(`seat_${number}`);
    if (btn) {
      btn.className = btn.className.replace(/bg-indigo-600.*?cursor-pointer/s,
        `bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700
         text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40
         hover:border-emerald-500 cursor-pointer`);
    }
  } else {
    if (selectedSeats.length >= MAX_SEATS) {
      showToast(`Maximum ${MAX_SEATS} seats allowed per booking.`, 'warning');
      return;
    }
    selectedSeats.push({ number, berth, berthCode });

    // Update button UI to "selected" state
    const btn = document.getElementById(`seat_${number}`);
    if (btn) {
      btn.className = `relative border-2 rounded-xl p-2 text-center transition-all duration-200 font-medium
                       bg-indigo-600 border-indigo-700 text-white shadow-md shadow-indigo-200
                       dark:shadow-indigo-900 scale-105 cursor-pointer`;
    }
  }
  updateSeatSummary();
}

function updateSeatSummary() {
  const current  = getCurrentBooking();
  if (!current)  return;
  const price    = current.train.price[current.cls] || 0;
  const total    = selectedSeats.length * price;
  const countEl  = document.getElementById('selectedCount');
  const totalEl  = document.getElementById('selectedTotal');
  const listEl   = document.getElementById('selectedList');
  const proceedBtn = document.getElementById('proceedBtn');

  if (countEl)  countEl.textContent = selectedSeats.length;
  if (totalEl)  totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
  if (listEl)   listEl.textContent  = selectedSeats.length > 0
    ? selectedSeats.map(s => `Seat ${s.number} (${s.berthCode})`).join(', ')
    : 'No seats selected';
  if (proceedBtn) {
    proceedBtn.disabled = selectedSeats.length === 0;
    proceedBtn.className = proceedBtn.className.replace(
      /opacity-\d+|cursor-not-allowed|cursor-pointer/g, '');
    proceedBtn.classList.add(
      selectedSeats.length === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer');
  }
}

function proceedFromSeat() {
  if (selectedSeats.length === 0) {
    showToast('Please select at least 1 seat.', 'warning');
    return;
  }
  const current = getCurrentBooking();
  setCurrentBooking({ ...current, selectedSeats, step: 'passenger' });
  window.location.href = 'booking.html';
}

// ─── PASSENGER DETAILS PAGE ──────────────────────────────────
function initBookingPage() {
  buildNavbar('');
  const current = getCurrentBooking();
  if (!current || !current.selectedSeats) {
    showToast('Session expired. Please start again.', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return;
  }
  renderBookingJourneyBar(current);
  renderPassengerForms(current);
  updateBookingSummary(current);
}

function renderBookingJourneyBar(booking) {
  const el = document.getElementById('bookingJourneyBar');
  if (!el) return;
  const { train, cls, date, selectedSeats: seats } = booking;
  el.innerHTML = `
    <div class="text-sm text-indigo-100 flex flex-wrap items-center gap-3">
      <span class="font-bold text-white text-base">
        ${getStation(train.from).city} → ${getStation(train.to).city}
      </span>
      <span>|</span>
      <span>${train.name}</span>
      <span>|</span>
      <span>${CLASS_NAMES[cls] || cls}</span>
      <span>|</span>
      <span>${formatDateShort(date)}</span>
      <span>|</span>
      <span>${seats.length} Passenger(s)</span>
    </div>`;
}

function renderPassengerForms(booking) {
  const { selectedSeats: seats, cls } = booking;
  const container = document.getElementById('passengerForms');
  if (!container) return;

  container.innerHTML = seats.map((seat, i) => `
    <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm
                border border-gray-100 dark:border-gray-700">
      <h3 class="font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
        <span class="w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
          ${i + 1}
        </span>
        Passenger ${i + 1}
        <span class="ml-auto text-sm font-normal text-indigo-600 dark:text-indigo-400">
          Seat ${seat.number} · ${seat.berth}
        </span>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
            Full Name *
          </label>
          <input type="text" id="p${i}_name" placeholder="Enter full name"
            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600
                   dark:bg-gray-700 dark:text-white rounded-xl
                   focus:outline-none focus:border-indigo-500 transition-colors
                   text-gray-800 placeholder-gray-400 text-sm">
          <p class="error-msg text-red-500 text-xs mt-1 hidden" id="err_p${i}_name">Name is required</p>
        </div>

        <div>
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
            Age *
          </label>
          <input type="number" id="p${i}_age" placeholder="Age" min="1" max="120"
            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600
                   dark:bg-gray-700 dark:text-white rounded-xl
                   focus:outline-none focus:border-indigo-500 transition-colors
                   text-gray-800 placeholder-gray-400 text-sm">
          <p class="error-msg text-red-500 text-xs mt-1 hidden" id="err_p${i}_age">Valid age required</p>
        </div>

        <div>
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
            Gender *
          </label>
          <select id="p${i}_gender"
            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600
                   dark:bg-gray-700 dark:text-white rounded-xl
                   focus:outline-none focus:border-indigo-500 transition-colors
                   text-gray-800 text-sm">
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
          <p class="error-msg text-red-500 text-xs mt-1 hidden" id="err_p${i}_gender">Gender required</p>
        </div>

        <div class="sm:col-span-2">
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
            Food Preference
          </label>
          <select id="p${i}_food"
            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600
                   dark:bg-gray-700 dark:text-white rounded-xl
                   focus:outline-none focus:border-indigo-500 transition-colors
                   text-gray-800 text-sm">
            <option>No Preference</option>
            <option>Vegetarian</option>
            <option>Non-Vegetarian</option>
            <option>Vegan</option>
          </select>
        </div>
      </div>
    </div>`).join('');
}

function updateBookingSummary(booking) {
  const el = document.getElementById('bookingSummaryBox');
  if (!el) return;
  const { train, cls, date, selectedSeats: seats } = booking;
  const fare  = train.price[cls] * seats.length;
  const cgst  = Math.round(fare * 0.025);
  const sgst  = Math.round(fare * 0.025);
  const total = fare + cgst + sgst;

  el.innerHTML = `
    <h3 class="font-bold text-gray-900 dark:text-white text-base mb-4 flex items-center gap-2">
      🎫 Booking Summary
    </h3>
    <div class="space-y-2 text-sm">
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Train</span>
        <span class="font-medium text-gray-800 dark:text-white text-right">${train.name} (${train.number})</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Route</span>
        <span class="font-medium text-gray-800 dark:text-white">${getStation(train.from).city} → ${getStation(train.to).city}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Date</span>
        <span class="font-medium text-gray-800 dark:text-white">${formatDateShort(date)}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Class</span>
        <span class="font-medium text-gray-800 dark:text-white">${CLASS_NAMES[cls] || cls}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Seats (×${seats.length})</span>
        <span class="font-medium text-gray-800 dark:text-white">${seats.map(s=>'S'+s.number).join(', ')}</span>
      </div>
      <div class="border-t border-dashed border-gray-200 dark:border-gray-600 my-2"></div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Base Fare</span>
        <span class="text-gray-800 dark:text-white">₹${fare.toLocaleString('en-IN')}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">CGST (2.5%)</span>
        <span class="text-gray-800 dark:text-white">₹${cgst}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">SGST (2.5%)</span>
        <span class="text-gray-800 dark:text-white">₹${sgst}</span>
      </div>
      <div class="border-t border-gray-200 dark:border-gray-600 my-2"></div>
      <div class="flex justify-between text-base font-bold">
        <span class="text-gray-900 dark:text-white">Total Amount</span>
        <span class="text-indigo-600 dark:text-indigo-400">₹${total.toLocaleString('en-IN')}</span>
      </div>
    </div>`;
}

function validateAndProceedToPayment() {
  const current = getCurrentBooking();
  if (!current) return;
  const { selectedSeats: seats } = current;
  let valid = true;
  const passengers = [];

  seats.forEach((seat, i) => {
    const name   = document.getElementById(`p${i}_name`)?.value.trim() || '';
    const age    = parseInt(document.getElementById(`p${i}_age`)?.value) || 0;
    const gender = document.getElementById(`p${i}_gender`)?.value || '';
    const food   = document.getElementById(`p${i}_food`)?.value || 'No Preference';

    // Validate name
    const nameErr = document.getElementById(`err_p${i}_name`);
    if (!name || name.length < 2) {
      if (nameErr) nameErr.classList.remove('hidden');
      document.getElementById(`p${i}_name`)?.classList.add('border-red-400');
      valid = false;
    } else {
      if (nameErr) nameErr.classList.add('hidden');
      document.getElementById(`p${i}_name`)?.classList.remove('border-red-400');
    }

    // Validate age
    const ageErr = document.getElementById(`err_p${i}_age`);
    if (!age || age < 1 || age > 120) {
      if (ageErr) ageErr.classList.remove('hidden');
      document.getElementById(`p${i}_age`)?.classList.add('border-red-400');
      valid = false;
    } else {
      if (ageErr) ageErr.classList.add('hidden');
      document.getElementById(`p${i}_age`)?.classList.remove('border-red-400');
    }

    // Validate gender
    const genderErr = document.getElementById(`err_p${i}_gender`);
    if (!gender) {
      if (genderErr) genderErr.classList.remove('hidden');
      document.getElementById(`p${i}_gender`)?.classList.add('border-red-400');
      valid = false;
    } else {
      if (genderErr) genderErr.classList.add('hidden');
      document.getElementById(`p${i}_gender`)?.classList.remove('border-red-400');
    }

    passengers.push({
      name, age, gender, food,
      seat: `C1/${String(seat.number).padStart(2,'0')}`,
      berth: seat.berth,
      seatNumber: seat.number,
    });
  });

  // Contact details
  const phone = document.getElementById('contactPhone')?.value.trim() || '';
  const email = document.getElementById('contactEmail')?.value.trim() || '';
  const phoneErr = document.getElementById('err_contact_phone');
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    if (phoneErr) phoneErr.classList.remove('hidden');
    valid = false;
  } else {
    if (phoneErr) phoneErr.classList.add('hidden');
  }

  if (!valid) {
    showToast('Please fill all required fields correctly.', 'error');
    return;
  }

  const { train, cls, date } = current;
  const fare  = train.price[cls] * seats.length;
  const total = fare + Math.round(fare * 0.05);

  setCurrentBooking({ ...current, passengers, contact: { phone, email }, totalFare: total, step: 'payment' });
  window.location.href = 'payment.html';
}

// ─── PAYMENT PAGE ─────────────────────────────────────────────
function initPaymentPage() {
  buildNavbar('');
  const current = getCurrentBooking();
  if (!current || !current.passengers) {
    showToast('Session expired.', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return;
  }
  renderPaymentSummary(current);
  setupPaymentMethods();
}

function renderPaymentSummary(booking) {
  const el = document.getElementById('paymentSummaryBox');
  if (!el) return;
  const { train, cls, selectedSeats: seats, totalFare } = booking;
  el.innerHTML = `
    <div class="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
      <div class="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center text-2xl">🚂</div>
      <div>
        <p class="font-bold text-gray-900 dark:text-white">${train.name}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          ${getStation(train.from).city} → ${getStation(train.to).city} · ${CLASS_NAMES[cls] || cls}
        </p>
      </div>
    </div>
    <div class="flex justify-between items-center">
      <div>
        <p class="text-xs text-gray-500 dark:text-gray-400">${seats.length} Passenger(s)</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">All taxes included</p>
      </div>
      <div class="text-right">
        <p class="text-xs text-gray-400 uppercase tracking-wide">Total</p>
        <p class="text-2xl font-bold text-indigo-700 dark:text-indigo-400">₹${totalFare?.toLocaleString('en-IN')}</p>
      </div>
    </div>`;
}

function setupPaymentMethods() {
  const methods = document.querySelectorAll('.payment-method-btn');
  methods.forEach(btn => {
    btn.addEventListener('click', () => {
      methods.forEach(b => {
        b.classList.remove('border-indigo-500', 'bg-indigo-50', 'dark:bg-indigo-900/30');
        b.classList.add('border-gray-200', 'dark:border-gray-600');
      });
      btn.classList.add('border-indigo-500', 'bg-indigo-50', 'dark:bg-indigo-900/30');
      btn.classList.remove('border-gray-200', 'dark:border-gray-600');

      // Show relevant input
      document.querySelectorAll('.payment-input-section').forEach(s => s.classList.add('hidden'));
      const target = document.getElementById(`section_${btn.dataset.method}`);
      if (target) target.classList.remove('hidden');
    });
  });
}

function processPayment() {
  const current = getCurrentBooking();
  if (!current) return;

  const selectedMethod = document.querySelector('.payment-method-btn.border-indigo-500');
  if (!selectedMethod) {
    showToast('Please select a payment method.', 'warning');
    return;
  }

  const method = selectedMethod.dataset.method;

  // Validate payment inputs
  if (method === 'upi') {
    const upiId = document.getElementById('upiInput')?.value.trim();
    if (!upiId || !upiId.includes('@')) {
      showToast('Please enter a valid UPI ID (e.g. name@upi)', 'error');
      return;
    }
  }
  if (method === 'card') {
    const cardNum = document.getElementById('cardNumber')?.value.replace(/\s/g,'');
    const expiry  = document.getElementById('cardExpiry')?.value;
    const cvv     = document.getElementById('cardCVV')?.value;
    if (!cardNum || cardNum.length < 16) { showToast('Enter valid card number', 'error'); return; }
    if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) { showToast('Enter valid expiry (MM/YY)', 'error'); return; }
    if (!cvv || cvv.length < 3) { showToast('Enter valid CVV', 'error'); return; }
  }

  // Show processing UI
  const btn = document.getElementById('payBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="inline-flex items-center gap-2">
      <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="15 50" />
      </svg>
      Processing Payment...
    </span>`;
  }
  showToast('🔒 Securely processing your payment...', 'info', 2000);

  // Simulate 90% success, 10% failure
  const success = Math.random() > 0.1;
  setTimeout(() => {
    if (success) {
      completeBooking(current);
    } else {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '🔒 Pay ₹' + (current.totalFare || '').toLocaleString?.('en-IN');
      }
      showToast('Payment failed! Please try again.', 'error');
    }
  }, 2500);
}

function completeBooking(current) {
  const pnr = generatePNR();
  const { train, cls, date, passengers, totalFare, contact } = current;

  const booking = {
    pnr,
    trainId    : train.id,
    trainNumber: train.number,
    trainName  : train.name,
    from       : train.from,
    to         : train.to,
    fromCity   : getStation(train.from).city,
    toCity     : getStation(train.to).city,
    departure  : train.departure,
    arrival    : train.arrival,
    duration   : train.duration,
    date,
    cls,
    className  : CLASS_NAMES[cls] || cls,
    passengers,
    fare       : totalFare,
    contact    : contact || {},
    status     : 'CONFIRMED',
    bookedAt   : new Date().toISOString(),
  };

  saveBooking(booking);
  clearCurrentBooking();
  window.location.href = `confirmation.html?pnr=${pnr}`;
}

// ─── CONFIRMATION PAGE ────────────────────────────────────────
function initConfirmationPage() {
  buildNavbar('');
  const pnr     = getParam('pnr');
  const booking = findBookingByPNR(pnr);
  if (!booking) {
    document.getElementById('confirmContent').innerHTML = `
      <div class="text-center py-20">
        <div class="text-6xl mb-4">❓</div>
        <p class="text-gray-600 dark:text-gray-300">Booking not found for PNR: ${pnr}</p>
        <a href="index.html" class="mt-4 inline-block px-6 py-2 bg-indigo-600 text-white rounded-xl">Go Home</a>
      </div>`;
    return;
  }
  renderConfirmation(booking);
}

function renderConfirmation(booking) {
  const el = document.getElementById('confirmContent');
  if (!el) return;

  const passengerRows = booking.passengers.map((p, i) => `
    <tr class="border-t border-gray-100 dark:border-gray-700">
      <td class="py-2 text-sm text-gray-800 dark:text-white font-medium">${p.name}</td>
      <td class="py-2 text-sm text-gray-600 dark:text-gray-300 text-center">${p.age}</td>
      <td class="py-2 text-sm text-gray-600 dark:text-gray-300 text-center">${p.gender}</td>
      <td class="py-2 text-sm text-indigo-600 dark:text-indigo-400 text-center font-mono">${p.seat}</td>
      <td class="py-2 text-sm text-gray-600 dark:text-gray-300 text-center">${p.berth}</td>
    </tr>`).join('');

  el.innerHTML = `
    <!-- Success Animation -->
    <div class="text-center mb-8">
      <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full
                  flex items-center justify-center mx-auto mb-4 success-pulse">
        <svg class="w-10 h-10 text-emerald-500 check-draw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path class="check-path" d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h2 class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">Booking Confirmed!</h2>
      <p class="text-gray-500 dark:text-gray-400 text-sm">Your ticket has been booked successfully</p>
    </div>

    <!-- E-Ticket Card -->
    <div id="ticketCard" class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
      <!-- Ticket Header -->
      <div class="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white p-5">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <span class="text-2xl">🚂</span>
            <div>
              <p class="font-bold text-lg">${booking.trainName}</p>
              <p class="text-indigo-200 text-sm">#${booking.trainNumber} · ${booking.className}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-indigo-300 text-xs uppercase tracking-wide">PNR Number</p>
            <p class="text-amber-400 font-bold text-xl tracking-widest font-mono">${booking.pnr}</p>
          </div>
        </div>

        <!-- Journey Bar -->
        <div class="flex items-center gap-4">
          <div>
            <p class="text-3xl font-bold">${booking.departure}</p>
            <p class="text-indigo-200 text-sm">${booking.fromCity}</p>
            <p class="text-indigo-300 text-xs">${booking.from}</p>
          </div>
          <div class="flex-1 flex flex-col items-center">
            <p class="text-indigo-300 text-xs mb-1">${booking.duration}</p>
            <div class="w-full flex items-center">
              <div class="flex-1 h-px bg-indigo-400"></div>
              <div class="mx-2 text-lg">✈️</div>
              <div class="flex-1 h-px bg-indigo-400"></div>
            </div>
            <p class="text-indigo-300 text-xs mt-1">${formatDateShort(booking.date)}</p>
          </div>
          <div class="text-right">
            <p class="text-3xl font-bold">${booking.arrival}</p>
            <p class="text-indigo-200 text-sm">${booking.toCity}</p>
            <p class="text-indigo-300 text-xs">${booking.to}</p>
          </div>
        </div>
      </div>

      <!-- Ticket Perforation -->
      <div class="flex items-center gap-1 px-4 -my-px relative z-10">
        <div class="w-5 h-5 rounded-full bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 -ml-6"></div>
        <div class="flex-1 border-t-2 border-dashed border-gray-200 dark:border-gray-600"></div>
        <div class="w-5 h-5 rounded-full bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 -mr-6"></div>
      </div>

      <!-- Ticket Body -->
      <div class="p-5">
        <!-- Status -->
        <div class="flex items-center justify-between mb-4">
          <span class="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400
                       rounded-full text-sm font-bold">✓ ${booking.status}</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Booked: ${new Date(booking.bookedAt).toLocaleDateString('en-IN')}
          </span>
        </div>

        <!-- Passenger Table -->
        <table class="w-full">
          <thead>
            <tr class="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">
              <th class="text-left py-2">Passenger</th>
              <th class="text-center py-2">Age</th>
              <th class="text-center py-2">Gender</th>
              <th class="text-center py-2">Seat</th>
              <th class="text-center py-2">Berth</th>
            </tr>
          </thead>
          <tbody>${passengerRows}</tbody>
        </table>

        <!-- Fare -->
        <div class="mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-gray-600
                    flex justify-between items-center">
          <div class="text-xs text-gray-400 dark:text-gray-500">
            Total Fare (incl. taxes)
          </div>
          <div class="text-xl font-bold text-indigo-700 dark:text-indigo-400">
            ₹${booking.fare?.toLocaleString('en-IN')}
          </div>
        </div>

        <!-- Barcode Decorative -->
        <div class="mt-4 flex justify-center">
          <div class="flex gap-px h-12 items-end">
            ${Array.from({length:40}, () =>
              `<div style="height:${20+Math.random()*28}px;width:2px"
                    class="bg-gray-800 dark:bg-gray-200 opacity-80"></div>`
            ).join('')}
          </div>
        </div>
        <p class="text-center text-xs text-gray-400 font-mono mt-1">${booking.pnr}</p>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-3 mt-6">
      <button onclick="window.print()"
        class="flex-1 flex items-center justify-center gap-2 px-4 py-3
               border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400
               dark:border-indigo-500 rounded-xl font-semibold hover:bg-indigo-50
               dark:hover:bg-indigo-900/30 transition-colors text-sm">
        🖨️ Print Ticket
      </button>
      <a href="mybookings.html"
        class="flex-1 flex items-center justify-center gap-2 px-4 py-3
               bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl
               font-semibold transition-colors text-sm">
        📋 My Bookings
      </a>
    </div>
    <a href="index.html"
       class="block text-center mt-3 text-sm text-gray-500 dark:text-gray-400
              hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
      ← Book Another Ticket
    </a>`;
}

// ─── MY BOOKINGS PAGE ─────────────────────────────────────────
function initMyBookingsPage() {
  buildNavbar('mybookings');
  renderBookingsList();
}

function renderBookingsList(filter = 'all') {
  const container = document.getElementById('bookingsList');
  if (!container) return;

  let bookings = getBookings();
  if (filter === 'confirmed') bookings = bookings.filter(b => b.status === 'CONFIRMED');
  if (filter === 'cancelled') bookings = bookings.filter(b => b.status === 'CANCELLED');

  if (bookings.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center py-20 text-center">
        <div class="text-7xl mb-5">🎫</div>
        <h3 class="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Bookings Yet</h3>
        <p class="text-gray-400 dark:text-gray-500 mb-6">Your booking history will appear here.</p>
        <a href="index.html"
           class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors">
          Book Your First Ticket 🚂
        </a>
      </div>`;
    return;
  }

  container.innerHTML = bookings.map(b => buildBookingCard(b)).join('');
}

function buildBookingCard(booking) {
  const statusColor = booking.status === 'CONFIRMED'
    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

  return `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100
                dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-300">
      <!-- Card Header -->
      <div class="bg-gradient-to-r from-indigo-800 to-indigo-700 px-5 py-4 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-bold text-base">${booking.trainName}</p>
            <p class="text-indigo-200 text-sm">#${booking.trainNumber} · ${booking.className || booking.cls}</p>
          </div>
          <div class="text-right">
            <p class="text-xs text-indigo-300">PNR</p>
            <p class="font-mono font-bold text-amber-400 text-sm">${booking.pnr}</p>
          </div>
        </div>
      </div>

      <!-- Card Body -->
      <div class="p-4">
        <div class="flex items-center gap-4 mb-3">
          <div class="text-center">
            <p class="text-xl font-bold text-gray-900 dark:text-white">${booking.departure}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${booking.fromCity}</p>
          </div>
          <div class="flex-1 flex flex-col items-center">
            <p class="text-xs text-gray-400 mb-1">${booking.duration}</p>
            <div class="w-full flex items-center gap-1">
              <div class="flex-1 h-px bg-indigo-200 dark:bg-indigo-700"></div>
              <span class="text-indigo-400">🚆</span>
              <div class="flex-1 h-px bg-indigo-200 dark:bg-indigo-700"></div>
            </div>
            <p class="text-xs text-indigo-600 dark:text-indigo-400 mt-1">${formatDateShort(booking.date)}</p>
          </div>
          <div class="text-center">
            <p class="text-xl font-bold text-gray-900 dark:text-white">${booking.arrival}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${booking.toCity}</p>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="px-2 py-1 ${statusColor} rounded-full text-xs font-bold">${booking.status}</span>
            <span class="text-xs text-gray-500 dark:text-gray-400">${booking.passengers?.length || 0} Passenger(s)</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-indigo-700 dark:text-indigo-400">
              ₹${booking.fare?.toLocaleString('en-IN')}
            </span>
            <button onclick="viewTicket('${booking.pnr}')"
              class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs
                     rounded-lg font-medium transition-colors">
              View Ticket
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

function viewTicket(pnr) {
  window.location.href = `confirmation.html?pnr=${pnr}`;
}

function filterBookings(filter) {
  // Update tab UI
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.classList.toggle('bg-indigo-600',   tab.dataset.filter === filter);
    tab.classList.toggle('text-white',       tab.dataset.filter === filter);
    tab.classList.toggle('text-gray-500',    tab.dataset.filter !== filter);
    tab.classList.toggle('dark:text-gray-400', tab.dataset.filter !== filter);
  });
  renderBookingsList(filter);
}

// ─── PNR STATUS PAGE ─────────────────────────────────────────
function initPNRPage() {
  buildNavbar('pnr');
}

function checkPNRStatus() {
  const pnrInput = document.getElementById('pnrInput');
  if (!pnrInput) return;
  const pnr = pnrInput.value.trim().toUpperCase();

  if (!pnr || pnr.length < 8) {
    showToast('Please enter a valid PNR number (e.g. TN48271635)', 'warning');
    return;
  }

  const resultEl = document.getElementById('pnrResult');
  if (resultEl) {
    resultEl.innerHTML = `
      <div class="flex items-center justify-center py-8 gap-3 text-indigo-600 dark:text-indigo-400">
        <svg class="animate-spin w-6 h-6" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"
                  stroke-dasharray="15 50"/>
        </svg>
        <span class="font-medium">Fetching PNR Status...</span>
      </div>`;
    resultEl.classList.remove('hidden');
  }

  setTimeout(() => {
    const booking = findBookingByPNR(pnr);
    if (!booking) {
      if (resultEl) resultEl.innerHTML = `
        <div class="text-center py-8">
          <div class="text-5xl mb-3">🔍</div>
          <p class="font-bold text-gray-800 dark:text-white text-lg">PNR Not Found</p>
          <p class="text-gray-500 dark:text-gray-400 text-sm mt-1">No booking found for PNR: <strong>${pnr}</strong></p>
          <p class="text-xs text-gray-400 mt-2">
            Try: <button onclick="document.getElementById('pnrInput').value='TN48271635'; checkPNRStatus()"
              class="text-indigo-500 hover:underline font-mono">TN48271635</button>
          </p>
        </div>`;
      return;
    }

    if (resultEl) resultEl.innerHTML = buildPNRResult(booking);
  }, 1200);
}

function buildPNRResult(booking) {
  const statusColor = booking.status === 'CONFIRMED'
    ? 'from-emerald-500 to-teal-600'
    : 'from-red-500 to-red-600';

  const passengerRows = (booking.passengers || []).map(p => `
    <tr class="border-t border-gray-100 dark:border-gray-700">
      <td class="py-2.5 text-sm font-medium text-gray-800 dark:text-white">${p.name}</td>
      <td class="py-2.5 text-sm text-gray-500 dark:text-gray-400 text-center">${p.age} / ${p.gender[0]}</td>
      <td class="py-2.5 text-center">
        <span class="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400
                     rounded-full text-xs font-bold">CNF</span>
      </td>
      <td class="py-2.5 text-sm font-mono text-indigo-600 dark:text-indigo-400 text-center">${p.seat}</td>
    </tr>`).join('');

  return `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100
                dark:border-gray-700 overflow-hidden">
      <!-- PNR Header -->
      <div class="bg-gradient-to-r ${statusColor} text-white p-5">
        <div class="flex items-center justify-between mb-1">
          <span class="text-sm font-medium opacity-90">PNR Status</span>
          <span class="px-3 py-1 bg-white/20 rounded-full text-sm font-bold">✓ ${booking.status}</span>
        </div>
        <p class="text-2xl font-bold font-mono tracking-widest">${booking.pnr}</p>
      </div>

      <div class="p-5">
        <!-- Train Info -->
        <div class="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-gray-700 mb-4">
          <div class="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center">🚂</div>
          <div class="flex-1">
            <p class="font-bold text-gray-900 dark:text-white">${booking.trainName}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400">#${booking.trainNumber}</p>
          </div>
          <div class="text-right">
            <p class="text-xs text-gray-400 dark:text-gray-500">${booking.className || booking.cls}</p>
            <p class="font-bold text-indigo-700 dark:text-indigo-400">₹${booking.fare?.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <!-- Journey -->
        <div class="flex items-center gap-3 mb-4">
          <div class="text-center min-w-[60px]">
            <p class="text-xl font-bold text-gray-900 dark:text-white">${booking.departure}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${booking.fromCity}</p>
          </div>
          <div class="flex-1 flex flex-col items-center">
            <p class="text-xs text-gray-400 mb-0.5">${booking.duration}</p>
            <div class="w-full flex items-center">
              <div class="flex-1 h-px bg-indigo-200 dark:bg-indigo-700"></div>
              <span class="mx-1 text-sm">🚆</span>
              <div class="flex-1 h-px bg-indigo-200 dark:bg-indigo-700"></div>
            </div>
            <p class="text-xs text-indigo-500 mt-0.5">${formatDateShort(booking.date)}</p>
          </div>
          <div class="text-center min-w-[60px]">
            <p class="text-xl font-bold text-gray-900 dark:text-white">${booking.arrival}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${booking.toCity}</p>
          </div>
        </div>

        <!-- Passengers -->
        <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Passengers</p>
        <table class="w-full">
          <thead>
            <tr class="text-xs text-gray-400 uppercase tracking-wide">
              <th class="text-left pb-2">Name</th>
              <th class="text-center pb-2">Age/Sex</th>
              <th class="text-center pb-2">Status</th>
              <th class="text-center pb-2">Seat</th>
            </tr>
          </thead>
          <tbody>${passengerRows}</tbody>
        </table>

        <button onclick="viewTicket('${booking.pnr}')"
          class="w-full mt-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white
                 rounded-xl font-semibold transition-colors text-sm">
          View Full E-Ticket
        </button>
      </div>
    </div>`;
}

// ─── HOME PAGE ────────────────────────────────────────────────
function initHomePage() {
  buildNavbar('home');
  populateStationDropdowns();
  renderPopularRoutes();

  // Set min date for travel date
  const dateInput = document.getElementById('travelDate');
  if (dateInput) {
    dateInput.min = minBookingDate();
    dateInput.value = minBookingDate();
  }

  // Swap button
  const swapBtn = document.getElementById('swapStations');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const from = document.getElementById('fromStation');
      const to   = document.getElementById('toStation');
      if (from && to) {
        const tmp  = from.value;
        from.value = to.value;
        to.value   = tmp;
        from.dispatchEvent(new Event('change'));
        swapBtn.style.transform = 'rotate(180deg)';
        setTimeout(() => swapBtn.style.transform = 'rotate(0deg)', 300);
      }
    });
  }
}

function populateStationDropdowns() {
  const fromSel = document.getElementById('fromStation');
  const toSel   = document.getElementById('toStation');
  if (!fromSel || !toSel) return;

  const options = STATIONS.map(s =>
    `<option value="${s.code}">${s.city} - ${s.name} (${s.code})</option>`
  ).join('');

  fromSel.innerHTML = `<option value="">Select departure station</option>` + options;
  toSel.innerHTML   = `<option value="">Select arrival station</option>`   + options;

  // Default: Chennai → Madurai
  fromSel.value = 'MAS';
  toSel.value   = 'MDU';
}

function renderPopularRoutes() {
  const container = document.getElementById('popularRoutes');
  if (!container) return;
  container.innerHTML = POPULAR_ROUTES.map(route => `
    <button onclick="quickSearch('${route.from}','${route.to}')"
      class="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-2xl px-4 py-3
             shadow-sm border border-gray-100 dark:border-gray-700
             hover:border-indigo-400 hover:shadow-md transition-all duration-200
             text-left group w-full sm:w-auto">
      <span class="text-2xl">${route.emoji}</span>
      <div>
        <p class="font-bold text-gray-800 dark:text-white text-sm group-hover:text-indigo-600
                  dark:group-hover:text-indigo-400 transition-colors">
          ${route.fromCity} → ${route.toCity}
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400">~${route.duration}</p>
      </div>
    </button>`).join('');
}

function quickSearch(fromCode, toCode) {
  const fromSel = document.getElementById('fromStation');
  const toSel   = document.getElementById('toStation');
  if (fromSel) fromSel.value = fromCode;
  if (toSel)   toSel.value   = toCode;
  showToast(`Route set: ${getStation(fromCode).city} → ${getStation(toCode).city}`, 'success', 1500);
  document.getElementById('fromStation')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function searchTrains() {
  const from  = document.getElementById('fromStation')?.value;
  const to    = document.getElementById('toStation')?.value;
  const date  = document.getElementById('travelDate')?.value;

  if (!from) { showToast('Please select departure station', 'warning'); return; }
  if (!to)   { showToast('Please select arrival station',   'warning'); return; }
  if (from === to) { showToast('Departure and arrival cannot be the same', 'error'); return; }
  if (!date) { showToast('Please select travel date', 'warning'); return; }

  const trains = filterTrains(from, to);
  if (trains.length === 0) {
    showToast(`No trains found for ${getStation(from).city} → ${getStation(to).city}`, 'error');
    return;
  }

  showLoading('Searching trains...');
  setTimeout(() => {
    window.location.href = `search.html?from=${from}&to=${to}&date=${date}`;
  }, 600);
}

// ─── AUTO-INIT BASED ON PAGE ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';

  if (page === 'index.html' || page === '' || page === '/') {
    initHomePage();
  } else if (page === 'search.html') {
    initSearchPage();
  } else if (page === 'seat.html') {
    initSeatPage();
  } else if (page === 'booking.html') {
    initBookingPage();
  } else if (page === 'payment.html') {
    initPaymentPage();
  } else if (page === 'confirmation.html') {
    initConfirmationPage();
  } else if (page === 'mybookings.html') {
    initMyBookingsPage();
  } else if (page === 'pnr.html') {
    initPNRPage();
  }
});
