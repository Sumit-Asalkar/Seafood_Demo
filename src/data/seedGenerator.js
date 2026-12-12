import { BUSINESS_CONFIG } from '../config/business.js';
import { STORE_CONFIG } from '../config/store.js';
import { ALL_ORDER_STATUSES } from '../utils/analytics.js';
import { toBaseUnits } from '../utils/units.js';
import { SEED_CATEGORIES } from './categories.js';
import { SEED_PRODUCTS } from './products.js';

export const STORAGE_KEY = 'nsb_demo_v1';
export const STORE_VERSION = 2;

/**
 * Deterministic Mulberry32 PRNG so every reset produces identical demo data.
 */
function createSeededRng(seed = 20260409) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Sneha', 'Vikram', 'Kavita', 'Siddharth', 'Meera',
  'Nikhil', 'Ananya', 'Amit', 'Pooja', 'Karan', 'Divya', 'Rajesh', 'Shruti',
  'Pranav', 'Neha', 'Suresh', 'Aditi', 'Manish', 'Swati', 'Deepak', 'Ritu',
  'Omkar', 'Vaishali', 'Gaurav', 'Komal', 'Harish', 'Tanvi', 'Mayur', 'Pallavi',
  'Chetan', 'Nandini',
];

const LAST_NAMES = [
  'Sawant', 'Kulkarni', 'Nair', 'Deshmukh', 'Patil', 'Joshi', 'Rane', 'Kamat',
  'Gokhale', 'Bhat', 'Menon', 'Salvi', 'Shinde', 'Naik', 'Chavan', 'D\'Souza',
  'Fernandes', 'Pereira', 'Tendulkar', 'Bhosale',
];

const STREETS = [
  'Seaside Lane', 'Harbour View Apartments', 'Palm Grove Society', 'Market Cross Road',
  'Creekside Enclave', 'Lotus Residency', 'Lighthouse Road', 'Banyan Courtyard',
  'Ocean Breeze CHS', 'Coral Terrace',
];

function generateCustomers(rng, count = 170) {
  const activeAreas = STORE_CONFIG.demoServiceAreas.filter((a) => a.active);
  const customers = [];
  const now = new Date();

  for (let i = 0; i < count; i += 1) {
    const first = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
    const area = activeAreas[Math.floor(rng() * activeAreas.length)];
    const pincode = area.pincodes[Math.floor(rng() * area.pincodes.length)];
    const street = STREETS[Math.floor(rng() * STREETS.length)];
    const flatNo = 101 + Math.floor(rng() * 800);
    const phoneDigits = `98${String(10000000 + i * 5371 + Math.floor(rng() * 900)).slice(0, 8)}`;
    const daysAgo = Math.floor(rng() * 360);
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    customers.push({
      id: `CUST-${String(i + 1).padStart(4, '0')}`,
      name: `${first} ${last}`,
      mobile: phoneDigits,
      whatsapp: phoneDigits,
      areaId: area.id,
      areaName: area.name,
      address: `Flat ${flatNo}, ${street}`,
      landmark: i % 3 === 0 ? 'Near Coastal Market' : i % 3 === 1 ? 'Opp. Metro Gate' : '',
      pincode,
      createdAt,
    });
  }

  return customers;
}

function formatOrderCode(dateObj, seq) {
  const yy = String(dateObj.getFullYear()).slice(-2);
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `NSB-${yy}${mm}${dd}-${String(seq).padStart(4, '0')}`;
}

