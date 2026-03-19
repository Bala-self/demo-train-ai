// ============================================================
// data.js — Mock Data for TN Rail Booking System
// Tamil Nadu Train Routes, Stations, and Seat Structures
// ============================================================

// ─── STATIONS ───────────────────────────────────────────────
const STATIONS = [
  { code: 'MAS', name: 'Chennai Central',       city: 'Chennai',      zone: 'SR' },
  { code: 'MS',  name: 'Chennai Egmore',         city: 'Chennai',      zone: 'SR' },
  { code: 'MDU', name: 'Madurai Junction',       city: 'Madurai',      zone: 'SR' },
  { code: 'CBE', name: 'Coimbatore Junction',    city: 'Coimbatore',   zone: 'SR' },
  { code: 'TPJ', name: 'Trichy Junction',        city: 'Trichy',       zone: 'SR' },
  { code: 'SA',  name: 'Salem Junction',         city: 'Salem',        zone: 'SR' },
  { code: 'ED',  name: 'Erode Junction',         city: 'Erode',        zone: 'SR' },
  { code: 'TEN', name: 'Tirunelveli Junction',   city: 'Tirunelveli',  zone: 'SR' },
  { code: 'NCJ', name: 'Nagercoil Junction',     city: 'Nagercoil',    zone: 'SR' },
  { code: 'VM',  name: 'Villupuram Junction',    city: 'Villupuram',   zone: 'SR' },
  { code: 'PDY', name: 'Puducherry',             city: 'Puducherry',   zone: 'SR' },
  { code: 'KIK', name: 'Karaikudi Junction',     city: 'Karaikudi',    zone: 'SR' },
];

// ─── CLASS NAMES ─────────────────────────────────────────────
const CLASS_NAMES = {
  'SL' : 'Sleeper (SL)',
  '3A' : 'AC 3 Tier (3A)',
  '2A' : 'AC 2 Tier (2A)',
  '1A' : 'First AC (1A)',
  'CC' : 'AC Chair Car (CC)',
  'EC' : 'Executive Chair (EC)',
  '2S' : 'Second Sitting (2S)',
};

const CLASS_ICONS = {
  'SL' : '🛏️', '3A': '❄️', '2A': '❄️❄️', '1A': '👑',
  'CC' : '💺', 'EC': '✨', '2S': '🪑',
};

// ─── TRAIN TYPES ─────────────────────────────────────────────
const TRAIN_TYPE_COLORS = {
  'Rajdhani'  : 'bg-blue-100 text-blue-700',
  'Shatabdi'  : 'bg-purple-100 text-purple-700',
  'Duronto'   : 'bg-red-100 text-red-700',
  'Superfast' : 'bg-orange-100 text-orange-700',
  'Express'   : 'bg-green-100 text-green-700',
  'Passenger' : 'bg-gray-100 text-gray-700',
};

