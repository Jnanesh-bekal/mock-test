// Goteshwaraie — Core Application Engine & Three.js 3D NISM Workbook Showcase
// Combines the 3D Interactive Book Showcase with the full NISM Mock Test Simulator
import { mountSunsetMeadow } from './sunset-meadow.js';

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3000/api'
  : '/api';

const STORAGE_KEY = 'examforge_user_state_v2';

// -------------------------------------------------------------
// User Progress & LocalStorage
// -------------------------------------------------------------
function getUserStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.warn('Storage read failed', e);
  }
  return {
    completedSets: {
      1: { score: 78, correct: 78, wrong: 22, total: 100, date: '2026-09-24' }
    },
    bookmarks: [],
    telemetry: {
      accuracy: 72,
      testsCompleted: 6,
      weakTopic: 'Probability & Distributions',
      weeklyGain: 8.4
    }
  };
}

function saveUserStorage(storage) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch (e) {
    console.warn('Storage write failed', e);
  }
}

// -------------------------------------------------------------
// Global Application State
// -------------------------------------------------------------
const currentState = {
  view: 'home',
  currentCategory: 'SORM',
  selectedSet: null,
  activeFilter: 'all',
  questions: [],
  currentQuestion: 0,
  answers: [],
  timeRemaining: 7200,
  timerInterval: null,
  practiceMode: false,
  visibleSolutions: {},
  testResults: null,
  resultFilter: 'all',
  modalOpen: null,
  userStorage: getUserStorage(),
  searchResults: []
};
window.currentState = currentState;

// -------------------------------------------------------------
// NISM 6 Certifications Registry (from final design)
// -------------------------------------------------------------
const SERIES_CONFIGS = [
  {
    id: 'ra',
    categoryCode: 'RA',
    alias: ['RA', 'ra'],
    seriesBadge: 'NISM SERIES XV',
    roman: 'XV',
    shortSeries: 'Series XV',
    title: 'Research Analyst',
    fullTitle: 'Research Analyst Certification Examination',
    subtitle: 'Mandatory standard for persons associated with research reporting, securities analysis, and equity research houses.',
    themeColor: '#52131c',
    accentYellow: '#d97706',
    topTint: '#f4e2e2',
    badgeClass: 'bg-red-900/40 text-red-200 border-red-700/40',
    haloClass: 'from-red-600/30 to-rose-900/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXSQasJbzID6QcizppEj_Q968YnofpUbpo8fPXh5hqvfmU_p1a1fBCxgnAtUSikPWHoiS8uxEQ4aUGHUR7YE4r25-k-M6lbHelh9lsABwxmDvtdclvTrqvjF3-nytzeNmvogUE25mHruI0TE1hPp7ZyffpALmDDuXJB1NenqsE_-cviFINZcj3u6TO9Ns87gcDB-fND5rdt143Cu4Okeopv0NmOQdqSVnGMieq0GOtWMfnP-hGiqFpmA',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Equips analysts with fundamental analysis, economic indicators, financial statement modeling, DCF valuations, technical analysis basics, and SEBI (Research Analyst) Regulations Code of Conduct.'
  },
  {
    id: 'sorm',
    categoryCode: 'SORM',
    alias: ['SORM', 'sorm'],
    seriesBadge: 'NISM SERIES VII',
    roman: 'VII',
    shortSeries: 'Series VII',
    title: 'Securities Operations\nand Risk Management',
    fullTitle: 'Securities Operations and Risk Management',
    subtitle: 'Essential qualification for stock broking operations, compliance, risk management, and clearing personnel.',
    themeColor: '#926107',
    accentYellow: '#d97706',
    topTint: '#fef1cf',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    haloClass: 'from-amber-500/30 to-yellow-600/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDUauQl2Ajg2jlLckPaE9wcexVMxpHH12CSQhcF0P_d_lTX3JSUVBWX3QWfOG7y9GzQZn-RhC8ARL70nxhzwLPM5QdzzC1SLbMIkCGQBM_EJrxfeMF-EfyClYLxphH-sytZl7NxQbT1_Ln0zNPsm-pMWP2yXnhr4wuwO8dh-DJt1AIBPe43TmHcvPX6gYjy3IJAaAwQ8mpCKYDBbi2IS5vm4veinq4kp1nyyUbk2-ajhdf2Lnq4MnLo3g',
    passScore: '50%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Comprehensive syllabus spanning the complete trade lifecycle, trade clearing and settlement procedures, margining mechanisms, investor redressal systems, exchange surveillance, and regulatory inspections.'
  },
  {
    id: 'mfd',
    categoryCode: 'MFD',
    alias: ['MFD', 'mfd'],
    seriesBadge: 'NISM SERIES V-A',
    roman: 'V-A',
    shortSeries: 'Series V-A',
    title: 'Mutual Fund\nDistributors',
    fullTitle: 'Mutual Fund Distributors Certification',
    subtitle: 'Mandatory credential for individual distributors and professionals marketing mutual fund products.',
    themeColor: '#631024',
    accentYellow: '#d97706',
    topTint: '#fcebed',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    haloClass: 'from-rose-500/30 to-pink-600/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuj0j0_xu5cwsG4GRPRDAl-ngAJppDGxv-zEMPl6IT4fJu0pst9VOmOxrtAoV0oKoFXkeNIYrrS8ZJTeDeaqzf2SK8Dd7lRWjShp9j3YzEcyjgNzScKmH3C0fQTVNhx14JTgmHOGXxytHzkBHOClLkF0PPqjGstV6z4czZy6uKPkJlLjNw3RTmV-KYi46E1myb-JHnwLNybGlE2qjFl7eclARQcywwHJgZUvXp7jogODKGUaBd9WHBCw',
    passScore: '50%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Covers mutual fund structure, scheme classifications, NAV computation, financial planning, legal & regulatory frameworks, distribution models, investor services, code of conduct, and taxation rules.'
  },
  {
    id: 'mb',
    categoryCode: 'MB',
    alias: ['MB', 'mb'],
    seriesBadge: 'NISM SERIES IX',
    roman: 'IX',
    shortSeries: 'Series IX',
    title: 'Merchant Banking',
    fullTitle: 'Merchant Banking Certification Examination',
    subtitle: 'Required credential for merchant banking professionals, investment banking executives, and capital market arrangers.',
    themeColor: '#12522a',
    accentYellow: '#d97706',
    topTint: '#d5f5e0',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    haloClass: 'from-emerald-500/30 to-teal-700/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7d8JSwRd1gh2fhqVdq-QRw7Yo6FnbYB2i0KsioG4JuPEDDdPcv11DIWIH9h1LBDHBWJLkokLa8eo1ETC_e6IWspJnLQ_M6V06gB1DiqPOsRtZ88rus_5pztyyzGyCvtB6IrWQyQC_PXq4Cuv5qZ2r9TGNu2RVrUTmeX3RXgPUbTcUKKESoQFp66SEgSepUbtjsQ5Eu-_Z4yPmhYKxLWXxxU4pkVAony4i7JrL_CMszoYUylR8JXq_tA',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Comprehensive understanding of IPOs, FPOs, Rights Issues, Open Offers, Delisting, Buyback of Securities, Takeover Regulations, Due Diligence protocols, and capital market documentation.'
  },
  {
    id: 'ia',
    categoryCode: 'IA',
    alias: ['IA (A&B)', 'IA', 'ia'],
    seriesBadge: 'NISM SERIES X-A',
    roman: 'X-A',
    shortSeries: 'Series X-A',
    title: 'Investment\nAdviser (Level 1)',
    fullTitle: 'Investment Adviser (Level 1) Certification',
    subtitle: 'Core certification for Registered Investment Advisers (RIAs) providing personal financial planning and wealth advisory.',
    themeColor: '#6e144e',
    accentYellow: '#d97706',
    topTint: '#f5e0f9',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
    haloClass: 'from-fuchsia-500/30 to-pink-700/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDjVJKMcbtEck0Fus8zLXco2r3JDJXLmee5NzCSwh1ThcUOhyRbPv7j8CG--PD7u8ldId370YORxhgSiG877WqiinjofcGOcBDYSHwrD1vw3-wx6og07zL6YwdGmyGKFjLC_tjBMRnHF4uUT8zzmmVj9ZM1NnoskR_GVsgnDt38odyH5w2x1JR1cj-FMySgnOjsmTlufYYxZgaw0w3ydEWF2RlvhW6ZeUeNFBKv2_pjQKCrconDQBS9nw',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Detailed curriculum covering personal financial planning, time value of money, insurance & retirement strategies, portfolio construction, tax regulations, and SEBI (Investment Advisers) Regulations compliance.'
  },
  {
    id: 'ed',
    categoryCode: 'EQ',
    alias: ['ED', 'ed', 'EQ', 'eq'],
    seriesBadge: 'NISM SERIES VIII',
    roman: 'VIII',
    shortSeries: 'Series VIII',
    title: 'Equity\nDerivatives',
    fullTitle: 'Equity Derivatives Certification Examination',
    subtitle: 'Mandatory SEBI qualification for approved users, salespersons, and derivative desk dealers across exchanges.',
    themeColor: '#301046',
    accentYellow: '#d97706',
    topTint: '#ecdefa',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    haloClass: 'from-purple-600/30 to-indigo-800/20',
    imageSrc: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDLMpksZpe2fgfT9WoDj9oPLwSIwGEZG_ay_dOexgYK3ZG5SPr5weyHjsYwsnHkpm0jcMAvhMo2gcZJfkejpvT01ia3qM9R6V5GhPvcrKQhQ4D38EeHOIdJwKncVhB7j4yX8_xfRae5FRWXxp6XLCvI8etSDJ7VXGloPirW9wsMN3lQxsX-01X4zHpoB5HGILfO6O4S52ixwDLsG79aqtgz6D9bPB_h28o9jM6sC_vOjMub6rjI5xc43g',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Covers Index & Stock Futures, Options payoffs, Greek parameters (Delta, Gamma, Vega, Theta), hedging and arbitrage strategies, clearing mechanics, SPAN margining, and derivative accounting.'
  },
  {
    id: 'cd',
    categoryCode: 'CD',
    alias: ['CD', 'cd'],
    seriesBadge: 'NISM SERIES XVI',
    roman: 'XVI',
    shortSeries: 'Series XVI',
    title: 'Commodity\nDerivatives',
    fullTitle: 'Commodity Derivatives Certification Examination',
    subtitle: 'Covers commodity futures, cost-of-carry pricing, commodity options, hedging, warehouse delivery, and clearing regulations.',
    themeColor: '#7c4a03',
    accentYellow: '#d97706',
    topTint: '#fef3c7',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    haloClass: 'from-amber-600/30 to-yellow-800/20',
    imageSrc: '/covers/commodity-derivatives.jpg',
    fallbackImageSrc: '/covers/commodity-derivatives.jpg',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Comprehensive preparation for NISM Series XVI covering bullion, energy, and agro commodity markets, spot-futures arbitrage, Greeks, warehouse receipts, and delivery settlement.'
  },
  {
    id: 'ia2',
    categoryCode: 'IA2',
    alias: ['IA2', 'ia2'],
    seriesBadge: 'NISM SERIES X-B',
    roman: 'X-B',
    shortSeries: 'Series X-B',
    title: 'Investment\nAdviser (Level 2)',
    fullTitle: 'Investment Adviser (Level 2) Certification',
    subtitle: 'Advanced wealth management, estate planning, retirement modeling, behavioral finance, and direct/indirect taxation.',
    themeColor: '#581c87',
    accentYellow: '#d97706',
    topTint: '#f3e8ff',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    haloClass: 'from-purple-600/30 to-fuchsia-800/20',
    imageSrc: '/covers/investment-adviser-l2.jpg',
    fallbackImageSrc: '/covers/investment-adviser-l2.jpg',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Covers advanced risk & insurance analysis, HUF & trust estate planning, retirement corpus calculations, behavioral biases, and comprehensive Indian tax rules for RIAs.'
  },
  {
    id: 'cur',
    categoryCode: 'CUR',
    alias: ['CUR', 'cur'],
    seriesBadge: 'NISM SERIES I',
    roman: 'I',
    shortSeries: 'Series I',
    title: 'Currency\nDerivatives',
    fullTitle: 'Currency Derivatives Certification Examination',
    subtitle: 'Foreign exchange markets, currency futures and options, interest rate parity, and RBI/SEBI FX regulations.',
    themeColor: '#0e7490',
    accentYellow: '#d97706',
    topTint: '#cffafe',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    haloClass: 'from-cyan-600/30 to-teal-800/20',
    imageSrc: '/covers/currency-derivatives.jpg',
    fallbackImageSrc: '/covers/currency-derivatives.jpg',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Focuses on exchange rate quotation conventions, covered/uncovered interest rate parity, currency futures and options hedging, clearing, and regulatory compliance.'
  },
  {
    id: 'ird',
    categoryCode: 'IRD',
    alias: ['IRD', 'ird'],
    seriesBadge: 'NISM SERIES IV',
    roman: 'IV',
    shortSeries: 'Series IV',
    title: 'Interest Rate\nDerivatives',
    fullTitle: 'Interest Rate Derivatives Certification Examination',
    subtitle: 'Fixed-income mathematics, yield curves, exchange-traded Interest Rate Futures (IRF), and interest rate swaps.',
    themeColor: '#1e3a8a',
    accentYellow: '#d97706',
    topTint: '#dbeafe',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    haloClass: 'from-blue-600/30 to-indigo-800/20',
    imageSrc: '/covers/interest-rate-derivatives.webp',
    fallbackImageSrc: '/covers/interest-rate-derivatives.webp',
    passScore: '60%',
    questions: '100 MCQs',
    duration: '120 Mins',
    negative: '25%',
    desc: 'Covers bond pricing, duration, convexity, conversion factors, cheapest-to-deliver (CTD) bonds, IRF hedging, and RBI/SEBI interest rate derivatives guidelines.'
  }
];
window.SERIES_CONFIGS = SERIES_CONFIGS;

