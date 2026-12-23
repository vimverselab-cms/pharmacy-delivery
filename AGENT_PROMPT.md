# AGENT PROMPT: Online Pharmacy with Prescription Upload and WhatsApp Order

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `pharmacy-delivery/`. Write every file **inside this same folder**. Do not create another project folder.

```
pharmacy-delivery/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, data, WhatsApp)
├── index.html          # landing (hero, categories, offers, how it works, reviews, footer)
├── medicine.html       # medicine details (reads ?id=...)
├── cart.html           # cart, prescription upload, delivery, payment + TrxID, WhatsApp
├── policy.html         # privacy, terms, refund and delivery policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image/video used
    ├── css/style.css   # design tokens (CSS variables), 3D effects, animations
    ├── img/            # fallback SVGs, logo, favicon
    └── js/
        ├── config.js   # brand, WhatsApp number, delivery fees, storage keys (EDIT HERE ONLY)
        ├── catalog.js  # medicines, categories, brands, offers (+ asset URLs)
        ├── store.js    # cart + saved patient (shared store module)
        ├── app.js      # landing UI (search, filters, drawer, 3D)
        ├── product.js  # medicine page logic
        └── cart.js     # cart page, prescription upload, WhatsApp message
```

## Goal
A calm, clinical **online pharmacy** for Dhaka: search medicines by brand or generic name, add to cart, upload a prescription photo, choose home delivery or pickup, pay by bKash/Nagad/COD and send the order with a TrxID on WhatsApp. A licensed pharmacist verifies every prescription **manually** before dispatch. No backend, no payment gateway. This is a theme, so the shop name, medicines, prices and licence numbers are realistic Bangladesh examples a buyer can replace.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no everything-centred layouts, no same-size card grids everywhere). Use asymmetric layouts, overlapping elements, bold type moments and generous whitespace.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN loads its config) **and** as CSS variables in `style.css`, so a buyer can rebrand the whole theme by changing a few values.
- **Typography.** Maximum two font families. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px spacing rhythm, consistent radius, layered soft shadows, subtle borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states too.
- **Micro-interactions.** Where the site has a bag/basket: "fly to bag" animation + badge bump and an "Added ✓" button state. Everywhere: button press feedback, image fade-in on load, smooth drawer and accordion, animated toasts. Animate only `transform` and `opacity`, 150–600ms, custom easing (`cubic-bezier(.22,1,.36,1)`), parallax through `requestAnimationFrame`.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom action bar on detail pages, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Write realistic Bangladesh-context copy, names and prices (৳). Prices formatted with Bangladeshi grouping (`৳1,25,000`).
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, favicon (SVG), and JSON-LD structured data that fits the business.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawer and modals, `Esc` closes overlays, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height` to avoid layout shift, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`<prefix>.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, glass/blur panels, shadows (softer glows in dark, real shadows in light), borders, 3D glare highlights, image overlays and gradients on photos, form fields, focus rings, SVG charts/maps/icons, toasts, drawer, WhatsApp bubble, footer, empty/success states and the logo (provide light and dark variants).
- Set `<meta name="theme-color">` for both schemes and update it on toggle. Print styles (`@media print`) always use the light theme.

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no three.js.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: "Lora" or "Fraunces" for headings, "Inter" for body, "Hind Siliguri" for Bangla words.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).


