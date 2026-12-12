import assert from 'node:assert/strict';
import { BUSINESS_CONFIG } from '../src/config/business.js';
import { createSeedState } from '../src/data/seedGenerator.js';
import { verifyKpiIntegrity } from '../src/utils/analytics.js';
import { buildCsvString } from '../src/utils/csv.js';
import { formatINR } from '../src/utils/formatters.js';
import { getAvailablePacks, toBaseUnits } from '../src/utils/units.js';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from '../src/utils/whatsapp.js';

// 1. WhatsApp message & URL builder tests
const sampleOrder = {
  id: 'NSB-261212-0001',
  customerName: 'Priya Nair',
  mobile: '9876543210',
  whatsapp: '9876543210',
  areaId: 'area-harbour',
  areaName: 'Harbour & Town Centre (Demo)',
  address: 'Flat 204, Seaside Lane',
  landmark: 'Near Market',
  pincode: '400001',
  preferredDate: '2026-12-13',
  timeSlot: 'morning',
  timeSlotLabel: 'Morning Catch (7:30 AM – 10:30 AM)',
  paymentPreference: 'cod',
  paymentPreferenceLabel: 'Cash on Delivery (Preference only)',
  deliveryInstructions: 'Score pomfret for tawa fry',
  items: [
    {
      productId: 'prod-silver-pomfret',
      name: 'White Silver Pomfret (Whole Cleaned)',
      quantity: 2,
      unit: '500 g',
      lineTotal: 1360,
    },
  ],
  subtotal: 1360,
  deliveryCharge: 0,
  total: 1360,
};

const msg = buildWhatsAppOrderMessage(sampleOrder, BUSINESS_CONFIG);
assert.ok(msg.includes('NSB-261212-0001'), 'Message includes order ID');
assert.ok(msg.includes('Priya Nair'), 'Message includes customer name');
assert.ok(msg.includes('White Silver Pomfret'), 'Message includes line item');
assert.ok(msg.includes('FREE'), 'Message renders zero delivery as FREE');

const waUrl = buildWhatsAppOrderUrl(sampleOrder, BUSINESS_CONFIG);
assert.ok(waUrl.startsWith(`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=`));
assert.ok(decodeURIComponent(waUrl.split('?text=')[1]).includes('NSB-261212-0001'));

// 2. Unit conversion & stock rules tests
assert.equal(toBaseUnits(2, '500 g'), 1000);
assert.equal(toBaseUnits(1.5, 'kg'), 1500);
assert.equal(getAvailablePacks(1250, '500 g'), 2);
assert.equal(getAvailablePacks(0, 'piece'), 0);

// 3. Deterministic seed & KPI integrity tests
const seedA = createSeedState();
const seedB = createSeedState();
assert.equal(seedA.products.length, 30, 'Expected 30 seeded products');
assert.equal(seedA.customers.length, 170, 'Expected 170 seeded customers');
assert.equal(seedA.orders.length, 252, 'Expected 252 seeded orders');
assert.equal(seedA.orders[0].id, seedB.orders[0].id, 'Seed orders are deterministic');

const integrity = verifyKpiIntegrity(seedA.orders, seedA.products, seedA.customers);
assert.equal(integrity.passed, true, 'KPI totals match underlying orders and customer spend');

const nonCancelled = seedA.orders.filter((o) => o.status !== 'Cancelled');
const aov = nonCancelled.reduce((s, o) => s + o.total, 0) / nonCancelled.length;
assert.ok(aov >= 700 && aov <= 800, `Expected AOV in Rs 700-800, got ${Math.round(aov)}`);

// 4. Formatting & CSV BOM escaping
assert.equal(formatINR(184500), 'Rs 1,84,500');
const csv = buildCsvString(['Name', 'Note'], [['Pomfret "Large"', 'Line1\nLine2']]);
assert.ok(csv.startsWith('\uFEFF'), 'CSV includes UTF-8 BOM');
assert.ok(csv.includes('"Pomfret ""Large"""'), 'CSV escapes double quotes');

console.log('ALL CORE VERIFICATION CHECKS PASSED:', {
  products: seedA.products.length,
  customers: seedA.customers.length,
  orders: seedA.orders.length,
  aov: Math.round(aov),
  integrity,
});