// -------------------------------------------------------------
// Utilities & Helpers
// -------------------------------------------------------------
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showToast(message) {
  const existing = document.getElementById('goteshwarai-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'goteshwarai-toast';
  toast.className = 'fixed bottom-6 right-6 z-[60] px-4 py-3 rounded-xl bg-surfaceContainer/95 border border-primary/30 text-onSurface text-xs font-mono shadow-2xl backdrop-blur-xl flex items-center gap-2.5';
  toast.innerHTML = `<span class="w-2 h-2 rounded-full bg-tertiary"></span><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity 250ms ease';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 260);
  }, 2600);
}

// -------------------------------------------------------------
// View Switching Between 3D Hero (#stage) & Subpages (#app)
// -------------------------------------------------------------
let threeAnimActive = false;
let resetAnimClock = null;
let sunsetMeadowInstance = null;
let sunsetTimeMode = 'flow';

function ensureSunsetMeadow() {
  const bg = document.getElementById('sunset-meadow-bg');
  const scrim = document.getElementById('sunset-meadow-scrim');
  if (bg) {
    bg.classList.remove('hidden');
    if (!sunsetMeadowInstance) {
      sunsetMeadowInstance = mountSunsetMeadow(bg, sunsetTimeMode);
    }
  }
  if (scrim) {
    if (currentState.view === 'test') {
      scrim.classList.remove('hidden');
    } else {
      scrim.classList.add('hidden');
    }
  }
}

function destroySunsetMeadow() {
  const bg = document.getElementById('sunset-meadow-bg');
  const scrim = document.getElementById('sunset-meadow-scrim');
  if (sunsetMeadowInstance) {
    sunsetMeadowInstance.destroy();
    sunsetMeadowInstance = null;
  }
  if (bg) bg.classList.add('hidden');
  if (scrim) scrim.classList.add('hidden');
}

function setSunsetTimeMode(mode) {
  sunsetTimeMode = mode;
  if (sunsetMeadowInstance) {
    sunsetMeadowInstance.setTimeMode(mode);
  }
  document.querySelectorAll('[data-sunset-mode-label]').forEach(el => {
    el.textContent = mode;
  });
  document.querySelectorAll('[data-sunset-mode-opt]').forEach(btn => {
    const isActive = btn.getAttribute('data-sunset-mode-opt') === mode;
    btn.className = `w-full flex items-center gap-2 px-3 py-2 text-xs transition-all cursor-pointer ${
      isActive
        ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/25 text-amber-200'
        : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;
  });
}
window.setSunsetTimeMode = setSunsetTimeMode;