## Proven patterns to reuse (reference theme)
A reviewed theme in this kit already solves the shop mechanics well: `shopkhana/` in this repo (branch `main`: https://github.com/SyedAmirAli/templates/tree/main/shopkhana) (read `js/store.js`, `js/checkout.js` and the scripts at the bottom of `index.html` and `product.html`). **Learn the patterns, do not copy its look, copy or brand.**
- **One shared store module** (an IIFE exposing a small API on `window`, e.g. `window.Store = { add, setQty, remove, clear, entries, count, subtotal, toast, onChange }`) used by every page, so the bag, badges and drawer stay in sync.
- **Event delegation with data attributes** (`data-add`, `data-inc`, `data-dec`, `data-remove`, `data-wish`, `data-open-drawer`) on `document`, so dynamically rendered cards work without re-binding.
- **Safe storage:** versioned keys (`brand.cart.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated before use, unknown IDs dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper (names, notes, data fields).
- **Saved details:** a profile that pre-fills the form, plus up to 6 saved addresses/contacts shown as pick-cards ("Use this" / delete), de-duplicated by phone + address; a "save for next time, stays in this browser only" checkbox.
- **Forms:** 16px input text on mobile (prevents iOS zoom), correct `type`, `inputmode` and `autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll only while any overlay is open, return focus to the trigger on close, `Esc` closes the top one.
- **Listing UX:** search with a removable query chip, live result count, filter reset, a designed "nothing found" state, "Show more" pagination, sort select.
- **Detail UX:** hover magnifier on desktop, full-screen image viewer with arrows/swipe, tabs, related items, a "recently viewed" strip from `localStorage`.
- **Engagement:** infinite trust/announcement marquee that pauses on hover, countdown timers, progress bars (e.g. "% claimed" / "% funded"), testimonial slider, reviews with "load more", newsletter/WhatsApp opt-in.


## Images and video assets (important)
- When the design needs photos, product shots, avatars, backgrounds or a hero video, **search the internet and use copyright-free assets loaded straight from their CDN**. Do not download them into the project.
- Allowed sources: **Unsplash** (`images.unsplash.com`), **Pexels** (`images.pexels.com`, `videos.pexels.com`), **Pixabay** (`cdn.pixabay.com`), **Mixkit** (free video). For avatars use Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Paracetamol boxes show medicine strips, baby-care shows baby products, diabetes care shows a glucometer, the hero shows a friendly pharmacist handing over a paper bag, and the prescription section shows a prescription pad and a phone photographing it. Use clean, bright, well-lit photos on white or pale surfaces with a consistent light-clinical mood.
- Open every URL once to confirm it loads and shows the right subject. Add size parameters (for example `?w=900&q=80&auto=format&fit=crop`) so pages load fast.
- No assets from Google Images, brand websites, watermarked stock, or anything that needs attribution you cannot give. No real brand logos.
- Every `<img>` needs `alt` text, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`. Videos need a `poster` and `muted autoplay loop playsinline`.
- List every asset in `assets/CREDITS.md` (URL, source, what it shows, licence).

## Design direction: "Calm Care"
- Mood: trustworthy, hygienic, unhurried. Pure white `#FFFFFF`, cool mist `#F1F5F7`, medical teal `#0E7C86` (primary), soft mint `#D8F0EA`, alert coral `#E5533D` only for expiry/stock warnings, ink `#12232B`.
- Rounded 16px cards, hairline borders, tiny shadow; big readable type for medicine names and dosages.
- **Hero signature:** a split layout — left: search bar with "Search medicine or generic name", three quick chips (Order from prescription, Baby care, Diabetes care) and a "Delivery in 60 minutes inside Dhaka" badge; right: a soft 3D lifted card with a pharmacist photo and a floating "Rx verified" chip.
- **Medicine cards:** compact rows on mobile, grid on desktop. Show brand, strength, pack size, price, a "Rx" tag when a prescription is required, stock state and an "Add" button that turns into a stepper.
- Counters for categories, an "How it works" 4-step strip (search → upload Rx → pharmacist checks → delivery), and an endless assurance marquee.

## Landing page sections (index.html)
1. Navbar: logo, links (Medicines, Categories, Offers, How it works, Contact), search icon, **cart button with badge**, theme toggle.
2. Hero with search, quick chips, delivery badge and the lifted pharmacist card.
3. Category rail: Tablets, Syrup, Baby care, Diabetes, Heart, Skin, Vitamins, First aid — icon tiles with hover lift.
4. **Today's offers** carousel (discount %, "ends in" countdown) — no fake urgency beyond the data.
5. Popular medicines grid with filter chips (Rx only / Non-Rx, brand, price range) and "Show more".
6. **How it works** 4 steps with a connecting line.
7. Prescription explainer: what a valid prescription needs (doctor name, BMDC reg, date, medicine, dose, signature), photo tips.
8. Trust strip: licensed pharmacy (drug licence no. placeholder), pharmacist on duty, genuine sourcing, cold-chain note.
9. Reviews with star distribution and "load more".
10. FAQ accordion, service area list, **big footer**.

## Data (catalog.js)
```js
categories: [{ id, name, icon, image }]
medicines: [{ id, name, brand, generic, strength, form, pack, price, oldPrice, category, rxRequired, stock,
              image, description, dosage: { adult, child, max }, sideEffects: [], warnings: [], manufacturer }]
offers: [{ id, title, text, code, endsAt, image }]
areas: ["Dhanmondi", "Mirpur", ...]
```

## Config (config.js): the owner edits only this
```js
const CONFIG = {
  brand: { name: "YOUR PHARMACY", tagline: "Genuine medicine, delivered", drugLicence: "DL-XXXXXXXX" },
  refPrefix: "RX",
  whatsappNumber: "8801817807594",   // international format, no + or spaces
  currency: "৳",
  delivery: { insideDhaka: 60, outsideDhaka: 120, freeAbove: 1000, etaInside: "60 minutes" },
  payment: { bkash: { number: "01XXXXXXXXX" }, nagad: { number: "01XXXXXXXXX" }, cod: true },
  storageKeys: { cart: "rx.cart.v1", patient: "rx.patient.v1", history: "rx.history.v1", theme: "rx.theme.v1" }
};
```
Never hardcode these values anywhere else. Read them everywhere through `CONFIG`.

## Medicine page (medicine.html?id=...)
- Breadcrumb, image with a soft zoom, brand + generic + strength, price with old price and discount %, Rx badge, stock state.
- Tabs: Description, Dosage, Side effects, Warnings, Reviews. "Prescription required" callout with an upload shortcut when `rxRequired`.
- Quantity stepper, "Add to cart", "Ask pharmacist on WhatsApp" (pre-fills the medicine name), related medicines by generic and category, recently viewed strip.

## Cart page (cart.html)
- Line items with stepper and remove, subtotal, delivery fee by area, **free delivery progress bar** toward `CONFIG.delivery.freeAbove`.
- **Prescription upload:** up to 3 images (`<input type="file" accept="image/*">`, preview, remove). Required when the cart contains any `rxRequired` item — inline error that scrolls into view if missing. Images stay in the browser (object URLs); explain that the customer sends them in WhatsApp.
- Patient details: name, phone, area, address, note; saved patient card auto-fills next time; "save for next time, stays in this browser only".
- Payment method cards (bKash / Nagad / COD) from config, then a required **TrxID** field for mobile banking.
- Order message:
  ```
  💊 MEDICINE ORDER — Ref: RX-261114-K7Q2
  👤 Name: ... · 📞 ... · 📍 Area: Dhanmondi
  🏠 Address: ...
  🧾 Items:
  1. Napa Extend 665mg × 2 — ৳60
  2. Seclo 20mg × 1 — ৳75 (Rx)
  🖼️ Prescription: attached (2 photos)
  🚚 Delivery: Inside Dhaka · ৳60
  💰 Total: ৳195 · bKash · TrxID: ...
  📝 Note: ...
  Time: <date/time>
  ```
- Empty-cart state with a "Browse medicines" button. Success screen clears the cart.
## WhatsApp handoff and bubble
- Every order/booking opens `https://wa.me/<CONFIG.whatsappNumber>?text=<encodeURIComponent(message)>` in a new tab. Nothing is sent until the customer presses send in WhatsApp. The owner confirms and manages everything **manually** on WhatsApp (+8801817807594).
- Build the message with line breaks and emoji exactly in the format shown in this prompt, skip empty optional fields, and include each item's ID so the owner can identify it.
- Every submission gets a **reference ID** (prefix from config + date + 4 random characters, e.g. `GH-261114-K7Q2`) shown on the success screen and written at the top of the message. Keep the encoded message under ~1,800 characters (shorten long lists) so `wa.me` never breaks.
- Success screen: animated check, the reference ID, an **"Open WhatsApp again"** button (same link) and a "Continue" button. Save the last 20 submissions in `localStorage` as a simple local history.
- Next to the send button: a short line saying nothing is charged or published here, and links to the terms and privacy tabs of `policy.html`.
- **Floating WhatsApp bubble** on every page: fixed bottom-right, official WhatsApp green, soft pulse ring, tooltip ("Questions about a medicine?") on hover and once after 4s on first visit. Opens `wa.me/<number>?text=Assalamu%20alaikum%2C%20I%20have%20a%20question%20about%20a%20medicine`. It must never overlap back-to-top, toasts or the mobile sticky bar.

## Big footer
Dark, rich, multi-column footer (it is a selling point of the theme):
- Brand column: logo, short about text, social icons (Facebook, Instagram, YouTube, TikTok, WhatsApp).
- Shop column, Health column, Help column (how to order, prescription guide, returns, delivery areas, FAQ).
- Contact column: WhatsApp +8801817807594 (click to chat), phone, email and address placeholders, opening hours.
- A "How it works" mini strip and a WhatsApp CTA ("Send your prescription on WhatsApp").
- Bottom bar: copyright with auto year, links to `policy.html` tabs, payment/service badges as styled text chips (no real brand logos), back-to-top button.

## policy.html and README.md
- `policy.html`: same header/footer, tabbed or sticky side-nav sections (Privacy, Terms, Refund/Return, Delivery or Booking policy) written for this business. Tabs are linkable with a hash (`policy.html#refund`).
- `README.md`: for theme buyers. Explain the file structure, how to change brand name, colours (tokens), fonts, WhatsApp number, charges, how to add or edit items in the data file, how to replace images, and how to deploy to any static host.

## Quality checklist (verify every item before finishing)
- [ ] All files are inside `pharmacy-delivery/`; works by opening `index.html` directly; no console errors.
- [ ] Design follows the direction in this prompt and does not look like a generic template.
- [ ] Every image/video is a related, copyright-free CDN asset that loads; fallbacks work; `assets/CREDITS.md` complete.
- [ ] Lucide icons render everywhere, including dynamic content.
- [ ] 3D effects smooth on desktop; graceful fallback on touch devices and with reduced motion.
- [ ] Light and dark themes both polished; toggle saved across pages; no flash on load; system preference respected.
- [ ] Cart totals, delivery fee and free-delivery progress all come from config and data.
- [ ] Rx-only items block checkout until at least one prescription image is attached.
- [ ] No medicine claim promises a cure; dosage and warnings come from the data file.
- [ ] Stock, expiry and discontinued states are designed, not just hidden.
- [ ] WhatsApp messages correctly encoded with every detail; bubble on all pages.
- [ ] Saved customer details persist and auto-fill; "clear saved details" works.
- [ ] Keyboard, focus states, aria-labels, contrast AA; meta, Open Graph, JSON-LD present.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll.
- [ ] README.md and policy.html complete; config and data files clean and commented.

## Output
Build in this order: `index.html` → `medicine.html` → `cart.html` → `policy.html` → `README.md`. Finish each page completely before starting the next. Write all files in full (no "add code here" placeholders, no TODOs). Finish with a short summary of the files and how to change: WhatsApp number, brand name, colours, delivery fees, payment numbers, and how to add medicines and offers.
