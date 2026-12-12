import { BUSINESS_CONFIG } from '../config/business.js';
import { formatINR } from './formatters.js';

/**
 * Builds a structured WhatsApp enquiry message for a placed demo order.
 */
export function buildWhatsAppOrderMessage(order, business = BUSINESS_CONFIG) {
  if (!order) return '';

  const itemLines = (order.items || []).map(
    (item, index) =>
      `${index + 1}. ${item.name} — ${item.quantity} × ${item.unit} (${formatINR(item.lineTotal)})`
  );

  const lines = [
    `*${business.name} — Order Enquiry (DEMO)*`,
    `Order ID: *${order.id}*`,
    '',
    '*Customer Details*',
    `Name: ${order.customerName}`,
    `Mobile: ${order.mobile}`,
    `WhatsApp: ${order.whatsapp}`,
    `Area: ${order.areaName || order.areaId}`,
    `Address: ${order.address}`,
    order.landmark ? `Landmark: ${order.landmark}` : null,
    `Pincode: ${order.pincode}`,
    '',
    '*Delivery & Preference*',
    `Preferred Date: ${order.preferredDate}`,
    `Time Slot: ${order.timeSlotLabel || order.timeSlot}`,
    `Payment Preference: ${order.paymentPreferenceLabel || order.paymentPreference} (Confirmed on delivery/WhatsApp)`,
    order.deliveryInstructions ? `Instructions: ${order.deliveryInstructions}` : null,
    '',
    '*Order Items*',
    ...itemLines,
    '',
    `Subtotal: ${formatINR(order.subtotal)}`,
    `Delivery Charge: ${order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}`,
    `*Total Estimate: ${formatINR(order.total)}*`,
    '',
    '_Note: This is a demo enquiry generated from the NS Brother Seafood preview site. Confirmation happens on WhatsApp._',
  ];

  return lines.filter((line) => line !== null).join('\n');
}

/**
 * Builds the full https://wa.me/<digits>?text=... URL for an order.
 */
export function buildWhatsAppOrderUrl(order, business = BUSINESS_CONFIG) {
  const digits = String(business.whatsappNumber || '').replace(/\D/g, '');
  const message = buildWhatsAppOrderMessage(order, business);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a quick general enquiry WhatsApp URL.
 */
export function buildWhatsAppQuickUrl(
  text = 'Hi NS Brother Seafood! I would like to enquire about today’s fresh catch (Demo).',
  whatsappNumber = BUSINESS_CONFIG.whatsappNumber
) {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
