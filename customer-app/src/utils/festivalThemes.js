// Dynamic Festival & Special-Day Theme Engine
// Automatically picks the active theme from the current date + user's city/region.
// Variable-date lunar/solar Indian festivals include accurate lookup tables for 2025-2028.

const VARIABLE_DATES = {
  pongal: [
    { start: '2025-01-13', end: '2025-01-16' },
    { start: '2026-01-13', end: '2026-01-16' },
    { start: '2027-01-14', end: '2027-01-17' },
    { start: '2028-01-14', end: '2028-01-17' },
  ],
  holi: [
    { start: '2025-03-12', end: '2025-03-15' },
    { start: '2026-03-02', end: '2026-03-05' },
    { start: '2027-03-20', end: '2027-03-23' },
    { start: '2028-03-09', end: '2028-03-12' },
  ],
  eid: [
    // Eid al-Fitr
    { start: '2025-03-29', end: '2025-04-01' },
    { start: '2026-03-19', end: '2026-03-22' },
    { start: '2027-03-08', end: '2027-03-11' },
    { start: '2028-02-25', end: '2028-02-28' },
    // Eid al-Adha
    { start: '2025-06-05', end: '2025-06-08' },
    { start: '2026-05-25', end: '2026-05-28' },
    { start: '2027-05-15', end: '2027-05-18' },
    { start: '2028-05-03', end: '2028-05-06' },
  ],
  onam: [
    { start: '2025-09-02', end: '2025-09-06' },
    { start: '2026-08-23', end: '2026-08-27' },
    { start: '2027-09-10', end: '2027-09-14' },
    { start: '2028-08-30', end: '2028-09-03' },
  ],
  diwali: [
    { start: '2025-10-18', end: '2025-10-23' },
    { start: '2026-11-05', end: '2026-11-10' },
    { start: '2027-10-27', end: '2027-11-01' },
    { start: '2028-10-15', end: '2028-10-20' },
  ],
};

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function inRanges(isoDate, ranges = []) {
  return ranges.some((r) => isoDate >= r.start && isoDate <= r.end);
}