function generateOrders(rng, customers, products, count = 252) {
  const buyableProducts = products.filter((p) => p.available && p.baseStock > 0);
  const slots = STORE_CONFIG.deliverySlots;
  const paymentPrefs = STORE_CONFIG.paymentPreferences;
  const areasMap = Object.fromEntries(STORE_CONFIG.demoServiceAreas.map((a) => [a.id, a]));
  const now = new Date();
  const orders = [];

  for (let i = 0; i < count; i += 1) {
    const customer = customers[Math.floor(rng() * customers.length)];
    const area = areasMap[customer.areaId] || STORE_CONFIG.demoServiceAreas[0];

    // Weight distribution so Today / 7d / 30d / 12m all look realistic
    let daysAgo;
    if (i < 3) daysAgo = 0; // Today
    else if (i < 16) daysAgo = 1 + Math.floor(rng() * 6); // Last 7d
    else if (i < 46) daysAgo = 7 + Math.floor(rng() * 23); // Last 30d
    else daysAgo = 30 + Math.floor(rng() * 334); // Rest of 12 months

    const orderDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    orderDate.setHours(7 + Math.floor(rng() * 13), Math.floor(rng() * 60), 0, 0);

    // Pick 1-2 items aiming for AOV ~Rs 700-800
    const itemCount = rng() < 0.82 ? 1 : 2;
    const chosenIds = new Set();
    const items = [];

    for (let k = 0; k < itemCount; k += 1) {
      let candidate = buyableProducts[Math.floor(rng() * buyableProducts.length)];
      let guard = 0;
      while ((chosenIds.has(candidate.id) || (itemCount === 2 && candidate.price > 900)) && guard < 12) {
        candidate = buyableProducts[Math.floor(rng() * buyableProducts.length)];
        guard += 1;
      }
      if (chosenIds.has(candidate.id)) continue;
      chosenIds.add(candidate.id);

      const qty = itemCount === 1 && candidate.price < 380 && rng() < 0.55 ? 2 : 1;
      items.push({
        productId: candidate.id,
        sku: candidate.sku,
        name: candidate.name,
        categoryId: candidate.categoryId,
        unit: candidate.unit,
        unitPrice: candidate.price,
        quantity: qty,
        lineTotal: candidate.price * qty,
      });
    }

    const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
    const deliveryCharge =
      subtotal >= STORE_CONFIG.freeDeliveryThreshold ? 0 : area.deliveryCharge;
    const total = subtotal + deliveryCharge;

    let status;
    if (daysAgo === 0) {
      status = i === 0 ? 'New' : i === 1 ? 'Confirmed' : 'Preparing';
    } else if (daysAgo <= 2) {
      const recentPool = ['New', 'Confirmed', 'Preparing', 'Ready for Delivery', 'Out for Delivery', 'Delivered'];
      status = recentPool[Math.floor(rng() * recentPool.length)];
    } else {
      const r = rng();
      if (r < 0.08) status = 'Cancelled';
      else if (r < 0.12) status = 'Confirmed';
      else status = 'Delivered';
    }

    // Ensure every status in ALL_ORDER_STATUSES appears at least once cleanly
    if (!ALL_ORDER_STATUSES.includes(status)) status = 'Delivered';

    const slot = slots[Math.floor(rng() * slots.length)];
    const payPref = paymentPrefs[Math.floor(rng() * paymentPrefs.length)];

    orders.push({
      id: formatOrderCode(orderDate, i + 1),
      customerId: customer.id,
      customerName: customer.name,
      mobile: customer.mobile,
      whatsapp: customer.whatsapp,
      areaId: area.id,
      areaName: area.name,
      address: customer.address,
      landmark: customer.landmark,
      pincode: customer.pincode,
      deliveryInstructions: rng() < 0.2 ? 'Clean & cut for curry, ring bell once' : '',
      preferredDate: orderDate.toISOString().slice(0, 10),
      timeSlot: slot.id,
      timeSlotLabel: slot.label,
      paymentPreference: payPref.id,
      paymentPreferenceLabel: payPref.label,
      items,
      subtotal,
      deliveryCharge,
      total,
      status,
      source: 'WhatsApp Enquiry (Demo)',
      createdAt: orderDate.toISOString(),
      updatedAt: orderDate.toISOString(),
    });
  }

  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function generateInitialMovements(products) {
  const now = new Date();
  return products.slice(0, 18).map((p, idx) => {
    const t = new Date(now.getTime() - idx * 3 * 60 * 60 * 1000).toISOString();
    const deltaPacks = idx % 4 === 0 ? -2 : 6;
    const deltaBase = toBaseUnits(Math.abs(deltaPacks), p.unit) * (deltaPacks < 0 ? -1 : 1);
    return {
      id: `MOV-SEED-${String(idx + 1).padStart(4, '0')}`,
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      type: deltaPacks > 0 ? 'Stock In' : 'Order Deduction',
      deltaBase,
      unit: p.unit,
      resultingBaseStock: p.baseStock,
      reason:
        deltaPacks > 0
          ? 'Morning harbour restock (Demo)'
          : 'Recent customer order fulfilment (Demo)',
      createdAt: t,
    };
  });
}

export function createSeedState() {
  const rng = createSeededRng(20260409);
  const categories = SEED_CATEGORIES.map((c) => ({ ...c }));
  const products = SEED_PRODUCTS.map((p) => ({ ...p }));
  const customers = generateCustomers(rng, 170);
  const orders = generateOrders(rng, customers, products, 252);
  const inventoryMovements = generateInitialMovements(products);

  const activities = orders.slice(0, 8).map((o, idx) => ({
    id: `ACT-SEED-${idx + 1}`,
    type: 'order',
    title: `Order ${o.id} (${o.status})`,
    description: `${o.customerName} · ${o.items.length} item(s)`,
    createdAt: o.createdAt,
  }));

  return {
    version: STORE_VERSION,
    seededAt: new Date().toISOString(),
    business: { ...BUSINESS_CONFIG },
    settings: {
      storeOpen: STORE_CONFIG.storeOpen,
      minimumOrderAmount: STORE_CONFIG.minimumOrderAmount,
      defaultDeliveryCharge: STORE_CONFIG.defaultDeliveryCharge,
      freeDeliveryThreshold: STORE_CONFIG.freeDeliveryThreshold,
      notifyNewOrder: true,
      notifyLowStock: true,
    },
    deliveryAreas: STORE_CONFIG.demoServiceAreas.map((a) => ({ ...a })),
    categories,
    products,
    customers,
    orders,
    cart: [],
    inventoryMovements,
    activities,
    notificationsReadIds: [],
  };
}

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== STORE_VERSION || !Array.isArray(parsed.products)) {
      const migrated = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export function persistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Storage quota exceeded' };
  }
}
