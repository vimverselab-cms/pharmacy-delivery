/* config.js: the only file you need to edit for business settings. */
'use strict';
const CONFIG = {
  brandName: "Nibir Pharmacy",
  tagline: "Medicine at your door, checked by a pharmacist.",
  drugLicence: "DL-XXXXXXXX",             // your own drug licence number
  refPrefix: "RX",
  whatsappNumber: "8801817807594",        // international format, no + or spaces
  whatsappHello: "Assalamu alaikum, I have a question about a medicine",
  currency: "৳",
  contact: { phone: "01817807594", email: "care@nibirpharmacy.example", address: "Shop 4, Road 8A, Dhanmondi, Dhaka 1209", hours: "Every day, 9:00–22:00" },
  open: { from: 9, to: 22 },              // hours when a pharmacist checks orders, Dhaka time
  delivery: { insideDhaka: 60, outsideDhaka: 120, freeAbove: 1000, etaInside: "60 minutes", etaOutside: "2 to 3 days" },
  /* The shop's own rules for prescriptions. maxAgeDays is a sample shop rule, so set it with your pharmacist. */
  prescription: { maxPhotos: 3, maxPhotoMb: 10, maxAgeDays: 90 },
  payment: { bkash: { number: "01XXXXXXXXX" }, nagad: { number: "01XXXXXXXXX" }, cod: true },
  maxSavedPatients: 6,
  storageKeys: { cart: "rx.cart.v1", code: "rx.code.v1", patient: "rx.patient.v1", recent: "rx.recent.v1", history: "rx.history.v1", tip: "rx.tip.v1", theme: "rx.theme.v1" }
};
