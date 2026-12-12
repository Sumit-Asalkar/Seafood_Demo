/**
 * Central store operational defaults (currency, delivery rules, slots, areas).
 * All values are DEMO DATA and editable in Admin > Settings or Delivery.
 */
export const STORE_CONFIG = {
  currencyCode: 'INR',
  currencySymbol: 'Rs ',
  locale: 'en-IN',
  timezone: 'Asia/Kolkata',
  storeOpen: true,
  minimumOrderAmount: 350,
  defaultDeliveryCharge: 50,
  freeDeliveryThreshold: 1200,
  deliverySlots: [
    { id: 'morning', label: 'Morning Catch (7:30 AM – 10:30 AM)' },
    { id: 'midday', label: 'Midday Fresh (11:30 AM – 2:30 PM)' },
    { id: 'evening', label: 'Evening Slot (5:00 PM – 8:00 PM)' },
  ],
  paymentPreferences: [
    { id: 'cod', label: 'Cash on Delivery (Preference only)' },
    { id: 'upi_delivery', label: 'UPI on Delivery (Preference only)' },
  ],
  demoServiceAreas: [
    {
      id: 'area-harbour',
      name: 'Harbour & Town Centre (Demo)',
      pincodes: ['400001', '400002', '400003'],
      deliveryCharge: 30,
      minOrder: 300,
      etaText: '45 – 60 mins (Demo)',
      active: true,
    },
    {
      id: 'area-coastal',
      name: 'Coastal Bay & Seaside Colony (Demo)',
      pincodes: ['400004', '400005', '400006'],
      deliveryCharge: 40,
      minOrder: 350,
      etaText: '60 – 75 mins (Demo)',
      active: true,
    },
    {
      id: 'area-east',
      name: 'East Suburbs & Market Enclave (Demo)',
      pincodes: ['400010', '400011', '400012'],
      deliveryCharge: 50,
      minOrder: 400,
      etaText: '75 – 90 mins (Demo)',
      active: true,
    },
    {
      id: 'area-north',
      name: 'North Creek & Lakeview (Demo)',
      pincodes: ['400020', '400021'],
      deliveryCharge: 60,
      minOrder: 500,
      etaText: '90 – 120 mins (Demo)',
      active: true,
    },
    {
      id: 'area-west',
      name: 'West Promenade Extension (Demo)',
      pincodes: ['400030', '400031'],
      deliveryCharge: 70,
      minOrder: 600,
      etaText: 'Scheduled slot only (Demo)',
      active: false,
    },
  ],
};