// ─── TRAINS LIST ─────────────────────────────────────────────
// 14 trains covering major Tamil Nadu routes
const TRAINS = [
  {
    id: 'TN001',
    number: '12635',
    name: 'Vaigai SF Express',
    nameTA: 'வைகை விரைவு எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'MDU',
    departure: '12:10', arrival: '20:05',
    duration: '7h 55m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A'],
    price: { SL: 285, '3A': 545, '2A': 785 },
    totalSeats:  { SL: 120, '3A': 64, '2A': 46 },
    bookedSeats: { SL: 45,  '3A': 20, '2A': 10 },
    rating: 4.2, type: 'Superfast',
    amenities: ['Pantry', 'Charging', 'Wifi'],
  },
  {
    id: 'TN002',
    number: '12637',
    name: 'Pandian SF Express',
    nameTA: 'பாண்டியன் விரைவு எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'MDU',
    departure: '21:00', arrival: '05:30',
    duration: '8h 30m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A','1A'],
    price: { SL: 310, '3A': 585, '2A': 845, '1A': 1450 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46, '1A': 18 },
    bookedSeats: { SL: 120, '3A': 60, '2A': 20, '1A': 5  },
    rating: 4.5, type: 'Superfast',
    amenities: ['Pantry', 'Charging', 'Wifi', 'Blanket'],
  },
  {
    id: 'TN003',
    number: '12671',
    name: 'Nilgiri Express',
    nameTA: 'நீலகிரி எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'CBE',
    departure: '21:15', arrival: '07:10',
    duration: '9h 55m',
    daysOfWeek: [0,2,4,6],
    classes: ['SL','3A','2A'],
    price: { SL: 325, '3A': 615, '2A': 895 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46 },
    bookedSeats: { SL: 80,  '3A': 30, '2A': 15 },
    rating: 4.0, type: 'Express',
    amenities: ['Pantry', 'Charging'],
  },
  {
    id: 'TN004',
    number: '12673',
    name: 'Cheran SF Express',
    nameTA: 'சேரன் விரைவு எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'CBE',
    departure: '22:00', arrival: '06:45',
    duration: '8h 45m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A','1A'],
    price: { SL: 340, '3A': 640, '2A': 935, '1A': 1580 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46, '1A': 18 },
    bookedSeats: { SL: 150, '3A': 75, '2A': 35, '1A': 10 },
    rating: 4.6, type: 'Superfast',
    amenities: ['Pantry', 'Charging', 'Wifi', 'Blanket'],
  },
  {
    id: 'TN005',
    number: '12675',
    name: 'Kovai SF Express',
    nameTA: 'கோவை விரைவு எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'CBE',
    departure: '15:05', arrival: '23:30',
    duration: '8h 25m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['CC','2S'],
    price: { CC: 620, '2S': 205 },
    totalSeats:  { CC: 280, '2S': 420 },
    bookedSeats: { CC: 120, '2S': 200 },
    rating: 4.3, type: 'Superfast',
    amenities: ['Pantry', 'Charging'],
  },
  {
    id: 'TN006',
    number: '16179',
    name: 'Mannai Express',
    nameTA: 'மன்னை எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'TEN',
    departure: '07:45', arrival: '20:15',
    duration: '12h 30m',
    daysOfWeek: [1,3,5],
    classes: ['SL','3A'],
    price: { SL: 370, '3A': 695 },
    totalSeats:  { SL: 180, '3A': 64 },
    bookedSeats: { SL: 60,  '3A': 25 },
    rating: 3.8, type: 'Express',
    amenities: ['Pantry'],
  },
  {
    id: 'TN007',
    number: '12082',
    name: 'Jan Shatabdi Express',
    nameTA: 'ஜன் சதாப்தி எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'CBE',
    departure: '06:10', arrival: '13:30',
    duration: '7h 20m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['CC','2S'],
    price: { CC: 685, '2S': 225 },
    totalSeats:  { CC: 350, '2S': 500 },
    bookedSeats: { CC: 200, '2S': 350 },
    rating: 4.7, type: 'Shatabdi',
    amenities: ['Pantry', 'Charging', 'Wifi'],
  },
  {
    id: 'TN008',
    number: '16127',
    name: 'Guruvayur Express',
    nameTA: 'குருவாயூர் எக்ஸ்பிரஸ்',
    from: 'MS', to: 'MDU',
    departure: '07:15', arrival: '13:30',
    duration: '6h 15m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A'],
    price: { SL: 265, '3A': 510, '2A': 740 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46 },
    bookedSeats: { SL: 100, '3A': 45, '2A': 20 },
    rating: 4.1, type: 'Express',
    amenities: ['Pantry', 'Charging'],
  },
  {
    id: 'TN009',
    number: '12083',
    name: 'Coimbatore Shatabdi',
    nameTA: 'கோயம்புத்தூர் சதாப்தி',
    from: 'MAS', to: 'CBE',
    departure: '06:00', arrival: '12:00',
    duration: '6h 00m',
    daysOfWeek: [1,2,3,4,5,6],
    classes: ['EC','CC'],
    price: { EC: 1450, CC: 785 },
    totalSeats:  { EC: 56,  CC: 350 },
    bookedSeats: { EC: 20,  CC: 180 },
    rating: 4.8, type: 'Shatabdi',
    amenities: ['Meals', 'Charging', 'Wifi', 'Blanket'],
  },
  {
    id: 'TN010',
    number: '16609',
    name: 'Nagercoil Express',
    nameTA: 'நாகர்கோவில் எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'NCJ',
    departure: '18:30', arrival: '08:45',
    duration: '14h 15m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A'],
    price: { SL: 415, '3A': 785, '2A': 1145 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46 },
    bookedSeats: { SL: 120, '3A': 50, '2A': 25 },
    rating: 4.2, type: 'Express',
    amenities: ['Pantry', 'Charging'],
  },
  {
    id: 'TN011',
    number: '12241',
    name: 'Chennai Duronto',
    nameTA: 'சென்னை துரோண்டோ',
    from: 'MAS', to: 'CBE',
    departure: '23:30', arrival: '06:00',
    duration: '6h 30m',
    daysOfWeek: [2,5],
    classes: ['SL','3A','2A','1A'],
    price: { SL: 385, '3A': 725, '2A': 1065, '1A': 1785 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46, '1A': 18 },
    bookedSeats: { SL: 90,  '3A': 40, '2A': 15, '1A': 5  },
    rating: 4.4, type: 'Duronto',
    amenities: ['Meals', 'Charging', 'Wifi', 'Blanket'],
  },
  {
    id: 'TN012',
    number: '16860',
    name: 'Trichy Express',
    nameTA: 'திருச்சி எக்ஸ்பிரஸ்',
    from: 'MS', to: 'TPJ',
    departure: '22:10', arrival: '04:30',
    duration: '6h 20m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A'],
    price: { SL: 235, '3A': 445 },
    totalSeats:  { SL: 180, '3A': 96 },
    bookedSeats: { SL: 80,  '3A': 35 },
    rating: 3.9, type: 'Express',
    amenities: ['Pantry'],
  },
  {
    id: 'TN013',
    number: '12243',
    name: 'Shatabdi Express',
    nameTA: 'சதாப்தி எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'TPJ',
    departure: '07:00', arrival: '12:30',
    duration: '5h 30m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['CC','EC'],
    price: { CC: 585, EC: 1085 },
    totalSeats:  { CC: 350, EC: 56  },
    bookedSeats: { CC: 150, EC: 25  },
    rating: 4.5, type: 'Shatabdi',
    amenities: ['Meals', 'Charging', 'Wifi'],
  },
  {
    id: 'TN014',
    number: '16721',
    name: 'Salem Express',
    nameTA: 'சேலம் எக்ஸ்பிரஸ்',
    from: 'MAS', to: 'SA',
    departure: '10:15', arrival: '16:40',
    duration: '6h 25m',
    daysOfWeek: [0,1,2,3,4,5,6],
    classes: ['SL','3A','2A'],
    price: { SL: 255, '3A': 485, '2A': 705 },
    totalSeats:  { SL: 180, '3A': 96, '2A': 46 },
    bookedSeats: { SL: 70,  '3A': 30, '2A': 10 },
    rating: 4.0, type: 'Express',
    amenities: ['Pantry', 'Charging'],
  },
];

