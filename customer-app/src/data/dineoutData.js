// Centralized Dineout prototype data with coordinates for approximate distance calculation.
// Clearly identified as DEMO data — every primary restaurant photograph is a visually verified
// restaurant interior/ambience image (never random food delivery items).

export const CITY_COORDINATES = {
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  tirupati: { lat: 13.6288, lng: 79.4192 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  mysuru: { lat: 12.2958, lng: 76.6394 },
};

// Approximate Haversine distance in km (rounded to 1 decimal)
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.4, Number((R * c).toFixed(1)));
}

// 7 Distinct "What's your mood today?" categories — EVERY image is a distinct restaurant/ambience photo
export const DINEOUT_MOODS = [
  { id: 'all', label: 'Near Me', subtitle: 'Discover nearby', image: '/images/dineout/nearby/nearby-patio.jpg' },
  { id: 'fine-dining', label: 'Fine Dining', subtitle: 'Premium interiors', image: '/images/dineout/fine-dining/premium-interior.jpg' },
  { id: 'family', label: 'Family Feast', subtitle: 'Spacious dining', image: '/images/dineout/restaurants/family-dining-hall.jpg' },
  { id: 'south-indian', label: 'South Indian', subtitle: 'Traditional spaces', image: '/images/dineout/restaurants/south-dining-hall.jpg' },
  { id: 'cafes', label: 'Cafes & Bakery', subtitle: 'Cozy interiors', image: '/images/dineout/cafes/artisan-cafe.jpg' },
  { id: 'rooftop', label: 'Rooftop Dining', subtitle: 'Open-air views', image: '/images/dineout/restaurants/modern-bistro.jpg' },
  { id: 'nightlife', label: 'Nightlife', subtitle: 'Pubs & lounges', image: '/images/dineout/restaurants/lounge-seating.jpg' },
];

// Circular "Explore quick cravings" cuisine strip matching mobile reference screenshot
export const DINEOUT_CRAVINGS = [
  { id: 'South Indian', label: 'South Indian', image: '/images/food/south-indian/masala-dosa.jpg' },
  { id: 'North Indian', label: 'North Indian', image: '/images/food/north-indian/butter-chicken-paneer.jpg' },
  { id: 'Chinese', label: 'Chinese', image: '/images/food/chinese/hakka-noodles.jpg' },
  { id: 'Pizza', label: 'Continental', image: '/images/food/pizza/margherita-pizza.jpg' },
  { id: 'Biryani', label: 'Biryani', image: '/images/food/biryani/chicken-biryani.jpg' },
  { id: 'Desserts', label: 'Desserts', image: '/images/food/desserts/chocolate-cake.jpg' },
];

export const DINEOUT_TYPES = [
  'All',
  'Fine Dining',
  'Family Dining',
  'South Indian Dining',
  'Cafe & Bakery',
  'Rooftop Dining',
  'Pub & Lounge',
];

export const BASE_TIME_SLOTS = [
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
];

// Generate next 7 future calendar dates (never allows past dates)
export function getUpcomingDates(count = 7) {
  const days = [];
  const base = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dateLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    days.push({ iso, dayName, dateLabel });
  }
  return days;
}

// Compute realistic slot availability for a given restaurant + date
export function getSlotsForDate(restaurant, isoDate) {
  const daySeed = Number(isoDate.split('-')[2] || 1) + restaurant.id.length;
  return (restaurant.timeSlots || BASE_TIME_SLOTS).map((time, idx) => ({
    time,
    available: (daySeed + idx) % 5 !== 0, // deterministically mark ~1-2 slots full
  }));
}

