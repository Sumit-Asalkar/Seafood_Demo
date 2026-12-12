/**
 * Selling units and base-unit stock conversion helpers.
 * Weight-based products ('kg', '500 g') store stock in grams ('g').
 * Count-based products ('piece', 'combo') store stock in units ('pcs').
 */
export const SELLING_UNITS = ['kg', '500 g', 'piece', 'combo'];

export const UNIT_FACTORS = {
  kg: 1000,
  '500 g': 500,
  piece: 1,
  combo: 1,
};

export function getBaseUnit(sellingUnit) {
  return sellingUnit === 'kg' || sellingUnit === '500 g' ? 'g' : 'pcs';
}

export function getUnitFactor(sellingUnit) {
  return UNIT_FACTORS[sellingUnit] || 1;
}

/**
 * Converts a quantity in selling units (e.g. 2 × '500 g') into base units (1000 g).
 */
export function toBaseUnits(quantity, sellingUnit) {
  const qty = Math.max(0, Number(quantity) || 0);
  return Math.round(qty * getUnitFactor(sellingUnit));
}

/**
 * Returns whole available selling-unit packs from base stock.
 */
export function getAvailablePacks(baseStock, sellingUnit) {
  const base = Math.max(0, Number(baseStock) || 0);
  const factor = getUnitFactor(sellingUnit);
  return Math.floor(base / factor);
}

/**
 * Formats base stock cleanly for display alongside selling unit.
 */
export function formatBaseStock(baseStock, sellingUnit) {
  const base = Math.max(0, Number(baseStock) || 0);
  const baseUnit = getBaseUnit(sellingUnit);
  const packs = getAvailablePacks(base, sellingUnit);
  if (baseUnit === 'g') {
    const kgText = (base / 1000).toFixed(base % 1000 === 0 ? 0 : 1);
    if (sellingUnit === '500 g') {
      return `${packs} packs (${kgText} kg)`;
    }
    return `${kgText} kg`;
  }
  return `${packs} ${sellingUnit === 'combo' ? 'combos' : 'pcs'}`;
}

/**
 * Computes stock value in INR from baseStock, sellingUnit, and unit price.
 */
export function computeInventoryValuation(product) {
  const base = Math.max(0, Number(product?.baseStock) || 0);
  const factor = getUnitFactor(product?.unit);
  const price = Math.max(0, Number(product?.price) || 0);
  return Math.round((base / factor) * price);
}

/**
 * Computes stock status: 'out' | 'low' | 'ok'
 */
export function getStockStatus(product) {
  const packs = getAvailablePacks(product?.baseStock, product?.unit);
  const minPacks = getAvailablePacks(product?.minBaseStock, product?.unit);
  if (packs <= 0) return 'out';
  if (packs <= Math.max(1, minPacks)) return 'low';
  return 'ok';
}