// ─── POPULAR ROUTES ───────────────────────────────────────────
const POPULAR_ROUTES = [
  { from: 'MAS', to: 'MDU', fromCity: 'Chennai',       toCity: 'Madurai',      duration: '7h 55m', emoji: '🕌' },
  { from: 'MAS', to: 'CBE', fromCity: 'Chennai',       toCity: 'Coimbatore',   duration: '8h 25m', emoji: '🏔️' },
  { from: 'MAS', to: 'TPJ', fromCity: 'Chennai',       toCity: 'Trichy',       duration: '5h 30m', emoji: '🏛️' },
  { from: 'MAS', to: 'TEN', fromCity: 'Chennai',       toCity: 'Tirunelveli',  duration: '12h 30m',emoji: '🌴' },
  { from: 'MAS', to: 'SA',  fromCity: 'Chennai',       toCity: 'Salem',        duration: '6h 25m', emoji: '⛰️' },
  { from: 'MS',  to: 'MDU', fromCity: 'Chennai Egmore',toCity: 'Madurai',      duration: '6h 15m', emoji: '🛕' },
];

// ─── SEAT GENERATION ─────────────────────────────────────────
// Berth positions for Sleeper/AC coaches (Indian Railway layout)
const BERTH_POSITIONS = {
  SL:  ['LB','MB','UB','LB','MB','UB','SL','SU'],  // 8 berths per bay
  '3A':['LB','MB','UB','LB','MB','UB','SL','SU'],
  '2A':['LB','UB','LB','UB','SL','SU'],
  '1A':['LB','UB','LB','UB'],
  CC:  ['W','M','A','W','M'],                        // Chair car window/middle/aisle
  EC:  ['W','A','W','A'],
  '2S':['W','M','A','W','M','A'],
};