// 8 Prototype Dineout Restaurants — distinct interior photos, realistic sample details
export const DINEOUT_RESTAURANTS = [
  {
    id: 'do-rubaruu-lounge',
    menuRestaurantId: 'crust-and-co',
    name: 'Rubaruu Fine Dining',
    locality: 'Heritage Plaza',
    address: 'Level 2, Heritage Plaza, Central Avenue',
    rating: 4.6,
    reviewCount: '1.8K',
    cuisines: ['Continental', 'North Indian', 'Italian'],
    costForTwo: 1800,
    offer: 'Flat 25% off',
    extraOffer: '+10% Dinecash cashback',
    discountPercent: 25,
    restaurantType: 'Fine Dining',
    moods: ['fine-dining', 'family'],
    isVegOnly: false,
    isSpotlight: true,
    isMostBooked: true,
    isSponsored: false,
    openHours: '12:00 PM – 11:30 PM',
    offsetLat: 0.011,
    offsetLng: 0.008,
    cities: ['bengaluru', 'hyderabad', 'mumbai', 'chennai', 'tirupati', 'mysuru'],
    imageUrl: '/images/dineout/fine-dining/premium-interior.jpg',
    gallery: [
      '/images/dineout/fine-dining/premium-interior.jpg',
      '/images/dineout/restaurants/warm-booths.jpg',
      '/images/food/pizza/margherita-pizza.jpg',
    ],
    amenities: ['Valet parking', 'Air conditioned', 'Private dining room', 'Live piano'],
    timeSlots: ['12:30 PM', '1:00 PM', '1:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '9:00 PM'],
    menu: [
      { id: 'm1', name: 'Wood-Fired Margherita', category: 'Mains', price: 399, isVeg: true },
      { id: 'm2', name: 'Truffle Mushroom Risotto', category: 'Mains', price: 489, isVeg: true },
      { id: 'm3', name: 'Signature Mocktail Pitcher', category: 'Beverages', price: 349, isVeg: true },
      { id: 'm4', name: 'Molten Lava Cake', category: 'Desserts', price: 249, isVeg: true },
    ],
    reviews: [
      { author: 'Ananya R.', rating: 5, text: 'Stunning ambience and warm lighting — ideal for anniversary dinners.' },
      { author: 'Vikram K.', rating: 4, text: 'Great table service and delicious wood-fired pizzas.' },
    ],
  },
  {
    id: 'do-south-dosa-corner',
    menuRestaurantId: 'seed-dosa-corner',
    name: 'South Dosa Corner Dine-In',
    locality: 'Heritage Arcade',
    address: 'Ground Floor, Heritage Arcade, Main Road',
    rating: 4.5,
    reviewCount: '3.9K',
    cuisines: ['South Indian', 'Traditional'],
    costForTwo: 750,
    offer: 'Flat 20% off',
    extraOffer: 'Complimentary Filter Coffee',
    discountPercent: 20,
    restaurantType: 'South Indian Dining',
    moods: ['south-indian', 'family'],
    isVegOnly: true,
    isSpotlight: true,
    isMostBooked: true,
    isSponsored: false,
    openHours: '7:30 AM – 10:30 PM',
    offsetLat: 0.007,
    offsetLng: 0.006,
    cities: ['bengaluru', 'tirupati', 'chennai', 'hyderabad', 'mysuru'],
    imageUrl: '/images/dineout/restaurants/south-dining-hall.jpg',
    gallery: [
      '/images/dineout/restaurants/south-dining-hall.jpg',
      '/images/dineout/restaurants/family-dining-hall.jpg',
      '/images/food/south-indian/masala-dosa.jpg',
    ],
    amenities: ['Pure Vegetarian', 'Family seating', 'Air conditioned', 'Wheelchair accessible'],
    timeSlots: ['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '7:00 PM', '7:30 PM', '8:00 PM'],
    menu: [
      { id: 'sd1', name: 'Ghee Roast Masala Dosa', category: 'Dosa', price: 149, isVeg: true },
      { id: 'sd2', name: 'Traditional Banana Leaf Thali', category: 'Meals', price: 249, isVeg: true },
      { id: 'sd3', name: 'Kanchipuram Idli & Sambar', category: 'Breakfast', price: 109, isVeg: true },
      { id: 'sd4', name: 'Brass Tumbler Filter Coffee', category: 'Beverages', price: 65, isVeg: true },
    ],
    reviews: [
      { author: 'Priya S.', rating: 5, text: 'Spacious clean South Indian dining hall with authentic ghee roast dosa.' },
      { author: 'Karthik M.', rating: 4, text: 'Quick service and generous chutneys — perfect for family lunch.' },
    ],
  },
  {
    id: 'do-family-courtyard',
    menuRestaurantId: 'seed-spice-garden',
    name: 'Spice Garden Family Hall',
    locality: 'High Street Square',
    address: 'No. 14, High Street Square, 100 Feet Road',
    rating: 4.4,
    reviewCount: '2.7K',
    cuisines: ['North Indian', 'Biryani', 'Chinese'],
    costForTwo: 1200,
    offer: 'Flat 35% off',
    extraOffer: 'Pre-booking bonus ₹150 off',
    discountPercent: 35,
    restaurantType: 'Family Dining',
    moods: ['family', 'fine-dining'],
    isVegOnly: false,
    isSpotlight: false,
    isMostBooked: true,
    isSponsored: true,
    openHours: '12:00 PM – 11:00 PM',
    offsetLat: 0.014,
    offsetLng: -0.012,
    cities: ['bengaluru', 'tirupati', 'chennai', 'hyderabad', 'mumbai', 'mysuru'],
    imageUrl: '/images/dineout/restaurants/family-dining-hall.jpg',
    gallery: [
      '/images/dineout/restaurants/family-dining-hall.jpg',
      '/images/dineout/family-feast/family-table.jpg',
      '/images/food/north-indian/butter-chicken-paneer.jpg',
    ],
    amenities: ['Large group booths', 'Kids friendly', 'Valet parking', 'Buffet counter'],
    timeSlots: ['12:00 PM', '12:30 PM', '1:00 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM'],
    menu: [
      { id: 'sg1', name: 'Butter Chicken & Garlic Naan', category: 'North Indian', price: 349, isVeg: false },
      { id: 'sg2', name: 'Paneer Tikka Masala', category: 'North Indian', price: 299, isVeg: true },
      { id: 'sg3', name: 'Royal Dum Biryani Platter', category: 'Biryani', price: 399, isVeg: false },
      { id: 'sg4', name: 'Veg Hakka Noodles', category: 'Chinese', price: 219, isVeg: true },
    ],
    reviews: [
      { author: 'Neha G.', rating: 5, text: 'Booked a booth for 6 family members — comfortable seating and great offers.' },
    ],
  },
  {
    id: 'do-delhi-highway',
    menuRestaurantId: 'royal-biryani-house',
    name: 'Nizam Royal Pavilion',
    locality: 'Residency Road',
    address: '2nd Floor, Residency Arcade, Town Center',
    rating: 4.7,
    reviewCount: '3.1K',
    cuisines: ['North Indian', 'Biryani', 'Hyderabadi'],
    costForTwo: 1400,
    offer: 'Flat 30% off',
    extraOffer: 'Free Dessert on ₹1500+',
    discountPercent: 30,
    restaurantType: 'Fine Dining',
    moods: ['fine-dining', 'family'],
    isVegOnly: false,
    isSpotlight: true,
    isMostBooked: true,
    isSponsored: true,
    openHours: '12:00 PM – 11:30 PM',
    offsetLat: -0.009,
    offsetLng: 0.015,
    cities: ['bengaluru', 'hyderabad', 'tirupati', 'chennai', 'mumbai'],
    imageUrl: '/images/dineout/restaurants/warm-booths.jpg',
    gallery: [
      '/images/dineout/restaurants/warm-booths.jpg',
      '/images/food/biryani/chicken-biryani.jpg',
      '/images/dineout/family-feast/family-table.jpg',
    ],
    amenities: ['Plush booth seating', 'Air conditioned', 'Group reservations', 'Card accepted'],
    timeSlots: ['12:30 PM', '1:00 PM', '1:30 PM', '7:00 PM', '8:00 PM', '8:30 PM', '9:00 PM'],
    menu: [
      { id: 'nr1', name: 'Hyderabadi Chicken Dum Biryani', category: 'Biryani', price: 329, isVeg: false },
      { id: 'nr2', name: 'Veg Zafrani Biryani', category: 'Biryani', price: 259, isVeg: true },
      { id: 'nr3', name: 'Paneer Lababdar', category: 'North Indian', price: 289, isVeg: true },
    ],
    reviews: [
      { author: 'Arjun V.', rating: 5, text: 'Warm regal booths and aromatic biryani — top recommendation for weekend dinners.' },
    ],
  },
  {
    id: 'do-skyline-rooftop',
    menuRestaurantId: 'wok-express',
    name: 'Skyline Waterfront Terrace',
    locality: 'Lakeview Drive',
    address: 'Rooftop Deck, Lakeview Boulevard',
    rating: 4.6,
    reviewCount: '2.2K',
    cuisines: ['Continental', 'Chinese', 'Asian'],
    costForTwo: 1650,
    offer: 'Flat 20% off',
    extraOffer: 'Sunset happy hours till 7 PM',
    discountPercent: 20,
    restaurantType: 'Rooftop Dining',
    moods: ['rooftop', 'nightlife'],
    isVegOnly: false,
    isSpotlight: false,
    isMostBooked: false,
    isSponsored: true,
    openHours: '4:00 PM – 12:30 AM',
    offsetLat: 0.018,
    offsetLng: 0.011,
    cities: ['bengaluru', 'mumbai', 'hyderabad', 'chennai', 'mysuru'],
    imageUrl: '/images/dineout/restaurants/modern-bistro.jpg',
    gallery: [
      '/images/dineout/restaurants/modern-bistro.jpg',
      '/images/dineout/rooftop/terrace-dining.jpg',
      '/images/food/chinese/hakka-noodles.jpg',
    ],
    amenities: ['Open-air rooftop', 'Scenic view', 'Live acoustic music', 'Full bar'],
    timeSlots: ['7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'],
    menu: [
      { id: 'sr1', name: 'Wok-Tossed Hakka Noodles', category: 'Asian', price: 269, isVeg: true },
      { id: 'sr2', name: 'Steamed Veg Momos Basket', category: 'Starters', price: 199, isVeg: true },
      { id: 'sr3', name: 'Citrus Breeze Mocktail', category: 'Beverages', price: 189, isVeg: true },
    ],
    reviews: [
      { author: 'Divya N.', rating: 5, text: 'Breezy rooftop deck and gorgeous sunset atmosphere!' },
    ],
  },
  {
    id: 'do-waves-lounge',
    menuRestaurantId: 'wok-express',
    name: 'Waves Lounge & Bar',
    locality: 'Hotel Central Annex',
    address: 'Club Floor, Hotel Central, MG Square',
    rating: 4.3,
    reviewCount: '1.4K',
    cuisines: ['Chinese', 'North Indian', 'Cocktails'],
    costForTwo: 1500,
    offer: 'Flat 40% off',
    extraOffer: '2+1 on mocktails & drinks',
    discountPercent: 40,
    restaurantType: 'Pub & Lounge',
    moods: ['nightlife', 'rooftop'],
    isVegOnly: false,
    isSpotlight: false,
    isMostBooked: true,
    isSponsored: false,
    openHours: '5:00 PM – 1:00 AM',
    offsetLat: -0.006,
    offsetLng: -0.009,
    cities: ['bengaluru', 'hyderabad', 'mumbai', 'chennai', 'tirupati'],
    imageUrl: '/images/dineout/restaurants/lounge-seating.jpg',
    gallery: [
      '/images/dineout/restaurants/lounge-seating.jpg',
      '/images/dineout/nightlife/lounge-cocktails.jpg',
      '/images/dineout/restaurants/pub-interior.jpg',
    ],
    amenities: ['Signature lounge bar', 'DJ nights', 'Dance floor', 'Valet parking'],
    timeSlots: ['7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'],
    menu: [
      { id: 'wl1', name: 'Crispy Momos Platter', category: 'Bar Bites', price: 249, isVeg: true },
      { id: 'wl2', name: 'Pan-Tossed Fried Rice', category: 'Mains', price: 279, isVeg: true },
      { id: 'wl3', name: 'Amber Rosemary Mocktail', category: 'Drinks', price: 229, isVeg: true },
    ],
    reviews: [
      { author: 'Rohan P.', rating: 4, text: 'Awesome Edison lighting, energetic nightlife vibe, and great discounts.' },
    ],
  },
  {
    id: 'do-sports-pub',
    menuRestaurantId: 'seed-burger-hub',
    name: 'Manorama Craft Pub & Grill',
    locality: 'Station Road',
    address: 'Ground Level, Manorama Building, Station Road',
    rating: 4.1,
    reviewCount: '980',
    cuisines: ['North Indian', 'Burgers', 'Chinese'],
    costForTwo: 1100,
    offer: 'Flat 20% off',
    extraOffer: 'Match-night combos available',
    discountPercent: 20,
    restaurantType: 'Pub & Lounge',
    moods: ['nightlife', 'family'],
    isVegOnly: false,
    isSpotlight: false,
    isMostBooked: false,
    isSponsored: false,
    openHours: '12:30 PM – 12:00 AM',
    offsetLat: 0.004,
    offsetLng: -0.005,
    cities: ['bengaluru', 'tirupati', 'chennai', 'hyderabad', 'mumbai'],
    imageUrl: '/images/dineout/restaurants/pub-interior.jpg',
    gallery: [
      '/images/dineout/restaurants/pub-interior.jpg',
      '/images/dineout/restaurants/classic-bar.jpg',
      '/images/food/burgers/chicken-burger.jpg',
    ],
    amenities: ['Live sports screens', 'Bar counter seating', 'Wi-Fi', 'Group tables'],
    timeSlots: ['12:30 PM', '1:00 PM', '7:00 PM', '7:30 PM', '8:00 PM', '9:00 PM'],
    menu: [
      { id: 'sp1', name: 'Double Smash Chicken Burger', category: 'Grill', price: 279, isVeg: false },
      { id: 'sp2', name: 'Loaded Cheese Fries', category: 'Starters', price: 169, isVeg: true },
    ],
    reviews: [
      { author: 'Siddharth B.', rating: 4, text: 'Classic wooden pub interior, fun place to watch cricket with friends.' },
    ],
  },
  {
    id: 'do-bean-crumb-cafe',
    menuRestaurantId: 'sweet-crumbs',
    name: 'Bean & Crumb Artisan Cafe',
    locality: 'Park Avenue Corner',
    address: 'Shop 4, Green Park Avenue, Koramangala Lane',
    rating: 4.6,
    reviewCount: '1.6K',
    cuisines: ['Cafe', 'Desserts', 'Bakery'],
    costForTwo: 850,
    offer: 'Flat 15% off',
    extraOffer: '1+1 on Artisan Coffee till 6 PM',
    discountPercent: 15,
    restaurantType: 'Cafe & Bakery',
    moods: ['cafes', 'family'],
    isVegOnly: true,
    isSpotlight: false,
    isMostBooked: false,
    isSponsored: true,
    openHours: '9:00 AM – 10:30 PM',
    offsetLat: -0.004,
    offsetLng: 0.004,
    cities: ['bengaluru', 'tirupati', 'chennai', 'hyderabad', 'mumbai', 'mysuru'],
    imageUrl: '/images/dineout/cafes/artisan-cafe.jpg',
    gallery: [
      '/images/dineout/cafes/artisan-cafe.jpg',
      '/images/dineout/nearby/nearby-patio.jpg',
      '/images/food/desserts/chocolate-cake.jpg',
    ],
    amenities: ['Cozy sunlit seating', 'Work-friendly Wi-Fi', 'Fresh bakery counter', 'Outdoor patio'],
    timeSlots: ['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '7:00 PM', '7:30 PM'],
    menu: [
      { id: 'bc1', name: 'Belgian Chocolate Truffle Cake', category: 'Bakery', price: 219, isVeg: true },
      { id: 'bc2', name: 'Iced Caramel Cold Brew', category: 'Coffee', price: 179, isVeg: true },
      { id: 'bc3', name: 'Club Grilled Sandwich', category: 'Light Bites', price: 189, isVeg: true },
    ],
    reviews: [
      { author: 'Meera T.', rating: 5, text: 'Gorgeous bright bakery cafe, super cozy for coffee dates and cake.' },
    ],
  },
];
