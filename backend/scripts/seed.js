require("dotenv").config();
const { db } = require("../src/firebase");

const SAMPLE_RESTAURANTS = [
  {
    id: "seed-spice-garden",
    ownerId: "seed-owner-spice-garden",
    name: "Spice Garden",
    cuisine: ["North Indian", "Biryani", "Chinese"],
    address: "MG Road, Bengaluru",
    rating: 4.4,
    deliveryTimeMins: 28,
    costForTwo: 450,
    imageUrl: "",
    isOpen: true,
    menu: [
      {
        id: "butter-chicken",
        name: "Butter Chicken",
        description: "Creamy tomato gravy with tender chicken pieces.",
        price: 299,
        category: "Main Course",
        isVeg: false,
        isAvailable: true,
      },
      {
        id: "paneer-tikka-masala",
        name: "Paneer Tikka Masala",
        description: "Char-grilled paneer simmered in spiced gravy.",
        price: 249,
        category: "Main Course",
        isVeg: true,
        isAvailable: true,
      },
      {
        id: "hyderabadi-biryani",
        name: "Hyderabadi Dum Biryani",
        description: "Aromatic basmati rice layered with spiced gravy.",
        price: 279,
        category: "Biryani",
        isVeg: false,
        isAvailable: true,
      },
      {
        id: "garlic-naan",
        name: "Garlic Naan",
        description: "Soft tandoori flatbread brushed with garlic butter.",
        price: 65,
        category: "Breads",
        isVeg: true,
        isAvailable: true,
      },
    ],
  },
  {
    id: "seed-dosa-corner",
    ownerId: "seed-owner-dosa-corner",
    name: "South Dosa Corner",
    cuisine: ["South Indian", "Breakfast", "Beverages"],
    address: "Indiranagar, Bengaluru",
    rating: 4.6,
    deliveryTimeMins: 22,
    costForTwo: 250,
    imageUrl: "",
    isOpen: true,
    menu: [
      {
        id: "masala-dosa",
        name: "Masala Dosa",
        description: "Crispy golden dosa stuffed with spiced potato filling.",
        price: 99,
        category: "Dosa",
        isVeg: true,
        isAvailable: true,
      },
      {
        id: "idli-sambar",
        name: "Idli Sambar (2 pcs)",
        description: "Steamed rice cakes served with chutney and sambar.",
        price: 60,
        category: "Breakfast",
        isVeg: true,
        isAvailable: true,
      },
      {
        id: "filter-coffee",
        name: "Filter Coffee",
        description: "Traditional South Indian frothy coffee.",
        price: 45,
        category: "Beverages",
        isVeg: true,
        isAvailable: true,
      },
    ],
  },
  {
    id: "seed-burger-hub",
    ownerId: "seed-owner-burger-hub",
    name: "Burger Hub",
    cuisine: ["Burgers", "Fast Food", "Beverages"],
    address: "Koramangala, Bengaluru",
    rating: 4.2,
    deliveryTimeMins: 25,
    costForTwo: 350,
    imageUrl: "",
    isOpen: true,
    menu: [
      {
        id: "classic-veg-burger",
        name: "Classic Veg Burger",
        description: "Crispy patty with lettuce, tomato, and house mayo.",
        price: 129,
        category: "Burgers",
        isVeg: true,
        isAvailable: true,
      },
      {
        id: "peri-peri-fries",
        name: "Peri Peri Fries",
        description: "Crispy golden fries tossed in spicy peri peri seasoning.",
        price: 99,
        category: "Sides",
        isVeg: true,
        isAvailable: true,
      },
      {
        id: "cold-coffee",
        name: "Iced Cold Coffee",
        description: "Chilled espresso blended with milk and vanilla.",
        price: 119,
        category: "Beverages",
        isVeg: true,
        isAvailable: true,
      },
    ],
  },
];

async function seed() {
  const now = new Date().toISOString();
  for (const r of SAMPLE_RESTAURANTS) {
    const { id, menu, ...restaurantData } = r;
    const restRef = db.collection("restaurants").doc(id);
    await restRef.set({ ...restaurantData, createdAt: now, updatedAt: now }, { merge: true });

    for (const item of menu) {
      const { id: itemId, ...itemData } = item;
      await restRef
        .collection("menu")
        .doc(itemId)
        .set({ ...itemData, restaurantId: id, imageUrl: "", createdAt: now, updatedAt: now }, { merge: true });
    }
    console.log(`Seeded restaurant: ${r.name} (${menu.length} items)`);
  }
  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