const BERTH_FULL = {
  LB:'Lower Berth', MB:'Middle Berth', UB:'Upper Berth',
  SL:'Side Lower',  SU:'Side Upper',
  W:'Window', M:'Middle', A:'Aisle',
};

/**
 * Generate seat map for a given coach
 * @param {number} total     - total seats in coach
 * @param {number} booked    - how many to pre-mark as booked
 * @param {string} cls       - class code for berth layout
 * @returns {Array} array of seat objects
 */
function generateSeats(total, booked, cls = 'SL') {
  const seats = [];
  const berthPattern = BERTH_POSITIONS[cls] || BERTH_POSITIONS['SL'];
  const patternLen   = berthPattern.length;

  // Deterministically mark some seats as booked (use modulo spread)
  const bookedSet = new Set();
  const step = total / (booked || 1);
  for (let i = 0; i < booked && i < total; i++) {
    bookedSet.add(Math.floor(i * step) % total);
  }

  for (let i = 0; i < total; i++) {
    seats.push({
      number  : i + 1,
      label   : `${i + 1}`,
      berth   : BERTH_FULL[berthPattern[i % patternLen]] || 'Seat',
      berthCode: berthPattern[i % patternLen],
      status  : bookedSet.has(i) ? 'booked' : 'available',
    });
  }
  return seats;
}

/**
 * Get available seat count for a train + class
 */
function getAvailableCount(train, cls) {
  return (train.totalSeats[cls] || 0) - (train.bookedSeats[cls] || 0);
}

/**
 * Get train by ID
 */
function getTrainById(id) {
  return TRAINS.find(t => t.id === id) || null;
}

/**
 * Get station by code
 */
function getStation(code) {
  return STATIONS.find(s => s.code === code) || { code, name: code, city: code };
}

/**
 * Filter trains by from/to codes
 */
function filterTrains(fromCode, toCode) {
  return TRAINS.filter(t => t.from === fromCode && t.to === toCode);
}

// ─── DAYS ─────────────────────────────────────────────────────
const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ─── SAMPLE PNR BOOKINGS (pre-seeded for demo) ────────────────
// These allow PNR lookup to work right away without booking first
const SEED_BOOKINGS = [
  {
    pnr: 'TN48271635',
    trainId: 'TN001',
    trainNumber: '12635',
    trainName: 'Vaigai SF Express',
    from: 'MAS', to: 'MDU',
    fromCity: 'Chennai', toCity: 'Madurai',
    date: '2025-08-20',
    cls: 'SL',
    departure: '12:10', arrival: '20:05', duration: '7h 55m',
    passengers: [
      { name: 'Arjun Kumar',  age: 28, gender: 'Male',   seat: 'S1/12', berth: 'Lower Berth' },
      { name: 'Priya Devi',   age: 25, gender: 'Female', seat: 'S1/13', berth: 'Middle Berth' },
    ],
    fare: 570,
    status: 'CONFIRMED',
    bookedAt: '2025-08-10T14:30:00Z',
  },
  {
    pnr: 'TN93741822',
    trainId: 'TN009',
    trainNumber: '12083',
    trainName: 'Coimbatore Shatabdi',
    from: 'MAS', to: 'CBE',
    fromCity: 'Chennai', toCity: 'Coimbatore',
    date: '2025-08-25',
    cls: 'CC',
    departure: '06:00', arrival: '12:00', duration: '6h 00m',
    passengers: [
      { name: 'Suresh Babu', age: 42, gender: 'Male', seat: 'C1/07', berth: 'Window' },
    ],
    fare: 785,
    status: 'CONFIRMED',
    bookedAt: '2025-08-11T09:00:00Z',
  },
];
