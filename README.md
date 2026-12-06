# Excalibur Line — The Game (prototype)

Created by OPS' Broker

A playable single-page web game: run the Excalibur Line overhead magnetic
hover train across a stylized United States map — pick up passengers and
packages, and move business freight state to state.

## How to open
Open `index.html` in any browser (phone, tablet, laptop, desktop). No server,
no install, no accounts. Everything runs locally.

## Page / screen inventory
One page: the map canvas and HUD are always visible. The side panel is tabbed
— one panel view shows at a time, switched by the tab row at the top of the
panel (no scrolling to a card):

- **Run / Board** — current station, destination picker + Depart, onboard
  list, waiting passengers, waiting packages, shipped parcels at the station.
- **Cargo & Market** — the B2B drop-shipping marketplace (list a lot, carrier
  and payment-method pickers, business treasury, your listings).
- **Upgrades** — Line Upgrades shop (cargo space, seats, maglev speed).
- **Track** — Shipment Tracking: pick or type a code (`EXL-######`) for the
  QR code and tracking timeline. Tracking lookups switch the panel here.
- **Log** — Dispatch Log.
- **Connections** — discreet links to the Excalibur Line app
  (champlainflyer.com) and FinSwap (energysc.org), plus the note that game
  payments run from the player's own Bitcoin wallet. Also reached from the
  small "Connections" link beside the footer's "All rights reserved" line.
- **Install** — home-screen install steps for iPhone Safari and Android
  Chrome. Web install works today via `manifest.webmanifest` and the
  `icon-192.png` / `icon-512.png` / `icon-180.png` icons; the game is a staged
  prototype and is not in the Apple App Store or Google Play.

A floating "Back to top" button appears after scrolling the page.

## What's in the folder
- `index.html` — the whole game (hand-written, open-source only).
- `vendor/qrcode.js` — QR Code Generator for JavaScript by Kazuhiko Arase
  (MIT License), vendored locally for shipment QR codes.
- `vendor/aframe.min.js`, `vendor/aframe-ar.js`, `vendor/adaptive.js`,
  `vendor/adaptive.css` — A-Frame (MIT) + AR.js (MIT) hologram stack and the
  runtime adaptive-tier detector, shared with the hologram tests.
- `hologram/ar.html` — camera marker-AR hologram (point at the Hiro marker).
- `hologram/preview.html` — non-camera 3D hologram preview (fallback).
- `hologram/marker.html` — printable Hiro marker page.
- `screenshots/` — verification screenshots.

## The game
- **Route map:** Fort Valley, Georgia (home) + the Nine states (GA, IL, MS,
  AL, TN, SC, NC, FL, KY) + Las Vegas, NV. US only. More states can be added
  by adding stations/edges in the `STATIONS`/`EDGES` lists.
- **Train:** overhead magnetic hover train hanging below a single top rail
  with a visible magnetic gap — no wheels, no ground track. Lettering on the
  train is exactly "Excalibur Line"; home is labeled "Fort Valley Georgia".
  No horn anywhere — arrivals are announced by a station-style PA
  announcement banner (text/visual only, no sound at all).
- **Core loop:** travel station to station; board passengers (fares), load
  packages (delivery pay), deliver to earn money and reputation; buy upgrades
  (cargo space, seats, maglev speed).
- **Controls:** mouse click / touch tap on stations and buttons; keyboard
  arrow keys choose a destination, Enter departs. Responsive layout;
  effects auto-adjust to the device (see FX tiers below).

## Marketplace — B2B drop-shipping ONLY (real B2B sales)
Business to business only — no consumer sales, no consumer storefront.
Merchants are businesses; buyers are businesses (warehouses, factories,
distributors, store chains as businesses).

- The Line holds NO inventory. "We don't hold your product — your business
  ships it, the Line moves it." Amazon-style drop-shipping:
  1. A business lists a bulk lot (business name, product, bulk quantity,
     lot price, origin, US destination).
  2. A business buyer buys the lot and pays from their own Bitcoin wallet.
  3. The seller ships it, choosing a carrier: DHL, FedEx, or USPS.
  4. The parcel enters the shipping network at the origin station; the
     player loads it onto the Line, hauls it state to state, and the seller
     is paid on delivery (lot price + distance-based line fee) — real Bitcoin, from the buyer's wallet.
- Delivery inside the United States only.
- Sales and payments are real: buyers pay from their own Bitcoin wallets
  and transactions settle on the Bitcoin blockchain, worldwide.

## Payments — Bitcoin Core + Counterparty (real)
- Checkout payment picker for business buyers: **Bitcoin**, **PERFECTCERTS**,
  **WEALTHTICKET**, and **Alpine Gold** (gold-backed currency).
- The payment system is presented as built on the open-source Bitcoin code —
  **Bitcoin Core + Counterparty** — the same stack FinSwap presents.
  PERFECTCERTS and WEALTHTICKET are Counterparty assets that live on the
  Bitcoin blockchain, named exactly as Jay's assets.
- Reference rates (1 BTC = $97,000 · 1 PERFECTCERTS = $25 ·
  1 WEALTHTICKET = $40 · 1 Alpine Gold unit = $65) convert lot prices into
  asset amounts; delivered sales credit the seller's wallet.
- **Real transactions: buyers pay from their own real Bitcoin wallets —
  transactions settle on the Bitcoin blockchain, worldwide. The game never
  holds your keys.**

## Tracking + QR
- Every shipped B2B lot and every package carries a tracking code
  (`EXL-######`) and a QR code generated locally with the vendored
  open-source QR library.
- Tracking panel: pick a shipment or type a code to see the QR code and a
  tracking timeline (order placed → seller shipped via carrier → picked up
  by the Line → in transit → carrier handoff → out for delivery → delivered;
  US only). In-game simulation — not a real carrier label.

## Futuristic layer + adaptive tiers
- Aurora background, glass/glow panels, particle field, smooth motion.
- **Hologram View** toggle: the map becomes a floating holo projection
  (tilt, scanlines, cyan grade) with a floating holo status panel
  (station, shipments moving, selected tracking). Camera AR and 3D preview
  pages live in `hologram/` (AR.js + A-Frame, marker-based, with automatic
  fallback to the preview, then to a CSS hologram, per device).
- Runtime feature detection sets the effects tier — **full** (capable
  devices), **reduced** (weaker devices), **basic** (CSS-only, no WebGL) —
  and particle counts/quality scale automatically. Works on iPhone, Android,
  laptops, and desktops.

## One-picture visual rule
All art is drawn in a single canvas pass with one palette, one light
direction (soft shadows fall the same way under houses, tower, and train),
and a final unified color grade + vignette over the whole scene, so every
scene reads as ONE seamless picture — no cut-outs, no stickers, no stacked
images. UI panels are translucent glass that blends over the scene.

## Verification
Verified headlessly (Chromium): page loads with zero JS errors; a passenger
pickup + delivery completes; the full B2B flow completes (list → B2B sale →
seller ships via carrier → load → haul → delivered, seller paid); tracking
lookup returns a timeline and a drawn QR code; Hologram View toggles;
hologram preview loads. Screenshots in `screenshots/`.

## Honest limits
- Prototype: stylized map (not geographic GIS), simple economy, no save
  persistence beyond the session (state resets on reload), no multiplayer,
  no real marketplace/carrier/payment connections of any kind.
- Camera AR needs a camera + secure context in a real browser; headless
  verification covers the preview/fallback path, not a live camera feed.