export const FESTIVAL_THEMES = {
  newyear: {
    id: 'newyear',
    label: 'New Year Party',
    badge: '2027 PARTY',
    emoji: '🎉',
    headline: 'READY. SET. PARTY.',
    subtitle: 'Ring in the New Year with midnight feasts, party combos & fireworks offers',
    headerGradient: 'linear-gradient(160deg, #1b0529 0%, #3d0c59 52%, #1d042e 100%)',
    heroBannerBg: 'linear-gradient(105deg, #220638 0%, #5b107f 48%, #9e1268 100%)',
    accent: '#fc8019',
    accentSoft: '#e879f9',
    decoration: 'fireworks',
    dineoutTitle: 'New Year Eve Gala',
    dineoutSubtitle: 'Celebrate countdown night with curated rooftop tables & live music',
    dineoutBg: 'linear-gradient(135deg, #3c096c 0%, #7b2cbf 45%, #160424 100%)',
    instamartNote: 'Party snacks, mocktails & countdown decor in minutes!',
    promoCards: [
      { id: 'p1', title: 'Hottest Offers', big: '80% OFF', tag: 'LIVE NOW', bg: 'linear-gradient(145deg, #b5179e, #7209b7)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Top Brands, Top Deals', big: 'COMBOS', tag: 'PARTY', bg: 'linear-gradient(145deg, #d90429, #9d0208)', code: 'FEAST150' },
      { id: 'p3', title: 'Host Your Party', big: 'MIN. ₹1000 OFF', tag: 'BULK', bg: 'linear-gradient(145deg, #c9184a, #800f2f)', code: 'FEAST150' },
      { id: 'p4', title: 'Flat ₹200 OFF & More', big: '₹200 OFF', tag: 'COUPON', bg: 'linear-gradient(145deg, #9d4edd, #5a189a)', code: 'FREEDEL' },
    ],
  },
  christmas: {
    id: 'christmas',
    label: 'Christmas Special',
    badge: 'MERRY XMAS',
    emoji: '🎄',
    headline: 'MERRY FEASTS. WARM JOY.',
    subtitle: 'Plum cakes, roasts, festive dinners & cozy treats delivered fast',
    headerGradient: 'linear-gradient(160deg, #1b0a0e 0%, #681220 55%, #143624 100%)',
    heroBannerBg: 'linear-gradient(105deg, #7f1d1d 0%, #991b1b 52%, #14532d 100%)',
    accent: '#fc8019',
    accentSoft: '#fbbf24',
    decoration: 'snow',
    dineoutTitle: 'Christmas Weekend',
    dineoutSubtitle: 'Create delicious memories with your loved ones',
    dineoutBg: 'linear-gradient(135deg, #7a1019 0%, #450a0a 55%, #112a1d 100%)',
    instamartNote: 'Fresh plum cakes, fairy lights & baking kits in minutes!',
    promoCards: [
      { id: 'p1', title: 'Holiday Feasts', big: '60% OFF', tag: 'LIVE NOW', bg: 'linear-gradient(145deg, #991b1b, #7f1d1d)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Bakery Specials', big: 'PLUM CAKES', tag: 'FRESH', bg: 'linear-gradient(145deg, #166534, #14532d)', code: 'FEAST150' },
      { id: 'p3', title: 'Family Dinner Box', big: '₹250 OFF', tag: 'GROUP', bg: 'linear-gradient(145deg, #b45309, #92400e)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'HOLIDAY', bg: 'linear-gradient(145deg, #be123c, #881337)', code: 'FREEDEL' },
    ],
  },
  sankranti: {
    id: 'sankranti',
    label: 'Happy Sankranti',
    badge: 'SANKRANTI',
    emoji: '🪁',
    headline: 'SOAR HIGH. FEAST GRAND.',
    subtitle: 'Tilgul sweets, fresh harvest specials & kite-flying party combos',
    headerGradient: 'linear-gradient(160deg, #9a3412 0%, #ea580c 48%, #0369a1 100%)',
    heroBannerBg: 'linear-gradient(105deg, #c2410c 0%, #f59e0b 52%, #0284c7 100%)',
    accent: '#fc8019',
    accentSoft: '#fde047',
    decoration: 'kolam',
    dineoutTitle: 'Sankranti Harvest Brunch',
    dineoutSubtitle: 'Celebrate the harvest festival with traditional family spreads',
    dineoutBg: 'linear-gradient(135deg, #7c2d12 0%, #b45309 50%, #0c4a6e 100%)',
    instamartNote: 'Kites, til-gud, sugarcane & festive puja essentials in minutes!',
    promoCards: [
      { id: 'p1', title: 'Sankranti Deals', big: '55% OFF', tag: 'FESTIVE', bg: 'linear-gradient(145deg, #ea580c, #c2410c)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Tilgul & Sweets', big: 'AT ₹69', tag: 'HARVEST', bg: 'linear-gradient(145deg, #d97706, #b45309)', code: 'FEAST150' },
      { id: 'p3', title: 'Family Thalis', big: '₹150 OFF', tag: 'TRADITION', bg: 'linear-gradient(145deg, #0284c7, #0369a1)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'LIMITED', bg: 'linear-gradient(145deg, #15803d, #166534)', code: 'FREEDEL' },
    ],
  },
  pongal: {
    id: 'pongal',
    label: 'Happy Pongal',
    badge: 'PONGAL',
    emoji: '🌾',
    headline: 'SWEET HARVEST. GRAND FEAST.',
    subtitle: 'Traditional banana-leaf meals, Sakkarai Pongal & festive sweets',
    headerGradient: 'linear-gradient(160deg, #432200 0%, #8a4b00 55%, #1f5c2e 100%)',
    heroBannerBg: 'linear-gradient(105deg, #9a4f00 0%, #d97706 52%, #166534 100%)',
    accent: '#fc8019',
    accentSoft: '#fde047',
    decoration: 'kolam',
    dineoutTitle: 'Pongal Banana Leaf Feast',
    dineoutSubtitle: 'Celebrate harvest joy with authentic South Indian dining',
    dineoutBg: 'linear-gradient(135deg, #78350f 0%, #b45309 50%, #14532d 100%)',
    instamartNote: 'Fresh sugarcane, raw rice, jaggery & flowers delivered fast!',
    promoCards: [
      { id: 'p1', title: 'Harvest Meals', big: '50% OFF', tag: 'FESTIVE', bg: 'linear-gradient(145deg, #c2410c, #9a3412)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Sakkarai Pongal', big: 'AT ₹79', tag: 'SWEET', bg: 'linear-gradient(145deg, #ca8a04, #854d0e)', code: 'FEAST150' },
      { id: 'p3', title: 'South Indian Thali', big: '₹150 OFF', tag: 'TRADITION', bg: 'linear-gradient(145deg, #15803d, #166534)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'PONGAL', bg: 'linear-gradient(145deg, #ea580c, #c2410c)', code: 'FREEDEL' },
    ],
  },
  diwali: {
    id: 'diwali',
    label: 'Happy Diwali',
    badge: 'DIWALI',
    emoji: '🪔',
    headline: 'FESTIVAL OF LIGHTS & FLAVOURS.',
    subtitle: 'Sparkling mithai boxes, royal biryanis & Diwali dinner combos',
    headerGradient: 'linear-gradient(160deg, #270b3d 0%, #6d1f59 52%, #b45309 100%)',
    heroBannerBg: 'linear-gradient(105deg, #3b0764 0%, #9a3412 52%, #d97706 100%)',
    accent: '#fc8019',
    accentSoft: '#fbbf24',
    decoration: 'diyas',
    dineoutTitle: 'Diwali Royal Soirée',
    dineoutSubtitle: 'Dazzle under festive lights with family dining offers',
    dineoutBg: 'linear-gradient(135deg, #4a044e 0%, #92400e 58%, #451a03 100%)',
    instamartNote: 'Diyas, rangoli colours, dry fruits & sweet boxes in minutes!',
    promoCards: [
      { id: 'p1', title: 'Diwali Dhamaka', big: '75% OFF', tag: 'LIVE NOW', bg: 'linear-gradient(145deg, #d97706, #b45309)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Mithai Boxes', big: 'FLAT ₹200', tag: 'GIFTING', bg: 'linear-gradient(145deg, #be185d, #831843)', code: 'FEAST150' },
      { id: 'p3', title: 'Grand Feast', big: 'MIN. ₹500', tag: 'FAMILY', bg: 'linear-gradient(145deg, #7e22ce, #581c87)', code: 'FEAST150' },
      { id: 'p4', title: 'Zero Delivery', big: 'FREE', tag: 'DIWALI', bg: 'linear-gradient(145deg, #ea580c, #9a3412)', code: 'FREEDEL' },
    ],
  },
  holi: {
    id: 'holi',
    label: 'Happy Holi',
    badge: 'HOLI',
    emoji: '🎨',
    headline: 'SPLASH OF COLOURS & TASTE.',
    subtitle: 'Gujiyas, chilled thandai, chaats & vibrant party platters',
    headerGradient: 'linear-gradient(160deg, #4a044e 0%, #9d174d 45%, #0e7490 100%)',
    heroBannerBg: 'linear-gradient(105deg, #db2777 0%, #7c3aed 48%, #0284c7 100%)',
    accent: '#fc8019',
    accentSoft: '#f472b6',
    decoration: 'colors',
    dineoutTitle: 'Holi Sundowner Brunches',
    dineoutSubtitle: 'Celebrate with music, vibrant drinks & festive menus',
    dineoutBg: 'linear-gradient(135deg, #9d174d 0%, #5b21b6 55%, #0c4a6e 100%)',
    instamartNote: 'Organic gulal, pichkaris, thandai & festive snacks fast!',
    promoCards: [
      { id: 'p1', title: 'Colour Splash', big: '60% OFF', tag: 'HOLI', bg: 'linear-gradient(145deg, #ec4899, #be185d)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Thandai & Sweets', big: 'AT ₹69', tag: 'CHILLED', bg: 'linear-gradient(145deg, #06b6d4, #0e7490)', code: 'FEAST150' },
      { id: 'p3', title: 'Party Platters', big: '₹150 OFF', tag: 'SQUAD', bg: 'linear-gradient(145deg, #8b5cf6, #6d28d9)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'LIMITED', bg: 'linear-gradient(145deg, #eab308, #ca8a04)', code: 'FREEDEL' },
    ],
  },
  eid: {
    id: 'eid',
    label: 'Eid Mubarak',
    badge: 'EID',
    emoji: '🌙',
    headline: 'EID MUBARAK FEASTS.',
    subtitle: 'Slow-cooked biryanis, haleem, kebabs & sweet sheer khurma',
    headerGradient: 'linear-gradient(160deg, #052e2b 0%, #0f5132 52%, #111827 100%)',
    heroBannerBg: 'linear-gradient(105deg, #064e3b 0%, #047857 55%, #b45309 100%)',
    accent: '#fc8019',
    accentSoft: '#fbbf24',
    decoration: 'crescent',
    dineoutTitle: 'Eid Grand Dawat',
    dineoutSubtitle: 'Gather family and friends for royal kebabs & biryanis',
    dineoutBg: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #451a03 100%)',
    instamartNote: 'Dates, dry fruits, seviyan & rose milk delivered quickly!',
    promoCards: [
      { id: 'p1', title: 'Biryani Bonanza', big: '60% OFF', tag: 'EID', bg: 'linear-gradient(145deg, #047857, #064e3b)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Kebabs & Haleem', big: 'FLAT ₹150', tag: 'SPECIAL', bg: 'linear-gradient(145deg, #b45309, #78350f)', code: 'FEAST150' },
      { id: 'p3', title: 'Family Dawat', big: '₹250 OFF', tag: 'COMBO', bg: 'linear-gradient(145deg, #0f766e, #115e59)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'MUBARAK', bg: 'linear-gradient(145deg, #16a34a, #15803d)', code: 'FREEDEL' },
    ],
  },
  valentines: {
    id: 'valentines',
    label: "Valentine's Day",
    badge: 'LOVE WEEK',
    emoji: '💖',
    headline: 'MADE WITH LOVE.',
    subtitle: 'Heart-shaped cakes, candlelit treats & cozy dinners for two',
    headerGradient: 'linear-gradient(160deg, #3b0724 0%, #831843 52%, #4c0519 100%)',
    heroBannerBg: 'linear-gradient(105deg, #881337 0%, #be123c 55%, #db2777 100%)',
    accent: '#fc8019',
    accentSoft: '#fda4af',
    decoration: 'hearts',
    dineoutTitle: "Valentine's Candlelight",
    dineoutSubtitle: 'Reserve romantic rooftop tables & desserts for two',
    dineoutBg: 'linear-gradient(135deg, #881337 0%, #9f1239 50%, #3b0724 100%)',
    instamartNote: 'Fresh roses, gourmet chocolates & gift boxes in minutes!',
    promoCards: [
      { id: 'p1', title: 'Date Night Deals', big: '50% OFF', tag: 'LOVE', bg: 'linear-gradient(145deg, #e11d48, #9f1239)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Cakes & Truffles', big: 'AT ₹149', tag: 'SWEET', bg: 'linear-gradient(145deg, #db2777, #9d174d)', code: 'FEAST150' },
      { id: 'p3', title: 'Dinner For Two', big: '₹200 OFF', tag: 'COUPLE', bg: 'linear-gradient(145deg, #be123c, #881337)', code: 'FEAST150' },
      { id: 'p4', title: 'Zero Delivery', big: 'FREE', tag: 'VALENTINE', bg: 'linear-gradient(145deg, #f43f5e, #be123c)', code: 'FREEDEL' },
    ],
  },
  independence: {
    id: 'independence',
    label: 'Independence Day',
    badge: '15 AUG',
    emoji: '🇮🇳',
    headline: 'TASTE OF FREEDOM.',
    subtitle: 'Celebrating iconic flavours from every corner of India',
    headerGradient: 'linear-gradient(160deg, #9a3412 0%, #1e3a8a 52%, #14532d 100%)',
    heroBannerBg: 'linear-gradient(105deg, #ea580c 0%, #1d4ed8 50%, #15803d 100%)',
    accent: '#fc8019',
    accentSoft: '#fb923c',
    decoration: 'tricolor',
    dineoutTitle: 'Tricolour Brunch Specials',
    dineoutSubtitle: 'Long-weekend family feasts across top city restaurants',
    dineoutBg: 'linear-gradient(135deg, #9a3412 0%, #1e3a8a 50%, #14532d 100%)',
    instamartNote: 'Flags, sweets & long-weekend snacks in minutes!',
    promoCards: [
      { id: 'p1', title: 'Freedom Feast', big: '75% OFF', tag: 'SPECIAL', bg: 'linear-gradient(145deg, #ea580c, #c2410c)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Regional Icons', big: '₹150 OFF', tag: 'INDIA', bg: 'linear-gradient(145deg, #1d4ed8, #1e3a8a)', code: 'FEAST150' },
      { id: 'p3', title: 'Family Combos', big: 'FLAT 40%', tag: 'WEEKEND', bg: 'linear-gradient(145deg, #15803d, #14532d)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: '15 AUG', bg: 'linear-gradient(145deg, #d97706, #b45309)', code: 'FREEDEL' },
    ],
  },
  default: {
    id: 'default',
    label: 'Classic Swiggy',
    badge: 'FRESH',
    emoji: '🍔',
    headline: 'CRAVING SOMETHING DELICIOUS?',
    subtitle: 'Top-rated local restaurants, fresh groceries & dining deals near you',
    headerGradient: 'linear-gradient(155deg, #d84d00 0%, #fc8019 60%, #ff993b 100%)',
    heroBannerBg: 'linear-gradient(105deg, #c2410c 0%, #fc8019 55%, #ea580c 100%)',
    accent: '#fc8019',
    accentSoft: '#fed7aa',
    decoration: 'none',
    dineoutTitle: 'Weekend Dining Deals',
    dineoutSubtitle: 'Reserve your favourite spot and save big on your bill',
    dineoutBg: 'linear-gradient(135deg, #7c2d12 0%, #1c1c24 65%, #111318 100%)',
    instamartNote: 'Fresh groceries & daily essentials delivered in minutes!',
    promoCards: [
      { id: 'p1', title: 'Hottest Offers', big: '60% OFF', tag: 'LIVE NOW', bg: 'linear-gradient(145deg, #ea580c, #c2410c)', code: 'SWIGGY50' },
      { id: 'p2', title: 'Top Brands', big: 'BEST DEALS', tag: 'POPULAR', bg: 'linear-gradient(145deg, #d97706, #92400e)', code: 'FEAST150' },
      { id: 'p3', title: 'Mega Combos', big: '₹150 OFF', tag: 'VALUE', bg: 'linear-gradient(145deg, #b91c1c, #7f1d1d)', code: 'FEAST150' },
      { id: 'p4', title: 'Free Delivery', big: '₹0 FEE', tag: 'COUPON', bg: 'linear-gradient(145deg, #15803d, #166534)', code: 'FREEDEL' },
    ],
  },
};

export const FESTIVAL_THEME_LIST = Object.values(FESTIVAL_THEMES);

export function detectFestivalTheme(date = new Date(), cityRegion = 'south') {
  const iso = toISODate(date);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // Variable-date Indian festivals (check regionally first for Pongal / Onam)
  if (inRanges(iso, VARIABLE_DATES.diwali)) return FESTIVAL_THEMES.diwali;
  if (inRanges(iso, VARIABLE_DATES.holi)) return FESTIVAL_THEMES.holi;
  if (inRanges(iso, VARIABLE_DATES.eid)) return FESTIVAL_THEMES.eid;
  if (inRanges(iso, VARIABLE_DATES.pongal)) {
    return cityRegion === 'tamil'
      ? FESTIVAL_THEMES.pongal
      : FESTIVAL_THEMES.sankranti;
  }
  if (inRanges(iso, VARIABLE_DATES.onam) && cityRegion === 'south') {
    return FESTIVAL_THEMES.pongal;
  }

  // Fixed-date celebrations & year-end party window
  if (month === 12 && day >= 20 && day <= 26) return FESTIVAL_THEMES.christmas;
  if ((month === 12 && day >= 27) || (month === 1 && day <= 3)) return FESTIVAL_THEMES.newyear;
  if (month === 2 && day >= 10 && day <= 15) return FESTIVAL_THEMES.valentines;
  if (month === 8 && day >= 13 && day <= 16) return FESTIVAL_THEMES.independence;
  if (month === 1 && day >= 24 && day <= 27) {
    return {
      ...FESTIVAL_THEMES.independence,
      id: 'republic',
      label: 'Republic Day',
      badge: '26 JAN',
      headline: 'CELEBRATE INDIA.',
      dineoutTitle: 'Republic Day Brunch',
    };
  }

  return FESTIVAL_THEMES.default;
}