function renderTimeModeDropdown() {
  const opts = [
    { id: 'day', label: 'Day', icon: 'fa-sun' },
    { id: 'night', label: 'Night', icon: 'fa-moon' },
    { id: 'afternoon', label: 'Afternoon', icon: 'fa-calendar' },
    { id: 'flow', label: 'Flow', icon: 'fa-water' },
  ];
  return `
    <div class="relative group">
      <button type="button"
              class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/85 hover:text-white hover:bg-white/20 transition-all text-xs font-medium cursor-pointer">
        <i class="fas fa-water text-[11px]"></i>
        <span data-sunset-mode-label class="capitalize">${sunsetTimeMode}</span>
      </button>
      <div class="absolute right-0 top-full mt-2 w-36 bg-slate-900/90 backdrop-blur-xl border border-white/25 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden z-50">
        ${opts.map(opt => `
          <button type="button"
                  data-sunset-mode-opt="${opt.id}"
                  onclick="setSunsetTimeMode('${opt.id}')"
                  class="w-full flex items-center gap-2 px-3 py-2 text-xs transition-all cursor-pointer ${
                    sunsetTimeMode === opt.id
                      ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/25 text-amber-200'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }">
            <i class="fas ${opt.icon} w-3.5 text-center"></i>
            <span>${opt.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function showHeroView() {
  currentState.view = 'home';
  destroySunsetMeadow();
  const stage = document.getElementById('stage');
  const appEl = document.getElementById('app');
  if (appEl) {
    appEl.classList.add('hidden');
    appEl.innerHTML = '';
  }
  if (stage) {
    stage.classList.remove('hidden');
  }
  document.documentElement.classList.add('hero-active');
  document.body.classList.add('hero-active');
  threeAnimActive = true;
  if (typeof resetAnimClock === 'function') resetAnimClock();
  renderHeroOverlayModal();
}

function showSubpageView(html) {
  closeHeroDropdowns();
  closeBookModal();
  threeAnimActive = false;
  ensureSunsetMeadow();

  const stage = document.getElementById('stage');
  const appEl = document.getElementById('app');
  const heroOverlay = document.getElementById('hero-overlay-modal');
  if (heroOverlay) heroOverlay.innerHTML = '';
  if (stage) stage.classList.add('hidden');
  document.documentElement.classList.remove('hero-active');
  document.body.classList.remove('hero-active');
  if (appEl) {
    appEl.classList.remove('hidden');
    appEl.innerHTML = html;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.showSubpageView = showSubpageView;

function renderHome() {
  if (currentState.timerInterval) {
    clearInterval(currentState.timerInterval);
    currentState.timerInterval = null;
  }
  showHeroView();
}
window.renderHome = renderHome;

// -------------------------------------------------------------
// Hero Navigation Dropdowns
// -------------------------------------------------------------
function closeHeroDropdowns() {
  const mocksDd = document.getElementById('hero-dropdown-mocks');
  const moreDd = document.getElementById('hero-dropdown-more');
  const mocksBtn = document.getElementById('nav-mocks-btn');
  const moreBtn = document.getElementById('nav-more-btn');
  if (mocksDd) mocksDd.classList.add('hidden');
  if (moreDd) moreDd.classList.add('hidden');
  if (mocksBtn) mocksBtn.classList.remove('nav-dropdown-open');
  if (moreBtn) moreBtn.classList.remove('nav-dropdown-open');
}
window.closeHeroDropdowns = closeHeroDropdowns;

function toggleHeroDropdown(which) {
  const mocksDd = document.getElementById('hero-dropdown-mocks');
  const moreDd = document.getElementById('hero-dropdown-more');
  const mocksBtn = document.getElementById('nav-mocks-btn');
  const moreBtn = document.getElementById('nav-more-btn');

  if (which === 'mocks') {
    const isHidden = mocksDd && mocksDd.classList.contains('hidden');
    closeHeroDropdowns();
    if (isHidden && mocksDd) {
      mocksDd.classList.remove('hidden');
      if (mocksBtn) mocksBtn.classList.add('nav-dropdown-open');
    }
  } else if (which === 'more') {
    const isHidden = moreDd && moreDd.classList.contains('hidden');
    closeHeroDropdowns();
    if (isHidden && moreDd) {
      moreDd.classList.remove('hidden');
      if (moreBtn) moreBtn.classList.add('nav-dropdown-open');
    }
  }
}
window.toggleHeroDropdown = toggleHeroDropdown;

document.addEventListener('click', (e) => {
  const nav = document.querySelector('#stage nav.hero-nav');
  if (nav && !nav.contains(e.target)) {
    closeHeroDropdowns();
  }
});

// -------------------------------------------------------------
// Data Fetching & Evaluation (Preserving Existing API & Fallbacks)
// -------------------------------------------------------------
async function fetchQuestions(setId) {
  try {
    let response = await fetch(`${API_BASE}/questions?setId=${setId}`);
    if (!response.ok) {
      response = await fetch(`${API_BASE}/questions/${setId}`);
    }
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {
    console.warn('API fetchQuestions error, falling back to static files', e);
  }

  let file = '/data/questions.json';
  if (currentState.currentCategory === 'EQ' || (setId >= 10 && setId <= 18)) {
    file = '/data/equity-derivatives-questions.json';
  } else if (currentState.currentCategory === 'RA' || (setId >= 19 && setId <= 27)) {
    file = '/data/research-analyst-questions.json';
  } else if (currentState.currentCategory === 'MB' || (setId >= 28 && setId <= 34)) {
    file = '/data/merchant-banking-questions.json';
  } else if (currentState.currentCategory === 'MFD' || (setId >= 35 && setId <= 43)) {
    file = '/data/mutual-funds-questions.json';
  } else if (currentState.currentCategory === 'IA' || (setId >= 44 && setId <= 49)) {
    file = '/data/investment-advisor-questions.json';
  } else if (currentState.currentCategory === 'CD' || (setId >= 50 && setId <= 53)) {
    file = '/data/commodity-derivatives-questions.json';
  } else if (currentState.currentCategory === 'IA2' || (setId >= 54 && setId <= 57)) {
    file = '/data/investment-adviser-l2-questions.json';
  } else if (currentState.currentCategory === 'CUR' || setId === 58) {
    file = '/data/currency-derivatives-questions.json';
  } else if (currentState.currentCategory === 'IRD' || setId === 59) {
    file = '/data/interest-rate-derivatives-questions.json';
  }

  try {
    const response = await fetch(file);
    const allQuestions = await response.json();
    const filtered = allQuestions.filter(q => q.setId === setId);
    return filtered.length > 0 ? filtered : allQuestions.slice(0, 100);
  } catch (fallbackError) {
    console.error('Error loading fallback questions:', fallbackError);
    return [];
  }
}

function buildTestResults(answers, totalCount, apiData = null) {
  const total = Number(totalCount) || (currentState.questions && currentState.questions.length) || (answers ? answers.length : 1);
  const answerMap = new Map();
  (answers || []).forEach(a => {
    if (a && a.questionId !== undefined) {
      answerMap.set(String(a.questionId), a.selectedAnswer);
    }
  });

  let correct = 0;
  let wrong = 0;

  const questionsList = (currentState.questions && currentState.questions.length > 0)
    ? currentState.questions
    : (apiData && apiData.results ? apiData.results : []);

  const detailedResults = questionsList.map((q, idx) => {
    const qId = String(q.id || q.questionId);
    const hasAnswered = answerMap.has(qId);
    const selected = hasAnswered ? answerMap.get(qId) : null;
    const isCorrect = hasAnswered && Number(selected) === Number(q.correctAnswer);
    const isUnanswered = !hasAnswered;

    if (hasAnswered) {
      if (isCorrect) correct++;
      else wrong++;
    }

    return {
      index: idx,
      questionId: qId,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      isCorrect,
      isUnanswered,
      questionText: q.question || q.questionText || `Question ${idx + 1}`,
      options: q.options || [],
      explanation: q.explanation || ''
    };
  });

  const unanswered = Math.max(0, total - (correct + wrong));
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    wrong,
    unanswered,
    percentage,
    results: detailedResults
  };
}

async function submitTest(answers, setId) {
  const totalQuestions = (currentState.questions && currentState.questions.length) || (answers ? answers.length : 0);
  const clientResults = buildTestResults(answers, totalQuestions);

  try {
    const response = await fetch(`${API_BASE}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers, setId, totalQuestions })
    });
    if (response.ok) {
      const data = await response.json();
      if (data && typeof data.correct === 'number' && (answers.length === 0 || (data.results && data.results.length > 0))) {
        return buildTestResults(answers, totalQuestions, data);
      }
    }
  } catch (e) {
    console.warn('API submission failed or offline, using robust client evaluation:', e);
  }

  return clientResults;
}

async function searchQuestions(query, setId = null) {
  try {
    let url = `${API_BASE}/questions?search=${encodeURIComponent(query)}`;
    if (setId) url += `&setId=${setId}`;
    const response = await fetch(url);
    if (response.ok) return await response.json();
  } catch (e) {
    console.warn('Backend search unavailable, running client search:', e);
  }

  let allQuestions = [];
  const files = [
    '/data/questions.json',
    '/data/equity-derivatives-questions.json',
    '/data/research-analyst-questions.json',
    '/data/merchant-banking-questions.json',
    '/data/mutual-funds-questions.json',
    '/data/investment-advisor-questions.json',
    '/data/commodity-derivatives-questions.json',
    '/data/investment-adviser-l2-questions.json',
    '/data/currency-derivatives-questions.json',
    '/data/interest-rate-derivatives-questions.json'
  ];
  for (const f of files) {
    try {
      const res = await fetch(f);
      const data = await res.json();
      allQuestions = allQuestions.concat(data);
    } catch (err) {}
  }

  const qLower = query.toLowerCase();
  return allQuestions.filter(q => {
    const matchesQuery = (q.question && q.question.toLowerCase().includes(qLower)) ||
      (q.options && q.options.some(opt => opt && opt.toLowerCase().includes(qLower))) ||
      (q.explanation && q.explanation.toLowerCase().includes(qLower));
    return matchesQuery && (!setId || q.setId === setId);
  });
}

// -------------------------------------------------------------
// Category Sets Page Template (SORM, EQ, RA, MB, MFD, IA)
// -------------------------------------------------------------
function renderCategorySetsView(categoryCode) {
  currentState.view = 'sets';
  currentState.currentCategory = categoryCode;
  const cat = window.examConfig.categories.find(c => c.code === categoryCode) || window.examConfig.categories[0];
  const sets = cat.sets || [];

  let displayedSets = sets;
  if (currentState.activeFilter === 'full') {
    displayedSets = sets.filter(s => s.type === 'FULL MOCK');
  } else if (currentState.activeFilter === 'revision') {
    displayedSets = sets.filter(s => s.type === 'REVISION');
  } else if (currentState.activeFilter === 'realfeel') {
    displayedSets = sets.filter(s => s.type === 'REAL FEEL');
  } else if (currentState.activeFilter === 'quiz') {
    displayedSets = sets.filter(s => s.type === 'QUIZ');
  }

  const html = `
    <div class="min-h-screen gradient-subpage-bg text-onSurface pb-20 selection:bg-blue-500 selection:text-white">
      <!-- Top Navigation Bar -->
      <nav class="bg-slate-950/55 backdrop-blur-2xl border-b border-white/20 sticky top-0 z-40 shadow-lg">
        <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button onclick="renderHome()"
                    class="text-onSurface/80 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider cursor-pointer">
              <i class="fas fa-arrow-left"></i>
              <span>Return to 3D Showcase</span>
            </button>
            <div class="w-px h-5 bg-white/15"></div>
            <div class="flex items-center gap-2.5">
              <div class="w-7 h-7 rounded-lg bg-brand-600/30 border border-primary/30 flex items-center justify-center text-primary text-xs">
                <i class="fas fa-${cat.icon}"></i>
              </div>
              <span class="font-display text-lg font-bold text-white">${cat.title} Mock Examination System</span>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button onclick="renderSearch()" class="hidden sm:flex items-center gap-2 text-xs text-onSurface/85 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] px-3.5 py-1.5 rounded-full border border-white/15 transition-all cursor-pointer">
              <i class="fas fa-search text-[11px] text-primary"></i>
              <span>Search Questions</span>
            </button>
            <div class="text-xs font-mono text-primary bg-brand-600/20 px-3 py-1 rounded-full border border-primary/30">
              ${cat.series}
            </div>
            ${renderTimeModeDropdown()}
          </div>
        </div>
      </nav>

      <!-- Main Stage -->
      <div class="max-w-7xl mx-auto px-6 pt-12">
        <!-- Header -->
        <div class="max-w-3xl mb-10">
          <div class="font-mono text-xs uppercase tracking-widest text-primary mb-2 font-semibold">
            OFFICIAL SIMULATION PAPERS
          </div>
          <h2 class="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
            Select an Examination Set
          </h2>
          <p class="text-onSurfaceVariant text-base sm:text-lg leading-relaxed">
            ${cat.description} All papers incorporate official NISM weighting, negative marking criteria (0.25), and detailed solution rationales.
          </p>
        </div>

        <!-- Filter Pills -->
        <div class="flex flex-wrap items-center gap-2.5 mb-8">
          <button onclick="setCategoryFilter('all')"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentState.activeFilter === 'all' ? 'bg-white text-slate-900 shadow-md font-bold' : 'bg-white/10 text-onSurface/80 hover:bg-white/20 border border-white/15'}">
            All Tests (${sets.length})
          </button>
          ${sets.some(s => s.type === 'FULL MOCK') ? `
          <button onclick="setCategoryFilter('full')"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentState.activeFilter === 'full' ? 'bg-white text-slate-900 shadow-md font-bold' : 'bg-white/10 text-onSurface/80 hover:bg-white/20 border border-white/15'}">
            Full Mocks (${sets.filter(s => s.type === 'FULL MOCK').length})
          </button>
          ` : ''}
          ${sets.some(s => s.type === 'QUIZ') ? `
          <button onclick="setCategoryFilter('quiz')"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentState.activeFilter === 'quiz' ? 'bg-white text-slate-900 shadow-md font-bold' : 'bg-white/10 text-onSurface/80 hover:bg-white/20 border border-white/15'}">
            Topic Quizzes (${sets.filter(s => s.type === 'QUIZ').length})
          </button>
          ` : ''}
          ${sets.some(s => s.type === 'REVISION') ? `
          <button onclick="setCategoryFilter('revision')"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentState.activeFilter === 'revision' ? 'bg-white text-slate-900 shadow-md font-bold' : 'bg-white/10 text-onSurface/80 hover:bg-white/20 border border-white/15'}">
            Revision (${sets.filter(s => s.type === 'REVISION').length})
          </button>
          ` : ''}
          ${sets.some(s => s.type === 'REAL FEEL') ? `
          <button onclick="setCategoryFilter('realfeel')"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${currentState.activeFilter === 'realfeel' ? 'bg-white text-slate-900 shadow-md font-bold' : 'bg-white/10 text-onSurface/80 hover:bg-white/20 border border-white/15'}">
            Real-Feel (${sets.filter(s => s.type === 'REAL FEEL').length})
          </button>
          ` : ''}
        </div>

        <!-- Test Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${displayedSets.map(set => {
            const completedInfo = (currentState.userStorage.completedSets || {})[set.id];
            return `
              <div class="glass-panel rounded-2xl p-6 flex flex-col justify-between transition-all group">
                <div>
                  <div class="flex items-center justify-between mb-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-widest uppercase font-bold ${set.type === 'REVISION' ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-brand-500/20 text-primary border border-primary/30'}">
                      ${set.type}
                    </span>
                    ${completedInfo ? `
                      <span class="text-xs font-mono font-bold text-tertiary bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                        Scored ${completedInfo.score}%
                      </span>
                    ` : `
                      <span class="text-xs font-mono text-onSurfaceVariant">${set.duration || '120m'}</span>
                    `}
                  </div>

                  <h3 class="font-display text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                    ${set.name}
                  </h3>
                  <p class="text-xs text-onSurfaceVariant leading-relaxed mb-6 font-normal">
                    ${set.description}
                  </p>
                </div>

                <div class="pt-4 border-t border-white/10">
                  <div class="flex items-center justify-between text-xs text-onSurface/80 font-mono mb-4">
                    <span><i class="fas fa-file-lines mr-1.5 text-primary"></i>${set.questions || 100} Qs</span>
                    <span><i class="fas fa-clock mr-1.5 text-primary"></i>${set.duration || '120m'}</span>
                    <span><i class="fas fa-bullseye mr-1.5 text-tertiary"></i>Pass Criteria</span>
                  </div>
                  <div class="grid grid-cols-2 gap-2.5">
                    <button onclick="startPracticeMode(${set.id})"
                            class="px-3 py-2 rounded-xl text-xs font-medium text-onSurface bg-white/10 hover:bg-white/20 border border-white/15 transition-all text-center cursor-pointer">
                      Practice Mode
                    </button>
                    <button onclick="selectSet(${set.id})"
                            class="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md transition-all text-center cursor-pointer">
                      Begin Test →
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
    ${renderModalContent()}
  `;

  showSubpageView(html);
}
window.renderCategorySetsView = renderCategorySetsView;

function setCategoryFilter(filter) {
  currentState.activeFilter = filter;
  renderCategorySetsView(currentState.currentCategory);
}
window.setCategoryFilter = setCategoryFilter;

// Category Route Callbacks
function renderSets() { renderCategorySetsView('SORM'); }
function renderEquityDerivatives() { renderCategorySetsView('EQ'); }
function renderResearchAnalyst() { renderCategorySetsView('RA'); }
function renderMerchantBanking() { renderCategorySetsView('MB'); }
function renderMutualFunds() { renderCategorySetsView('MFD'); }
function renderInvestmentAdvisor() { renderCategorySetsView('IA'); }
function renderCommodityDerivatives() { renderCategorySetsView('CD'); }
function renderInvestmentAdviserL2() { renderCategorySetsView('IA2'); }
function renderCurrencyDerivatives() { renderCategorySetsView('CUR'); }
function renderInterestRateDerivatives() { renderCategorySetsView('IRD'); }

window.renderSets = renderSets;
window.renderEquityDerivatives = renderEquityDerivatives;
window.renderResearchAnalyst = renderResearchAnalyst;
window.renderMerchantBanking = renderMerchantBanking;
window.renderMutualFunds = renderMutualFunds;
window.renderInvestmentAdvisor = renderInvestmentAdvisor;
window.renderCommodityDerivatives = renderCommodityDerivatives;
window.renderInvestmentAdviserL2 = renderInvestmentAdviserL2;
window.renderCurrencyDerivatives = renderCurrencyDerivatives;
window.renderInterestRateDerivatives = renderInterestRateDerivatives;

window.selectEquityDerivativesSet = (setId) => selectSet(setId);
window.selectResearchAnalystSet = (setId) => selectSet(setId);
window.selectMerchantBankingSet = (setId) => selectSet(setId);
window.selectMutualFundsSet = (setId) => selectSet(setId);
window.selectInvestmentAdvisorSet = (setId) => selectSet(setId);
window.loadEquityDerivativesSets = () => renderCategorySetsView('EQ');
window.loadSets = () => renderCategorySetsView('SORM');

// -------------------------------------------------------------
// Test Execution Engine (Simulation & Practice Mode)
// -------------------------------------------------------------
function selectSet(setId) {
  currentState.selectedSet = setId;
  currentState.practiceMode = false;
  startTest(setId);
}
window.selectSet = selectSet;

function startPracticeMode(setId) {
  currentState.selectedSet = setId;
  currentState.practiceMode = true;
  startTest(setId);
}
window.startPracticeMode = startPracticeMode;

async function startTest(setId) {
  currentState.selectedSet = setId;
  const loadingScreen = `
    <div class="min-h-screen gradient-subpage-bg flex flex-col items-center justify-center text-center p-6 text-white">
      <div class="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
      <h3 class="font-display text-2xl font-bold">Preparing Examination Paper</h3>
      <p class="font-mono text-xs text-onSurfaceVariant mt-1">Retrieving official questions &amp; initializing timer...</p>
    </div>
  `;
  showSubpageView(loadingScreen);

  const questions = await fetchQuestions(setId);
  if (!questions || questions.length === 0) {
    alert('Questions could not be loaded for this test set.');
    renderHome();
    return;
  }

  currentState.questions = shuffleArray(questions);
  currentState.currentQuestion = 0;
  currentState.answers = [];
  currentState.timeRemaining = 7200;
  currentState.view = 'test';
  currentState.visibleSolutions = {};

  startTimer();
  renderTest();
}
window.startTest = startTest;

function startTimer() {
  if (currentState.timerInterval) {
    clearInterval(currentState.timerInterval);
  }

  currentState.timerInterval = setInterval(() => {
    currentState.timeRemaining--;
    const timerEl = document.getElementById('timer');
    if (timerEl) {
      timerEl.innerText = formatTime(currentState.timeRemaining);
      if (currentState.timeRemaining < 300) {
        timerEl.classList.add('text-red-400');
      }
    }

    if (currentState.timeRemaining <= 0) {
      clearInterval(currentState.timerInterval);
      alert('Time has expired. Submitting examination paper automatically.');
      submitTestAnswers();
    }
  }, 1000);
}

function togglePracticeMode() {
  currentState.practiceMode = !currentState.practiceMode;
  renderTest();
}
window.togglePracticeMode = togglePracticeMode;

function toggleInstantSolution(questionId) {
  currentState.visibleSolutions[questionId] = true;
  renderTest();
}
window.toggleInstantSolution = toggleInstantSolution;

function toggleBookmark(questionId) {
  if (!currentState.userStorage.bookmarks) currentState.userStorage.bookmarks = [];
  const idx = currentState.userStorage.bookmarks.indexOf(questionId);
  if (idx > -1) {
    currentState.userStorage.bookmarks.splice(idx, 1);
  } else {
    currentState.userStorage.bookmarks.push(questionId);
  }
  saveUserStorage(currentState.userStorage);
  if (currentState.view === 'test') {
    renderTest();
  } else if (currentState.view === 'home') {
    renderHeroOverlayModal();
  } else if (currentState.view === 'sets') {
    renderCategorySetsView(currentState.currentCategory);
  } else if (currentState.view === 'search') {
    renderSearch();
  } else if (currentState.view === 'team' && typeof window.openTeamPage === 'function') {
    window.openTeamPage();
  }
}
window.toggleBookmark = toggleBookmark;

function renderTest() {
  if (!currentState.questions || currentState.questions.length === 0) return;

  const question = currentState.questions[currentState.currentQuestion];
  const totalQ = currentState.questions.length;
  const progress = Math.round(((currentState.currentQuestion + 1) / totalQ) * 100);
  const userAnswer = currentState.answers.find(a => a.questionId === question.id);
  const isBookmarked = (currentState.userStorage.bookmarks || []).includes(question.id);
  const cat = window.examConfig.categories.find(c => c.code === currentState.currentCategory) || window.examConfig.categories[0];

  const testHtml = `
    <div class="min-h-screen gradient-subpage-bg text-white flex flex-col selection:bg-blue-500 selection:text-white">
      <!-- Sticky Test Control Header -->
      <header class="border-b border-white/20 bg-slate-950/55 backdrop-blur-2xl sticky top-0 z-40 px-6 py-3.5">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button onclick="confirmExitTest()"
                    class="text-onSurface/80 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider cursor-pointer">
              <i class="fas fa-arrow-left"></i>
              <span class="hidden sm:inline">Exit Test</span>
            </button>
            <div class="w-px h-4 bg-white/20"></div>
            <div>
              <span class="font-display text-base sm:text-lg text-white font-bold">Set ${currentState.selectedSet < 10 ? '0' : ''}${currentState.selectedSet}</span>
              <span class="font-mono text-[10px] text-primary ml-2 uppercase font-semibold">${cat.title}</span>
            </div>
          </div>

          <!-- Right Controls: Mode Switcher & Timer -->
          <div class="flex items-center gap-3 sm:gap-6">
            <button onclick="togglePracticeMode()"
                    class="px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all border cursor-pointer ${currentState.practiceMode ? 'bg-amber-500/25 text-amber-200 border-amber-400/40 font-bold' : 'bg-white/10 text-white/80 border-white/15 hover:text-white'}">
              <i class="fas ${currentState.practiceMode ? 'fa-lightbulb text-amber-300' : 'fa-stopwatch'} mr-1.5"></i>
              <span>${currentState.practiceMode ? 'Practice Mode' : 'Exam Mode'}</span>
            </button>

            <div class="flex items-center gap-2 font-mono text-sm sm:text-base font-bold text-white bg-black/40 px-3.5 py-1.5 rounded-xl border border-white/15">
              <i class="fas fa-clock text-primary text-xs"></i>
              <span id="timer">${formatTime(currentState.timeRemaining)}</span>
            </div>
            ${renderTimeModeDropdown()}
          </div>
        </div>

        <div class="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
          <div class="h-1 bg-gradient-to-r from-blue-400 via-sky-300 to-emerald-400 transition-all duration-300"
               style="width: ${progress}%;"></div>
        </div>
      </header>

      <!-- Main Question Stage -->
      <main class="flex-1 max-w-4xl w-full mx-auto px-6 py-8 sm:py-12">
        <div class="bg-white/95 text-slate-900 rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/40 mb-8 backdrop-blur-md">
          <div class="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
            <div class="flex items-center gap-3">
              <span class="font-mono text-xs tracking-wider text-blue-600 font-bold">
                QUESTION ${currentState.currentQuestion + 1} OF ${totalQ}
              </span>
              <span class="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
              <span class="font-mono text-xs text-slate-500 font-medium">1 Mark</span>
            </div>

            <div class="flex items-center gap-3">
              <button onclick="toggleBookmark('${question.id}')"
                      class="text-xs font-mono flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${isBookmarked ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200'}">
                <i class="fas fa-bookmark text-[10px]"></i>
                <span>${isBookmarked ? 'Saved' : 'Bookmark'}</span>
              </button>

              ${currentState.practiceMode ? `
                <button onclick="toggleInstantSolution('${question.id}')"
                        class="text-xs font-mono flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200 cursor-pointer">
                  <i class="fas fa-lightbulb text-[10px]"></i>
                  <span>Show Solution</span>
                </button>
              ` : ''}
            </div>
          </div>

          <h2 class="font-display text-xl sm:text-2xl text-slate-900 font-bold leading-relaxed mb-8">
            ${question.question}
          </h2>

          <div class="space-y-3.5 mb-8">
            ${question.options.map((option, index) => {
              const isSelected = userAnswer && userAnswer.selectedAnswer === index;
              let optionClass = 'border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/50';
              let circleClass = 'border-slate-300 text-slate-500 bg-slate-50';

              if (isSelected) {
                optionClass = 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm';
                circleClass = 'border-blue-600 bg-blue-600 text-white font-bold';
              }

              if (currentState.practiceMode && currentState.visibleSolutions[question.id]) {
                if (index === question.correctAnswer) {
                  optionClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                  circleClass = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isSelected && index !== question.correctAnswer) {
                  optionClass = 'border-red-500 bg-red-50 text-red-950';
                  circleClass = 'border-red-500 bg-red-500 text-white font-bold';
                }
              }

              return `
                <div class="option-card p-4 sm:p-4.5 rounded-2xl border-2 ${optionClass} cursor-pointer flex items-center gap-4 transition-all"
                     onclick="selectAnswer(${index})">
                  <div class="w-7 h-7 rounded-full border-2 ${circleClass} flex items-center justify-center font-mono text-xs shrink-0 transition-colors">
                    ${String.fromCharCode(65 + index)}
                  </div>
                  <div class="text-sm sm:text-base leading-snug flex-1 font-medium">
                    ${option}
                  </div>
                  ${isSelected ? '<i class="fas fa-check text-blue-600 text-sm"></i>' : ''}
                </div>
              `;
            }).join('')}
          </div>

          ${currentState.practiceMode && currentState.visibleSolutions[question.id] ? `
            <div class="p-6 rounded-2xl bg-blue-50 border border-blue-200 text-slate-800 text-sm leading-relaxed mb-6">
              <div class="font-mono text-xs uppercase tracking-wider text-blue-800 font-bold mb-2 flex items-center gap-2">
                <i class="fas fa-circle-info"></i>
                <span>Official Explanation &amp; Rationale</span>
              </div>
              <p>${question.explanation || 'The correct option is derived directly from the certified regulatory curriculum framework.'}</p>
            </div>
          ` : ''}

          <div class="flex items-center justify-between pt-6 border-t border-slate-200">
            <button onclick="previousQuestion()"
                    ${currentState.currentQuestion === 0 ? 'disabled' : ''}
                    class="px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${currentState.currentQuestion === 0 ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer'}">
              <i class="fas fa-arrow-left mr-2"></i> Previous
            </button>

            <div class="flex items-center gap-3">
              <button onclick="confirmSubmitTest()"
                      class="px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-all cursor-pointer">
                Submit Paper
              </button>

              ${currentState.currentQuestion < totalQ - 1 ? `
                <button onclick="nextQuestion()"
                        class="px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer">
                  Next <i class="fas fa-arrow-right ml-2"></i>
                </button>
              ` : `
                <button onclick="confirmSubmitTest()"
                        class="px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all cursor-pointer">
                  Finish &amp; Submit
                </button>
              `}
            </div>
          </div>
        </div>
      </main>
    </div>
  `;

  showSubpageView(testHtml);
}

function selectAnswer(answerIndex) {
  const question = currentState.questions[currentState.currentQuestion];
  const existingIndex = currentState.answers.findIndex(a => a.questionId === question.id);

  if (existingIndex > -1) {
    currentState.answers[existingIndex].selectedAnswer = answerIndex;
  } else {
    currentState.answers.push({
      questionId: question.id,
      selectedAnswer: answerIndex
    });
  }

  if (currentState.practiceMode) {
    currentState.visibleSolutions[question.id] = true;
  }

  renderTest();
}
window.selectAnswer = selectAnswer;

function nextQuestion() {
  if (currentState.currentQuestion < currentState.questions.length - 1) {
    currentState.currentQuestion++;
    renderTest();
  }
}
window.nextQuestion = nextQuestion;

function previousQuestion() {
  if (currentState.currentQuestion > 0) {
    currentState.currentQuestion--;
    renderTest();
  }
}
window.previousQuestion = previousQuestion;

function confirmExitTest() {
  if (confirm('Are you sure you want to exit? Your examination progress for this set will not be saved.')) {
    if (currentState.timerInterval) clearInterval(currentState.timerInterval);
    renderCategorySetsView(currentState.currentCategory);
  }
}
window.confirmExitTest = confirmExitTest;

function confirmSubmitTest() {
  const answeredCount = currentState.answers.length;
  const totalCount = currentState.questions.length;
  const unanswered = totalCount - answeredCount;

  let msg = `You have answered ${answeredCount} of ${totalCount} questions.`;
  if (unanswered > 0) {
    msg += `\nWarning: ${unanswered} question(s) remain unanswered!`;
  }
  msg += '\n\nAre you sure you wish to submit?';

  if (confirm(msg)) {
    submitTestAnswers();
  }
}
window.confirmSubmitTest = confirmSubmitTest;

async function submitTestAnswers() {
  if (currentState.timerInterval) clearInterval(currentState.timerInterval);

  const loadingHtml = `
    <div class="min-h-screen gradient-subpage-bg flex flex-col items-center justify-center text-center p-6 text-white">
      <div class="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
      <h3 class="font-display text-2xl font-bold">Evaluating Examination Answers</h3>
      <p class="font-mono text-xs text-onSurfaceVariant mt-1">Calculating percentage benchmark &amp; updating user telemetry...</p>
    </div>
  `;
  showSubpageView(loadingHtml);

  const results = await submitTest(currentState.answers, currentState.selectedSet);
  currentState.testResults = results;
  currentState.resultFilter = 'all';
  currentState.view = 'results';

  if (!currentState.userStorage.completedSets) currentState.userStorage.completedSets = {};
  currentState.userStorage.completedSets[currentState.selectedSet] = {
    score: results.percentage,
    correct: results.correct,
    wrong: results.wrong,
    unanswered: results.unanswered,
    total: results.total,
    date: new Date().toISOString().split('T')[0]
  };
  saveUserStorage(currentState.userStorage);

  renderResults();
}

function setResultFilter(filter) {
  currentState.resultFilter = filter;
  renderResults();
}
window.setResultFilter = setResultFilter;

// -------------------------------------------------------------
// Examination Results View
// -------------------------------------------------------------
function renderResults() {
  const results = currentState.testResults;
  if (!results) {
    renderHome();
    return;
  }

  const percentage = results.percentage;
  const isPassed = percentage >= 60;
  const cat = window.examConfig.categories.find(c => c.code === currentState.currentCategory) || window.examConfig.categories[0];
  const currentFilter = currentState.resultFilter || 'all';

  const unansweredCount = typeof results.unanswered === 'number'
    ? results.unanswered
    : Math.max(0, results.total - results.correct - results.wrong);

  const allItems = results.results || [];
  const filteredItems = allItems.filter(item => {
    if (currentFilter === 'correct') return item.isCorrect;
    if (currentFilter === 'wrong') return !item.isCorrect && !item.isUnanswered;
    if (currentFilter === 'unanswered') return item.isUnanswered;
    return true;
  });

  const resultsHtml = `
    <div class="min-h-screen gradient-subpage-bg text-white pb-20 selection:bg-blue-500 selection:text-white">
      <nav class="border-b border-white/15 bg-surfaceContainer/85 backdrop-blur-xl sticky top-0 z-40">
        <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button onclick="renderCategorySetsView(currentState.currentCategory)"
                    class="text-onSurface/80 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider cursor-pointer">
              <i class="fas fa-arrow-left"></i>
              <span>Return to Exam Suite</span>
            </button>
            <div class="w-px h-5 bg-white/20"></div>
            <span class="font-display text-lg font-bold text-white">Examination Results</span>
          </div>

          <button onclick="renderHome()"
                  class="bg-white hover:bg-slate-100 text-slate-900 px-5 py-2 rounded-full text-xs font-bold uppercase shadow-md transition-all cursor-pointer">
            Back to Home
          </button>
        </div>
      </nav>

      <div class="max-w-4xl mx-auto px-6 pt-12">
        <div class="bg-white/95 text-slate-900 rounded-3xl p-8 sm:p-12 shadow-2xl border border-white/40 mb-10 text-center relative overflow-hidden backdrop-blur-md">
          <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-3">
            ${cat.series} · SET ${currentState.selectedSet < 10 ? '0' : ''}${currentState.selectedSet}
          </div>

          <h1 class="font-display text-3xl sm:text-5xl font-bold mb-4 ${isPassed ? 'text-emerald-700' : 'text-amber-700'}">
            ${isPassed ? 'Benchmark Passed' : 'Revision Required'}
          </h1>

          <div class="font-display text-7xl sm:text-8xl font-black mb-4 ${isPassed ? 'text-emerald-600' : 'text-amber-600'}">
            ${percentage}%
          </div>

          <p class="text-sm sm:text-base text-slate-700 max-w-md mx-auto mb-8 font-normal leading-relaxed">
            ${isPassed
              ? 'Congratulations. Your score surpasses the official 60% passing benchmark mandated for regulatory certification.'
              : 'You did not achieve the 60% threshold. Focus on weak area drills and review the detailed answer rationales below.'}
          </p>

          <div class="grid grid-cols-3 gap-4 max-w-xl mx-auto pt-6 border-t border-slate-200 text-xs font-mono">
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span class="text-emerald-700 text-2xl font-bold block mb-1">${results.correct}</span>
              <span class="text-slate-600 uppercase font-semibold">Correct</span>
            </div>
            <div class="p-4 rounded-2xl bg-red-50 border border-red-200">
              <span class="text-red-700 text-2xl font-bold block mb-1">${results.wrong}</span>
              <span class="text-slate-600 uppercase font-semibold">Incorrect</span>
            </div>
            <div class="p-4 rounded-2xl bg-slate-100 border border-slate-200">
              <span class="text-slate-800 text-2xl font-bold block mb-1">${unansweredCount}</span>
              <span class="text-slate-600 uppercase font-semibold">Unanswered</span>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
            <h3 class="font-display text-2xl font-bold text-white">Detailed Answer Rationale Review</h3>
            <div class="flex flex-wrap items-center gap-2 font-mono text-xs">
              <button onclick="setResultFilter('all')" class="px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${currentFilter === 'all' ? 'bg-white text-slate-900 font-bold border-white shadow-md' : 'bg-white/10 text-white hover:bg-white/20 border-white/20'}">
                All (${results.total})
              </button>
              <button onclick="setResultFilter('correct')" class="px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${currentFilter === 'correct' ? 'bg-emerald-500 text-white font-bold border-emerald-400 shadow-md' : 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/50 border-emerald-500/30'}">
                Correct (${results.correct})
              </button>
              <button onclick="setResultFilter('wrong')" class="px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${currentFilter === 'wrong' ? 'bg-red-500 text-white font-bold border-red-400 shadow-md' : 'bg-red-950/40 text-red-300 hover:bg-red-900/50 border-red-500/30'}">
                Incorrect (${results.wrong})
              </button>
              <button onclick="setResultFilter('unanswered')" class="px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${currentFilter === 'unanswered' ? 'bg-slate-300 text-slate-900 font-bold border-white shadow-md' : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/60 border-slate-600/40'}">
                Unanswered (${unansweredCount})
              </button>
            </div>
          </div>

          ${filteredItems.length > 0 ? filteredItems.map((item) => {
            const qNumber = (item.index !== undefined ? item.index : 0) + 1;
            let badgeClass = 'bg-red-100 text-red-800';
            let badgeText = 'MISSED';
            let headerText = `Question ${qNumber} · Incorrect (-0.25)`;
            let cardBorder = 'border-red-300';

            if (item.isCorrect) {
              badgeClass = 'bg-emerald-100 text-emerald-800';
              badgeText = 'PASSED';
              headerText = `Question ${qNumber} · Correct (+1.0)`;
              cardBorder = 'border-emerald-300';
            } else if (item.isUnanswered) {
              badgeClass = 'bg-slate-100 text-slate-700';
              badgeText = 'SKIPPED';
              headerText = `Question ${qNumber} · Skipped (0.0)`;
              cardBorder = 'border-slate-300';
            }

            return `
              <div class="bg-white/95 text-slate-900 rounded-2xl p-6 shadow-md border ${cardBorder}">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-mono text-xs font-bold ${item.isCorrect ? 'text-emerald-700' : item.isUnanswered ? 'text-slate-600' : 'text-red-600'}">
                    ${headerText}
                  </span>
                  <span class="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${badgeClass}">
                    ${badgeText}
                  </span>
                </div>

                <h4 class="font-display text-lg font-bold text-slate-900 mb-4">${item.questionText || 'Question item'}</h4>

                <div class="space-y-2 mb-4 text-xs font-mono">
                  ${item.options ? item.options.map((opt, optIdx) => {
                    let cls = 'bg-slate-50 border-slate-200 text-slate-700';
                    if (optIdx === item.correctAnswer) cls = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                    else if (optIdx === item.selectedAnswer && !item.isCorrect) cls = 'bg-red-100 border-red-400 text-red-950';
                    return `
                      <div class="p-3 rounded-xl border ${cls} flex items-center justify-between">
                        <span>${String.fromCharCode(65 + optIdx)}. ${opt}</span>
                        ${optIdx === item.correctAnswer ? '<span class="text-[10px] uppercase font-bold text-emerald-800">Correct Answer</span>' : ''}
                        ${optIdx === item.selectedAnswer && !item.isCorrect ? '<span class="text-[10px] uppercase font-bold text-red-800">Your Selection</span>' : ''}
                      </div>
                    `;
                  }).join('') : ''}
                </div>

                ${item.explanation ? `
                  <div class="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-800 leading-relaxed">
                    <span class="font-bold text-blue-900 block mb-1">Official Explanation:</span>
                    ${item.explanation}
                  </div>
                ` : `
                  <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                    <span class="font-bold text-slate-700 block mb-1">Official Explanation:</span>
                    The correct option is derived directly from the certified regulatory curriculum framework.
                  </div>
                `}
              </div>
            `;
          }).join('') : `
            <div class="bg-white/10 rounded-2xl p-10 text-center border border-white/20">
              <i class="fas fa-filter text-2xl text-white/50 mb-2 block"></i>
              <p class="font-mono text-xs text-white/80 uppercase tracking-wider">No questions found matching the selected filter.</p>
              <button onclick="setResultFilter('all')" class="mt-4 px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs font-mono uppercase cursor-pointer">
                View All Questions
              </button>
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  showSubpageView(resultsHtml);
}

// -------------------------------------------------------------
// Question Repository Search View
// -------------------------------------------------------------
function renderSearch() {
  currentState.view = 'search';

  const searchHtml = `
    <div class="min-h-screen gradient-subpage-bg text-white pb-20 selection:bg-blue-500 selection:text-white">
      <nav class="border-b border-white/15 bg-surfaceContainer/85 backdrop-blur-xl sticky top-0 z-40">
        <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button onclick="renderHome()"
                    class="text-onSurface/80 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider cursor-pointer">
              <i class="fas fa-arrow-left"></i>
              <span>Return to ${window.examConfig.brand.name}</span>
            </button>
            <div class="w-px h-5 bg-white/20"></div>
            <span class="font-display text-lg font-bold text-white">Repository Search Engine</span>
          </div>
          <div class="font-mono text-xs text-primary font-semibold">
            Pool: ${(window.examConfig?.stats?.totalQuestions || 3300).toLocaleString()} Verified Questions
          </div>
        </div>
      </nav>

      <div class="max-w-4xl mx-auto px-6 pt-12">
        <div class="bg-white/95 text-slate-900 rounded-3xl p-6 sm:p-8 mb-8 shadow-2xl border border-white/40">
          <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-2">QUERY FILTER</div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-4">Instant Concept &amp; Keyword Lookup</h2>

          <div class="flex gap-3">
            <div class="relative flex-1">
              <i class="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 text-sm"></i>
              <input type="text" id="searchInput"
                     onkeypress="handleSearch(event)"
                     placeholder="Search by topic, e.g. 'settlement', 'VaR', 'margin', 'options', 'clearing'..."
                     class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-600 transition-colors" />
            </div>
            <button onclick="performSearch()"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer">
              Search
            </button>
          </div>
        </div>

        <div id="searchResults" class="space-y-4">
          <div class="p-12 text-center text-onSurfaceVariant font-mono text-xs">
            Enter a keyword above to search through all ${(window.examConfig?.stats?.totalQuestions || 3300).toLocaleString()} certification questions and explanations.
          </div>
        </div>
      </div>
    </div>
    ${renderModalContent()}
  `;

  showSubpageView(searchHtml);
}
window.renderSearch = renderSearch;

function handleSearch(event) {
  if (event.key === 'Enter') {
    performSearch();
  }
}
window.handleSearch = handleSearch;

async function performSearch() {
  const input = document.getElementById('searchInput');
  const query = input ? input.value.trim() : '';
  if (!query) return;

  const resultsContainer = document.getElementById('searchResults');
  resultsContainer.innerHTML = '<div class="p-8 text-center text-primary font-mono text-xs">Indexing repository questions...</div>';

  const results = await searchQuestions(query);
  currentState.searchResults = results;

  if (results.length === 0) {
    resultsContainer.innerHTML = `
      <div class="bg-white/95 text-slate-900 rounded-3xl p-8 text-center shadow-xl border border-white/40">
        <i class="fas fa-circle-question text-3xl text-slate-300 mb-3"></i>
        <p class="font-display text-xl font-bold text-slate-800">No matching questions found</p>
        <p class="text-xs text-slate-500 font-mono mt-1">Try searching for broader terms like "margin", "clearing", or "settlement".</p>
      </div>
    `;
    return;
  }

  resultsContainer.innerHTML = results.map(q => `
    <div class="bg-white/95 text-slate-900 rounded-2xl p-6 shadow-lg border border-white/40 hover:border-blue-500 transition-all">
      <div class="flex items-center justify-between mb-4">
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-widest uppercase bg-blue-50 text-blue-700 border border-blue-200 font-bold">
          Set ${q.setId < 10 ? '0' : ''}${q.setId} · Question ${q.questionId || q.id}
        </span>
        <button onclick="showSolution('${q.id}')"
                class="text-xs font-mono text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1.5 cursor-pointer">
          <i class="fas fa-lightbulb text-[11px]"></i>
          <span>Show Solution</span>
        </button>
      </div>
      <h3 class="font-display text-lg font-bold text-slate-900 leading-relaxed mb-4">
        ${q.question}
      </h3>
      <div class="space-y-2">
        ${q.options.map((opt, i) => `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 flex items-center gap-3">
            <span class="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center font-mono text-[10px] font-bold text-slate-700">
              ${String.fromCharCode(65 + i)}
            </span>
            <span>${opt}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}
window.performSearch = performSearch;

function showSolution(questionId) {
  const q = currentState.searchResults.find(item => String(item.id) === String(questionId));
  if (!q) return;

  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md';
  modal.innerHTML = `
    <div class="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-white/40">
      <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <span class="font-mono text-xs font-bold text-blue-600">Question ${q.questionId || q.id} Solution</span>
        <button onclick="this.closest('.fixed').remove()" class="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer">
          <i class="fas fa-times text-xs"></i>
        </button>
      </div>
      <p class="font-display text-base font-bold text-slate-900 mb-4">${q.question}</p>
      <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-800 mb-4">
        Correct Answer: ${String.fromCharCode(65 + q.correctAnswer)}. ${q.options[q.correctAnswer]}
      </div>
      <div class="text-xs text-slate-700 leading-relaxed mb-6 font-medium">
        ${q.explanation || 'Official curriculum rationale.'}
      </div>
      <button onclick="this.closest('.fixed').remove()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
        Close Solution
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}
window.showSolution = showSolution;

// -------------------------------------------------------------
// Modals Component (Analytics, Bookmarks, Dashboard, Syllabus, Track Picker, Mobile Menu)
// -------------------------------------------------------------
function renderHeroOverlayModal() {
  const container = document.getElementById('hero-overlay-modal');
  if (container) {
    container.innerHTML = renderModalContent();
  }
}

function openModal(modalName) {
  closeHeroDropdowns();
  currentState.modalOpen = modalName;
  if (currentState.view === 'home') renderHeroOverlayModal();
  else if (currentState.view === 'sets') renderCategorySetsView(currentState.currentCategory);
  else if (currentState.view === 'search') renderSearch();
  else if (currentState.view === 'team' && typeof window.openTeamPage === 'function') window.openTeamPage();
}
window.openModal = openModal;

function closeModal() {
  currentState.modalOpen = null;
  if (currentState.view === 'home') renderHeroOverlayModal();
  else if (currentState.view === 'sets') renderCategorySetsView(currentState.currentCategory);
  else if (currentState.view === 'search') renderSearch();
  else if (currentState.view === 'team' && typeof window.openTeamPage === 'function') window.openTeamPage();
}
window.closeModal = closeModal;

function handleNavClick(type) {
  openModal(type);
}
window.handleNavClick = handleNavClick;

function renderModalContent() {
  if (!currentState.modalOpen) return '';

  const cat = window.examConfig.categories.find(c => c.code === currentState.currentCategory) || window.examConfig.categories[0];
  const userStorage = currentState.userStorage;

  if (currentState.modalOpen === 'trackPicker') {
    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-lg" onclick="if(event.target === this) closeModal()">
        <div class="glass-dark-panel text-onSurface rounded-3xl max-w-4xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-white/15">
          <div class="flex items-start justify-between mb-6 pb-4 border-b border-white/10">
            <div>
              <div class="font-mono text-xs uppercase tracking-widest text-primary font-semibold mb-1">NISM CERTIFICATION TRACKS</div>
              <h3 class="font-display text-2xl sm:text-3xl font-bold text-white">Choose Your Preparation Track</h3>
            </div>
            <button onclick="closeModal()" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/80 hover:text-white cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${window.examConfig.categories.map(c => `
              <div onclick="closeModal(); renderCategorySetsView('${c.code}')"
                   class="p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/12 hover:border-primary/40 transition-all cursor-pointer flex flex-col justify-between group">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${c.iconGradient || 'from-blue-600 to-indigo-700'} text-white flex items-center justify-center text-sm shadow-md">
                      <i class="fas fa-${c.icon}"></i>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono text-primary uppercase">
                      Series ${c.level}
                    </span>
                  </div>
                  <h4 class="font-display text-lg font-bold text-white group-hover:text-primary transition-colors mb-1">${c.title}</h4>
                  <p class="text-xs text-onSurfaceVariant leading-relaxed mb-4">${c.subtitle}</p>
                </div>
                <div class="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-onSurface/80">
                  <span>${c.testCount} tests · ${c.questionCount} Qs</span>
                  <span class="text-primary group-hover:translate-x-1 transition-transform">Start →</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (currentState.modalOpen === 'mobileMenu') {
    return `
      <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md" onclick="if(event.target === this) closeModal()">
        <div class="bg-surfaceContainer text-onSurface rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-white/15">
          <div class="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
            <div class="flex items-center gap-3">
              <img src="1logo.jpg" class="w-8 h-8 rounded-full object-cover border border-white/20" alt="Logo">
              <h3 class="font-display text-xl font-bold text-white">${window.examConfig.brand.name} Navigation</h3>
            </div>
            <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          <div class="space-y-2 mb-6 font-sans text-sm font-medium">
            <button onclick="closeModal(); renderHome()" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-cubes text-primary"></i> 3D Workbooks Showcase</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); openModal('trackPicker')" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-layer-group text-primary"></i> Exam Tracks &amp; Mocks</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); openTeamPage()" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-users text-primary"></i> Team Goteshwaraie</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); openModal('syllabus')" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-book-open text-primary"></i> Curriculum &amp; Syllabus</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); openModal('analytics')" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-chart-line text-tertiary"></i> Telemetry &amp; Analytics</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); openModal('bookmarks')" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-bookmark text-amber-400"></i> Bookmarked Questions (${(currentState.userStorage.bookmarks || []).length})</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
            <button onclick="closeModal(); renderSearch()" class="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/10 text-onSurface transition-colors text-left cursor-pointer">
              <span class="flex items-center gap-3"><i class="fas fa-search text-primary"></i> Search Question Bank</span>
              <i class="fas fa-chevron-right text-white/40 text-xs"></i>
            </button>
          </div>

          <div class="pt-4 border-t border-white/10">
            <button onclick="closeModal(); openModal('dashboard')"
                    class="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer">
              Open Candidate Dashboard
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (currentState.modalOpen === 'syllabus') {
    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md" onclick="if(event.target === this) closeModal()">
        <div class="bg-white text-slate-900 rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-10 shadow-2xl border border-white/40">
          <div class="flex items-start justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-1">OFFICIAL SYLLABUS DOMAINS</div>
              <h3 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">${cat.title} Curriculum</h3>
            </div>
            <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          <div class="space-y-4 mb-8">
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Unit 1: Introduction to Securities &amp; Derivatives Markets</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">Weight: 10%</span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">Regulatory framework, primary vs secondary markets, exchange architecture, and investor protection mechanisms.</p>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Unit 2: Trade Execution, Matching &amp; Clearing Corporations</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">Weight: 25%</span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">Order life cycle, NEAT/BOLT matching engines, Clearing Corporations (NSCCL/ICCL), netting algorithms, and custodial confirmations.</p>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Unit 3: Settlement Life Cycle &amp; Shortage Handling</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">Weight: 25%</span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">T+1 rolling settlement cycle, pay-in/pay-out of funds and securities, delivery shortages, internal auctions, and penalty structures.</p>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Unit 4: Risk Containment &amp; Margining Infrastructure</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">Weight: 25%</span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">Value-at-Risk (VaR), Extreme Loss Margins (ELM), Mark-to-Market (MTM), Core Settlement Guarantee Fund (SGF), and member collateral.</p>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Unit 5: Regulatory Compliance, Inspections &amp; Investor Redressal</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">Weight: 15%</span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">SEBI Act, SCRA, Depository Act, SCORES redressal system, internal audits, and anti-money laundering (PMLA) compliances.</p>
            </div>
          </div>

          <button onclick="closeModal()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer">
            Done Reading
          </button>
        </div>
      </div>
    `;
  }

  if (currentState.modalOpen === 'analytics') {
    const completedCount = Object.keys(userStorage.completedSets || {}).length;
    const totalTests = (window.examConfig && window.examConfig.stats && window.examConfig.stats.totalTests) || 50;
    const avgAccuracy = userStorage.telemetry?.accuracy || 72;

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md" onclick="if(event.target === this) closeModal()">
        <div class="bg-white text-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-10 shadow-2xl border border-white/40">
          <div class="flex items-start justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-1">CANDIDATE TELEMETRY</div>
              <h3 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Performance Metrics</h3>
            </div>
            <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-4 mb-6">
            <div class="p-5 rounded-2xl bg-blue-50 border border-blue-200">
              <div class="text-3xl font-display font-black text-blue-900 mb-1">${avgAccuracy}%</div>
              <div class="text-xs font-mono font-bold text-slate-600 uppercase">Average Accuracy</div>
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="text-3xl font-display font-black text-slate-900 mb-1">${completedCount} of ${totalTests}</div>
              <div class="text-xs font-mono font-bold text-slate-600 uppercase">Completed Papers</div>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed mb-6 font-medium">
            <span class="font-bold block mb-1">Weak Area Recommendation:</span>
            Historical simulation data suggests focusing on <strong>Settlement Margins &amp; T+1 Defaults</strong>. Score improvement rate is currently +8.4% this week.
          </div>

          <button onclick="closeModal()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer">
            Close Metrics
          </button>
        </div>
      </div>
    `;
  }

  if (currentState.modalOpen === 'bookmarks') {
    const bookmarks = userStorage.bookmarks || [];

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md" onclick="if(event.target === this) closeModal()">
        <div class="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-10 shadow-2xl border border-white/40">
          <div class="flex items-start justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-1">REVISION TRAY</div>
              <h3 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Bookmarked Questions (${bookmarks.length})</h3>
            </div>
            <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          ${bookmarks.length === 0 ? `
            <div class="p-12 text-center text-slate-500 font-mono text-xs">
              <i class="fas fa-bookmark text-3xl text-slate-300 mb-3 block"></i>
              No bookmarked questions yet. Click the bookmark icon during test simulation to review difficult questions here.
            </div>
          ` : `
            <div class="space-y-4 mb-6">
              ${bookmarks.map(bId => `
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div class="font-mono text-xs font-bold text-blue-700">Question ${bId}</div>
                    <div class="text-xs text-slate-600">Saved for targeted revision</div>
                  </div>
                  <button onclick="toggleBookmark('${bId}')" class="text-xs text-red-500 hover:text-red-700 font-mono cursor-pointer">Remove</button>
                </div>
              `).join('')}
            </div>
          `}

          <button onclick="closeModal()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer">
            Close Bookmarks
          </button>
        </div>
      </div>
    `;
  }

  if (currentState.modalOpen === 'dashboard') {
    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md" onclick="if(event.target === this) closeModal()">
        <div class="bg-white text-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-10 shadow-2xl border border-white/40">
          <div class="flex items-start justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <div class="font-mono text-xs uppercase tracking-widest text-blue-600 font-bold mb-1">CANDIDATE PORTAL</div>
              <h3 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Dashboard Overview</h3>
            </div>
            <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>

          <div class="space-y-4 mb-8">
            <div class="p-5 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between">
              <div>
                <div class="font-bold text-slate-900">Active Curriculum: ${cat.title}</div>
                <div class="text-xs text-slate-600">${cat.series} Regulatory Certification</div>
              </div>
              <span class="text-xs font-mono font-bold text-blue-800 bg-blue-200 px-3 py-1 rounded-full">ACTIVE</span>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-slate-900">Certification Readiness Level</span>
                <span class="font-mono font-bold text-emerald-700">74% Proficient</span>
              </div>
              <div class="w-full bg-slate-200 rounded-full h-2">
                <div class="bg-emerald-500 h-2 rounded-full" style="width: 74%;"></div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <button onclick="closeModal(); renderCategorySetsView(currentState.currentCategory)" class="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer">
              Continue Tests
            </button>
            <button onclick="closeModal()" class="bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider cursor-pointer">
              Close
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}
window.renderModalContent = renderModalContent;

// -------------------------------------------------------------
// Book Preview Modal Interaction & Syllabus Download
// -------------------------------------------------------------
const modalBackdrop = document.getElementById('book-modal-backdrop');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalCoverImg = document.getElementById('modal-cover-img');
const modalCoverHalo = document.getElementById('modal-cover-halo');
const modalSeriesBadge = document.getElementById('modal-series-badge');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalMetricPass = document.getElementById('modal-metric-pass');
const modalMetricMcq = document.getElementById('modal-metric-mcq');
const modalMetricDuration = document.getElementById('modal-metric-duration');
const modalMetricNegative = document.getElementById('modal-metric-negative');
const modalDesc = document.getElementById('modal-desc');
const modalPrimaryBtn = document.getElementById('modal-primary-btn');
const modalSecondaryBtn = document.getElementById('modal-secondary-btn');

let isModalOpen = false;
let activeModalConfig = SERIES_CONFIGS[0];

function downloadSyllabusGuide(cfg) {
  const category = (window.examConfig && window.examConfig.categories || []).find(c => c.code === cfg.categoryCode);
  const setsList = category && category.sets
    ? category.sets.map((s, idx) => `  ${idx + 1}. ${s.name} [${s.type}] — ${s.questions} Qs (${s.duration}): ${s.description}`).join('\n')
    : '  See platform for full practice sets.';

  const content = [
    `GOTESHWARAIE — OFFICIAL NISM CERTIFICATION GUIDE`,
    `==========================================================`,
    `Series       : ${cfg.seriesBadge}`,
    `Examination  : ${cfg.fullTitle || cfg.title}`,
    `Passing Score: ${cfg.passScore}`,
    `Questions    : ${cfg.questions}`,
    `Duration     : ${cfg.duration}`,
    `Negative Mark: ${cfg.negative} (0.25 per wrong answer)`,
    ``,
    `OVERVIEW`,
    `--------`,
    cfg.subtitle,
    ``,
    cfg.desc,
    ``,
    `AVAILABLE MOCK TEST SETS`,
    `------------------------`,
    setsList,
    ``,
    `Built by Goteshwaraie (NISM PGDM 2026-28)`
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NISM-${cfg.id.toUpperCase()}-Syllabus-Guide.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${cfg.seriesBadge} Syllabus & Guide`);
}
window.downloadSyllabusGuide = downloadSyllabusGuide;

function openBookModal(configOrId) {
  let cfg = configOrId;
  if (typeof configOrId === 'string') {
    cfg = SERIES_CONFIGS.find(c => c.id === configOrId || c.alias.includes(configOrId)) || SERIES_CONFIGS[0];
  }
  activeModalConfig = cfg;

  if (modalCoverImg) {
    modalCoverImg.onerror = () => {
      if (cfg.fallbackImageSrc && modalCoverImg.src !== cfg.fallbackImageSrc) {
        modalCoverImg.src = cfg.fallbackImageSrc;
      }
    };
    modalCoverImg.src = cfg.imageSrc || cfg.fallbackImageSrc || '';
  }
  if (modalSeriesBadge) {
    modalSeriesBadge.textContent = cfg.seriesBadge;
    modalSeriesBadge.className = `px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider font-mono uppercase border ${cfg.badgeClass}`;
  }
  if (modalCoverHalo) {
    modalCoverHalo.className = `absolute -inset-6 rounded-3xl opacity-50 blur-3xl transition duration-500 bg-gradient-to-tr ${cfg.haloClass}`;
  }
  if (modalTitle) modalTitle.textContent = cfg.fullTitle || cfg.title.replace(/\n/g, ' ');
  if (modalSubtitle) modalSubtitle.textContent = cfg.subtitle;
  if (modalMetricPass) modalMetricPass.textContent = cfg.passScore;
  if (modalMetricMcq) modalMetricMcq.textContent = cfg.questions;
  if (modalMetricDuration) modalMetricDuration.textContent = cfg.duration;
  if (modalMetricNegative) modalMetricNegative.textContent = cfg.negative;
  if (modalDesc) modalDesc.textContent = cfg.desc;

  if (modalBackdrop) {
    modalBackdrop.classList.add('active');
    modalBackdrop.setAttribute('aria-hidden', 'false');
  }
  isModalOpen = true;
}
window.openBookModal = openBookModal;

function closeBookModal() {
  if (modalBackdrop) {
    modalBackdrop.classList.remove('active');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }
  isModalOpen = false;
}
window.closeBookModal = closeBookModal;

if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeBookModal);
}
if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeBookModal();
  });
}
if (modalPrimaryBtn) {
  modalPrimaryBtn.addEventListener('click', () => {
    const cfg = activeModalConfig || SERIES_CONFIGS[0];
    closeBookModal();
    renderCategorySetsView(cfg.categoryCode || 'SORM');
  });
}
if (modalSecondaryBtn) {
  modalSecondaryBtn.addEventListener('click', () => {
    const cfg = activeModalConfig || SERIES_CONFIGS[0];
    currentState.currentCategory = cfg.categoryCode || 'SORM';
    downloadSyllabusGuide(cfg);
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isModalOpen) {
    closeBookModal();
  }
});

// -------------------------------------------------------------
// Wordmark Intro Animation (Web Animations API)
// -------------------------------------------------------------
const wordmarkEl = document.getElementById('wordmark');
if (wordmarkEl) {
  wordmarkEl.animate([
    { opacity: 0, transform: 'translateX(-50%) translateY(4vh)', filter: 'blur(14px)' },
    { opacity: 1, transform: 'translateX(-50%) translateY(0)', filter: 'blur(0px)' }
  ], {
    duration: 1400,
    delay: 150,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    fill: 'forwards'
  });
}

// -------------------------------------------------------------
// Canvas Texture Generation Functions (Exact from Final Design)
// -------------------------------------------------------------
function applyLinenGrain(ctx, width, height, opacity = 0.04) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const len = data.length;
  for (let i = 0; i < len; i += 4) {
    const noise = (Math.random() - 0.5) * 255 * opacity;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
}

function generateFrontCoverTexture(THREE, cfg) {
  const W = 2048;
  const H = 2950;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Base Dark Cover Body
  ctx.fillStyle = cfg.themeColor;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle cloth weave background gradient
  const bodyGrad = ctx.createLinearGradient(0, 0, W, H);
  bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  bodyGrad.addColorStop(0.4, 'rgba(0, 0, 0, 0.0)');
  bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, W, H);

  // 3. Top Header Ivory Tint Field with Elegant Curve
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, 830);
  ctx.bezierCurveTo(W * 0.65, 960, W * 0.35, 950, 0, 750);
  ctx.closePath();
  ctx.fillStyle = cfg.topTint;
  ctx.fill();
  // Neutral-to-slightly-warm white veil so light header areas stay clean without grey-lavender cast
  ctx.fillStyle = 'rgba(255, 253, 248, 0.55)';
  ctx.fill();
  ctx.restore();

  // 4. Polished Metallic Gold Swash Ribbon (original bright yellow-gold)
  ctx.save();
  const goldSwash = ctx.createLinearGradient(0, 700, W, 1050);
  goldSwash.addColorStop(0, '#ca8a04');
  goldSwash.addColorStop(0.2, '#fef08a');
  goldSwash.addColorStop(0.5, '#a16207');
  goldSwash.addColorStop(0.8, '#eab308');
  goldSwash.addColorStop(1, '#854d0e');

  ctx.beginPath();
  ctx.moveTo(0, 710);
  ctx.bezierCurveTo(W * 0.35, 920, W * 0.65, 910, W, 800);
  ctx.lineTo(W, 910);
  ctx.bezierCurveTo(W * 0.65, 1070, W * 0.35, 1050, 0, 870);
  ctx.closePath();
  ctx.fillStyle = goldSwash;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  // 5. SEBI / NISM Ribbon Seal (Top Left)
  ctx.save();
  const cx = 600;
  const cy = 410;
  const r = 210;

  const sealGlow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.08);
  sealGlow.addColorStop(0, 'rgba(2, 132, 199, 0.22)');
  sealGlow.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = sealGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
  ctx.fill();

  const sealGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  sealGrad.addColorStop(0, '#0284c7');
  sealGrad.addColorStop(0.4, '#0369a1');
  sealGrad.addColorStop(1, '#075985');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = sealGrad;
  ctx.fill();

  ctx.lineWidth = 7;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#034375';
  ctx.fillRect(cx - 270, cy + 18, 540, 92);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 270, cy + 18, 540, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Certification', cx, cy + 64);

  ctx.font = '900 74px "Playfair Display", Georgia, serif';
  ctx.fillText('NISM', cx, cy - 65);

  ctx.font = '600 28px Inter, sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('★ ★ ★', cx, cy + 140);
  ctx.restore();

  // 6. Polished Gold Medallion with Roman Numeral (Top Right)
  ctx.save();
  const bx = 1560;
  const by = 410;
  const br = 210;

  const goldDisc = ctx.createLinearGradient(bx - br, by - br, bx + br, by + br);
  goldDisc.addColorStop(0, '#fef08a');
  goldDisc.addColorStop(0.3, '#eab308');
  goldDisc.addColorStop(0.65, '#ca8a04');
  goldDisc.addColorStop(1, '#78350f');

  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fillStyle = goldDisc;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(bx, by, br - 36, 0, Math.PI * 2);
  ctx.fillStyle = cfg.themeColor;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 88px "Inter", "JetBrains Mono", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.fillText(cfg.roman, bx, by - 6);

  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('WORKBOOK', bx, by + 68);
  ctx.restore();

  // 7. Book Main Title
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 120px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  const lines = cfg.title.split('\n');
  const startY = 1360;
  const lineHeight = 150;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 170, startY + idx * lineHeight);
  });

  ctx.fillStyle = '#eab308';
  ctx.fillRect(170, startY + lines.length * lineHeight + 20, 260, 8);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '600 38px Inter, sans-serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 8;
  ctx.fillText(cfg.seriesBadge + ' • OFFICIAL WORKBOOK', 170, startY + lines.length * lineHeight + 50);
  ctx.restore();

  // 8. Security Guilloche / Seal Watermark on lower cover
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2.5;
  const gX = 1620;
  const gY = 2100;
  for (let rG = 50; rG <= 260; rG += 35) {
    ctx.beginPath();
    ctx.arc(gX, gY, rG, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 9. Lower Footer White Banner
  ctx.save();
  const footerH = 340;
  ctx.fillStyle = '#f5f3ee';
  ctx.fillRect(0, H - footerH, W, footerH);

  const goldTrim = ctx.createLinearGradient(0, 0, W, 0);
  goldTrim.addColorStop(0, '#ca8a04');
  goldTrim.addColorStop(0.5, '#fef08a');
  goldTrim.addColorStop(1, '#a16207');
  ctx.fillStyle = goldTrim;
  ctx.fillRect(0, H - footerH, W, 8);

  ctx.fillStyle = '#0f2356';
  ctx.font = '900 136px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('NISM', 170, H - footerH / 2 + 5);

  ctx.fillStyle = '#1e3a8a';
  ctx.font = '700 34px Inter, sans-serif';
  ctx.fillText('National Institute of Securities Markets', 640, H - footerH / 2 - 28);
  ctx.font = '500 27px Inter, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('An Educational Initiative of SEBI • Official Curriculum Edition', 640, H - footerH / 2 + 30);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(1680, H - footerH + 85, 200, 160);
  ctx.fillStyle = '#334155';
  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TAXMANN', 1780, H - footerH + 175);
  ctx.restore();

  // 10. Realistic Hardcover Edge Bevel & Spine Hinge Joint Indentation
  ctx.save();
  const hingeX = 85;
  const hingeGrad = ctx.createLinearGradient(hingeX - 15, 0, hingeX + 15, 0);
  hingeGrad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  hingeGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.18)');
  hingeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
  ctx.fillStyle = hingeGrad;
  ctx.fillRect(hingeX - 15, 0, 30, H);

  const foreGrad = ctx.createLinearGradient(W - 45, 0, W, 0);
  foreGrad.addColorStop(0, 'rgba(0,0,0,0)');
  foreGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = foreGrad;
  ctx.fillRect(W - 45, 0, 45, H);

  // Subtle top/bottom board edge shading for physical hardcover depth
  const topEdgeGrad = ctx.createLinearGradient(0, 0, 0, 32);
  topEdgeGrad.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
  topEdgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topEdgeGrad;
  ctx.fillRect(0, 0, W, 32);

  const botEdgeGrad = ctx.createLinearGradient(0, H - 36, 0, H);
  botEdgeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  botEdgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = botEdgeGrad;
  ctx.fillRect(0, H - 36, W, 36);

  applyLinenGrain(ctx, W, H, 0.04);
  ctx.restore();

  // Store lightweight fallback thumbnail for modal cover if external image fails
  try {
    const thumb = document.createElement('canvas');
    thumb.width = 480;
    thumb.height = 691;
    const tctx = thumb.getContext('2d');
    tctx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
    cfg.fallbackImageSrc = thumb.toDataURL('image/jpeg', 0.88);
  } catch (err) {}

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function generateFrontRoughnessMap(THREE, cfg) {
  // Linear roughness mask: keeps original matte cover (~0.62) while giving gold areas lower roughness (~0.28) for warm shine
  const scale = 0.25;
  const W = Math.round(2048 * scale);
  const H = Math.round(2950 * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Base cover roughness ~0.62 (158/255)
  ctx.fillStyle = 'rgb(158, 158, 158)';
  ctx.fillRect(0, 0, 2048, 2950);

  // Gold stripe & gold seal (~0.28 roughness = 72/255)
  ctx.fillStyle = 'rgb(72, 72, 72)';
  ctx.beginPath();
  ctx.moveTo(0, 710);
  ctx.bezierCurveTo(2048 * 0.35, 920, 2048 * 0.65, 910, 2048, 800);
  ctx.lineTo(2048, 910);
  ctx.bezierCurveTo(2048 * 0.65, 1070, 2048 * 0.35, 1050, 0, 870);
  ctx.closePath();
  ctx.fill();

  const bx = 1560;
  const by = 410;
  const br = 210;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bx, by, br - 36, 0, Math.PI * 2);
  ctx.fillStyle = 'rgb(158, 158, 158)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgb(72, 72, 72)';
  ctx.stroke();

  const lines = cfg.title.split('\n');
  const startY = 1360;
  const lineHeight = 150;
  ctx.fillStyle = 'rgb(72, 72, 72)';
  ctx.fillRect(170, startY + lines.length * lineHeight + 20, 260, 8);
  ctx.fillRect(0, 2950 - 340, 2048, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function generateSpineTexture(THREE, cfg) {
  const W = 384;
  const H = 2950;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = cfg.themeColor;
  ctx.fillRect(0, 0, W, H);

  const curveGrad = ctx.createLinearGradient(0, 0, W, 0);
  curveGrad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  curveGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.1)');
  curveGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
  curveGrad.addColorStop(0.8, 'rgba(0, 0, 0, 0.1)');
  curveGrad.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  ctx.fillStyle = curveGrad;
  ctx.fillRect(0, 0, W, H);

  const bandH = 50;
  const goldBand = ctx.createLinearGradient(0, 0, W, 0);
  goldBand.addColorStop(0, '#a16207');
  goldBand.addColorStop(0.5, '#fef08a');
  goldBand.addColorStop(1, '#78350f');

  ctx.fillStyle = goldBand;
  ctx.fillRect(0, 0, W, bandH);
  ctx.fillRect(0, H - bandH, W, bandH);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NISM', W / 2, 210);

  ctx.fillStyle = '#fef08a';
  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillText(cfg.roman, W / 2, 330);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 48px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;

  const flatTitle = (cfg.fullTitle || cfg.title).replace(/\n/g, ' ');
  ctx.fillText(flatTitle.toUpperCase(), 0, 16);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.fillText('2025 ED.', W / 2, H - 190);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 36px "JetBrains Mono", monospace';
  ctx.fillText('TAXMANN', W / 2, H - 120);

  applyLinenGrain(ctx, W, H, 0.04);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function generateBackCoverTexture(THREE, cfg) {
  const W = 2048;
  const H = 2950;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = cfg.themeColor;
  ctx.fillRect(0, 0, W, H);

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, 'rgba(0,0,0,0.25)');
  bgGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(160, 240, W - 320, 1200, 24);
  } else {
    ctx.rect(160, 240, W - 320, 1200);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = '700 48px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('ABOUT THE CERTIFICATION', 240, 360);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '400 42px Inter, sans-serif';
  ctx.fillText(cfg.fullTitle, 240, 470);

  const barX = W - 780;
  const barY = H - 560;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(barX, barY, 580, 340);

  ctx.fillStyle = '#000000';
  let bCursor = barX + 30;
  while (bCursor < barX + 550) {
    const barW = Math.random() > 0.5 ? 6 : 14;
    ctx.fillRect(bCursor, barY + 30, barW, 200);
    bCursor += barW + (Math.random() > 0.5 ? 6 : 10);
  }
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ISBN 978-93-94163-45-8', barX + 290, barY + 290);

  const hingeGrad = ctx.createLinearGradient(W - 85, 0, W - 55, 0);
  hingeGrad.addColorStop(0, 'rgba(255,255,255,0.1)');
  hingeGrad.addColorStop(0.5, 'rgba(0,0,0,0.25)');
  hingeGrad.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = hingeGrad;
  ctx.fillRect(W - 85, 0, 30, H);

  applyLinenGrain(ctx, W, H, 0.035);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function generateSoftShadowTexture(THREE) {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const grad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(0.35, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.05)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.generateMipmaps = true;
  return tex;
}

function createPageTexture(THREE, horizontal = true) {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Natural warm off-white book-paper base
  ctx.fillStyle = '#f2ecdf';
  ctx.fillRect(0, 0, W, H);

  // Faint stacked-paper line texture (smooth, low-contrast)
  const step = 2;
  for (let i = 0; i < W; i += step) {
    const isDarker = (i / step) % 2 === 0;
    const shade = (isDarker ? 0.032 : 0.012) + ((i * 13) % 9) * 0.003;
    ctx.fillStyle = `rgba(90, 70, 45, ${shade})`;
    if (horizontal) {
      ctx.fillRect(0, i, W, 1);
    } else {
      ctx.fillRect(i, 0, 1, H);
    }
  }

  // Subtle ambient occlusion where pages meet the front and back covers
  const shadowGrad = horizontal
    ? ctx.createLinearGradient(0, 0, 0, H)
    : ctx.createLinearGradient(0, 0, W, 0);
  shadowGrad.addColorStop(0, 'rgba(45, 36, 24, 0.14)');
  shadowGrad.addColorStop(0.08, 'rgba(45, 36, 24, 0.04)');
  shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.0)');
  shadowGrad.addColorStop(0.92, 'rgba(45, 36, 24, 0.04)');
  shadowGrad.addColorStop(1, 'rgba(45, 36, 24, 0.15)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function createCoverSurfaceMap(THREE) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Subtle woven linen + paper grain pattern
      const weave = ((x % 4 === 0 ? 8 : -4) + (y % 4 === 0 ? 8 : -4));
      const grain = (Math.random() - 0.5) * 24;
      const val = Math.min(255, Math.max(0, 185 + weave + grain));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 8);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

// -------------------------------------------------------------
// Fallback Strategy if Three.js / WebGL Fails to Load
// -------------------------------------------------------------
function renderThreeFallback(container, reason) {
  console.warn('3D rendering unavailable, showing static exam tracks fallback:', reason);
  if (!container) return;
  container.style.cursor = 'default';
  container.style.overflowY = 'auto';
  container.innerHTML = `
    <div class="w-full h-full flex flex-col items-center justify-end sm:justify-center px-4 sm:px-8 pt-28 pb-8 overflow-y-auto">
      <div class="max-w-5xl w-full">
        <div class="mb-5 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-500/15 border border-amber-400/30 backdrop-blur-md">
          <div class="flex items-center gap-2.5 text-xs font-mono text-amber-200">
            <i class="fas fa-cube text-amber-400"></i>
            <span>3D rendering unavailable — showing interactive NISM workbook catalog</span>
          </div>
          <button onclick="openModal('trackPicker')" class="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 font-semibold text-xs cursor-pointer">
            Proceed to Exam Sets →
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${SERIES_CONFIGS.map(cfg => `
            <div class="glass-dark-panel glass-dark-panel-hover rounded-2xl p-5 flex flex-col justify-between cursor-pointer"
                 onclick="openBookModal('${cfg.id}')">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase border ${cfg.badgeClass}">${cfg.seriesBadge}</span>
                  <span class="text-xs font-mono text-white/60">${cfg.passScore} Pass</span>
                </div>
                <h3 class="font-display text-lg font-bold text-white mb-1">${cfg.fullTitle}</h3>
                <p class="text-xs text-onSurfaceVariant leading-relaxed mb-4">${cfg.subtitle}</p>
              </div>
              <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span class="font-mono text-primary">${cfg.questions} · ${cfg.duration}</span>
                <button type="button" onclick="event.stopPropagation(); renderCategorySetsView('${cfg.categoryCode}')"
                        class="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs cursor-pointer">
                  Start Mock Test
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// Three.js 3D Interactive Book Showcase Initialization
// -------------------------------------------------------------
async function initThreeShowcase() {
  const container = document.getElementById('webgl-container');
  if (!container) return;

  try {
    const [THREE, roomMod] = await Promise.all([
      import('three'),
      import('three/addons/environments/RoomEnvironment.js')
    ]);
    const { RoomEnvironment } = roomMod;

    const TOTAL_BOOKS = 32;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const foreEdgeTex = createPageTexture(THREE, true);
    const topBottomTex = createPageTexture(THREE, false);
    const softShadowTex = generateSoftShadowTexture(THREE);
    const coverSurfaceMap = createCoverSurfaceMap(THREE);

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      width < height ? 42 : 21,
      width / height,
      0.1,
      100
    );
    camera.position.set(3.4, 1.9, 7.2);
    camera.lookAt(-1.2, -0.1, -0.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Environment & Lighting (Exact original lighting & soft cover shading)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.28;

    const ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.34);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.24);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2dc', 1.08);
    keyLight.position.set(-3.5, 5.2, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 0.55);
    rimLight.position.set(5.2, 2.4, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#cbd5e1', 0.28);
    fillLight.position.set(0, -3.0, 4.2);
    scene.add(fillLight);

    const floorLight = new THREE.PointLight('#3b82f6', 0.45, 14);
    floorLight.position.set(1.0, -3.5, 1.0);
    scene.add(floorLight);

    // Textures for all 6 NISM series (max anisotropy for crisp angled text)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    foreEdgeTex.anisotropy = maxAnisotropy;
    topBottomTex.anisotropy = maxAnisotropy;

    const seriesAssets = SERIES_CONFIGS.map(cfg => {
      const frontTex = generateFrontCoverTexture(THREE, cfg);
      frontTex.anisotropy = maxAnisotropy;

      const frontRoughnessMap = generateFrontRoughnessMap(THREE, cfg);
      frontRoughnessMap.anisotropy = maxAnisotropy;

      const spineTex = generateSpineTexture(THREE, cfg);
      spineTex.anisotropy = maxAnisotropy;

      const backTex = generateBackCoverTexture(THREE, cfg);
      backTex.anisotropy = maxAnisotropy;

      return { frontTex, frontRoughnessMap, spineTex, backTex };
    });

    // Original Paperback Box Geometry
    const bookGeo = new THREE.BoxGeometry(1.36, 1.96, 0.225, 4, 4, 2);

    const foreEdgeMat = new THREE.MeshStandardMaterial({
      map: foreEdgeTex,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.22
    });
    const topBottomMat = new THREE.MeshStandardMaterial({
      map: topBottomTex,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.22
    });

    const seriesMaterialSets = SERIES_CONFIGS.map((cfg, idx) => {
      const assets = seriesAssets[idx];

      const spineMat = new THREE.MeshPhysicalMaterial({
        map: assets.spineTex,
        bumpMap: coverSurfaceMap,
        bumpScale: 0.002,
        roughnessMap: coverSurfaceMap,
        roughness: 0.66,
        clearcoat: 0.12,
        clearcoatRoughness: 0.42,
        reflectivity: 0.32,
        envMapIntensity: 0.40
      });

      const coverMat = new THREE.MeshPhysicalMaterial({
        map: assets.frontTex,
        bumpMap: coverSurfaceMap,
        bumpScale: 0.0022,
        roughnessMap: assets.frontRoughnessMap,
        roughness: 1.0,
        metalness: 0.0,
        clearcoat: 0.22,
        clearcoatRoughness: 0.30,
        reflectivity: 0.35,
        envMapIntensity: 0.42
      });

      const backMat = new THREE.MeshPhysicalMaterial({
        map: assets.backTex,
        bumpMap: coverSurfaceMap,
        bumpScale: 0.002,
        roughnessMap: coverSurfaceMap,
        roughness: 0.70,
        clearcoat: 0.08,
        clearcoatRoughness: 0.50,
        envMapIntensity: 0.38
      });

      return [
        foreEdgeMat,
        spineMat,
        topBottomMat,
        topBottomMat,
        coverMat,
        backMat
      ];
    });

    const softShadowGeo = new THREE.PlaneGeometry(1.8, 2.4);
    const softShadowMat = new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    const books = [];
    const raycastMeshes = [];

    for (let i = 0; i < TOTAL_BOOKS; i++) {
      const seriesIndex = i % SERIES_CONFIGS.length;
      const cfg = SERIES_CONFIGS[seriesIndex];
      const materials = seriesMaterialSets[seriesIndex];

      const mesh = new THREE.Mesh(bookGeo, materials);
      mesh.position.set(0, 0, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const shadowPlane = new THREE.Mesh(softShadowGeo, softShadowMat);
      shadowPlane.position.set(-0.04, -0.06, -0.13);
      mesh.add(shadowPlane);

      mesh.userData = {
        index: i,
        seriesId: cfg.id,
        config: cfg
      };
      raycastMeshes.push(mesh);

      const group = new THREE.Group();
      group.position.set(1.55 + i * -0.5, -1.05, 0.9 + i * -0.2);
      group.rotation.y = 0.32;
      group.add(mesh);
      scene.add(group);

      books.push({
        index: i,
        group,
        mesh,
        config: cfg,
        seriesId: cfg.id,
        y: 0,
        vy: 0,
        z: 0,
        vz: 0
      });
    }

    // Pointer state & Raycaster
    let pointerX = -99999;
    let pointerY = -99999;
    let pointerInWindow = false;
    let lastPointerTime = performance.now();

    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2(-9999, -9999);

    function isHeroInteractive() {
      return currentState.view === 'home' && !isModalOpen && !currentState.modalOpen;
    }

    container.addEventListener('pointermove', e => {
      if (!isHeroInteractive()) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerInWindow = true;
      lastPointerTime = performance.now();

      ndcPointer.x = (e.clientX / width) * 2 - 1;
      ndcPointer.y = -(e.clientY / height) * 2 + 1;

      raycaster.setFromCamera(ndcPointer, camera);
      const intersects = raycaster.intersectObjects(raycastMeshes, false);
      if (intersects.length > 0) {
        container.classList.add('cursor-book');
      } else {
        container.classList.remove('cursor-book');
      }
    });

    window.addEventListener('pointerleave', () => {
      pointerInWindow = false;
      container.classList.remove('cursor-book');
    });

    window.addEventListener('blur', () => {
      pointerInWindow = false;
      container.classList.remove('cursor-book');
    });

    let pointerDownPos = { x: 0, y: 0 };
    container.addEventListener('pointerdown', e => {
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    });

    container.addEventListener('pointerup', e => {
      if (!isHeroInteractive()) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;

      const mouseNDC = new THREE.Vector2(
        (e.clientX / width) * 2 - 1,
        -(e.clientY / height) * 2 + 1
      );

      raycaster.setFromCamera(mouseNDC, camera);
      const intersects = raycaster.intersectObjects(raycastMeshes, false);

      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const bookInfo = hitMesh.userData;
        if (bookInfo && bookInfo.config) {
          openBookModal(bookInfo.config);
        }
      }
    });

    // Resize handling
    window.addEventListener('resize', () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.fov = width < height ? 42 : 21;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    });

    // Clean GPU disposal on page unload
    window.addEventListener('pagehide', () => {
      bookGeo.dispose();
      softShadowGeo.dispose();
      foreEdgeTex.dispose();
      topBottomTex.dispose();
      softShadowTex.dispose();
      coverSurfaceMap.dispose();
      foreEdgeMat.dispose();
      topBottomMat.dispose();
      softShadowMat.dispose();
      seriesAssets.forEach(a => {
        a.frontTex.dispose();
        a.frontRoughnessMap.dispose();
        a.spineTex.dispose();
        a.backTex.dispose();
      });
      seriesMaterialSets.forEach(mats => {
        mats[1].dispose();
        mats[4].dispose();
        mats[5].dispose();
      });
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    });

    // Spring constants & animation loop (Exact K = 70, C = 12.5)
    const K = 70;
    const C = 12.5;
    const tempVec = new THREE.Vector3();

    let prevTime = performance.now();
    const startTime = performance.now();
    threeAnimActive = true;
    resetAnimClock = () => {
      prevTime = performance.now();
    };

    function animate() {
      requestAnimationFrame(animate);
      if (!threeAnimActive || currentState.view !== 'home') return;

      const now = performance.now();
      const elapsedTotal = (now - startTime) / 1000;
      let dt = (now - prevTime) / 1000;
      prevTime = now;
      if (dt > 0.05) dt = 0.05;

      const idleDuration = (now - lastPointerTime) / 1000;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      const isIdle = (idleDuration > 4.0 || isCoarse) && !isModalOpen && !currentState.modalOpen;

      let activePointerX = pointerX;
      let activePointerY = pointerY;
      let activePointerActive = pointerInWindow && !isModalOpen && !currentState.modalOpen;

      if (isIdle && books.length > 30) {
        const u = (Math.sin(elapsedTotal * 0.45) + 1) / 2;
        const bA = books[29];
        const bB = books[1];
        if (bA && bB) {
          tempVec.set(0, 0.1, 0);
          bA.mesh.getWorldPosition(tempVec);
          tempVec.project(camera);
          const pAx = (tempVec.x * 0.5 + 0.5) * width;
          const pAy = (-tempVec.y * 0.5 + 0.5) * height;

          tempVec.set(0, 0.1, 0);
          bB.mesh.getWorldPosition(tempVec);
          tempVec.project(camera);
          const pBx = (tempVec.x * 0.5 + 0.5) * width;
          const pBy = (-tempVec.y * 0.5 + 0.5) * height;

          activePointerX = pAx + (pBx - pAx) * u;
          activePointerY = pAy + (pBy - pAy) * u;
          activePointerActive = true;
        }
      }

      const s = Math.max(width, height) * 0.09;
      const sSq = s * s;

      for (let i = 0; i < books.length; i++) {
        const b = books[i];

        let waveLift = 0;
        if (activePointerActive) {
          tempVec.set(0, 0.1, 0);
          b.mesh.getWorldPosition(tempVec);
          tempVec.project(camera);
          const sx = (tempVec.x * 0.5 + 0.5) * width;
          const sy = (-tempVec.y * 0.5 + 0.5) * height;

          const dx = sx - activePointerX;
          const dy = (sy - activePointerY) * 0.55;
          const distSq = dx * dx + dy * dy;
          const influence = Math.exp(-distSq / sSq);
          waveLift = 0.85 * influence;
        }

        const targetY = waveLift;
        const targetZ = waveLift * 0.38;

        const subSteps = 4;
        const h = dt / subSteps;
        for (let step = 0; step < subSteps; step++) {
          const forceY = (targetY - b.y) * K - b.vy * C;
          b.vy += forceY * h;
          b.y += b.vy * h;

          const forceZ = (targetZ - b.z) * K - b.vz * C;
          b.vz += forceZ * h;
          b.z += b.vz * h;
        }

        b.mesh.position.y = b.y;
        b.mesh.position.z = b.z;
        b.mesh.rotation.x = -b.vy * 0.012;
      }

      renderer.render(scene, camera);
    }

    animate();
  } catch (err) {
    renderThreeFallback(container, err);
  }
}

initThreeShowcase();
