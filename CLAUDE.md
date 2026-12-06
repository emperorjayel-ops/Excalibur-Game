# CLAUDE.md — Excalibur Line: The Game

Created by OPS' Broker

## Project

**Excalibur Line — The Game**: a playable web game of the actual Excalibur Line running around the United States — the overhead magnetic hover train picks up passengers and packages, and businesses plug in their actual products and sell them on the Line, moving state to state, in a **B2B-only, Amazon-style drop-shipping marketplace** (the Line holds NO product; sellers hold and ship their own products via DHL, FedEx, and USPS; delivery inside the United States only). Owner: Honorable Jay Ladon Dickey Sr. EL, OMNI-PRESENT SOLUTIONS, INC.

This project has **no GitHub repo yet** — it is staged locally. Do not publish it anywhere without the owner's word.

## Tech in this folder

- `index.html` — the whole game: one self-contained HTML file (hand-written HTML/CSS/JavaScript, canvas-drawn, no build step, no server, no accounts). Edit it directly.
- `vendor/qrcode.js` — QR Code Generator for JavaScript by Kazuhiko Arase (MIT), vendored locally for shipment QR codes.
- `vendor/aframe.min.js`, `vendor/aframe-ar.js` — A-Frame (MIT) + AR.js (MIT) hologram stack.
- `vendor/adaptive.js`, `vendor/adaptive.css` — runtime adaptive-tier detector shared with the hologram tests.
- `hologram/ar.html` — camera marker-AR hologram (Hiro marker); `hologram/preview.html` — non-camera 3D preview fallback; `hologram/marker.html` — printable marker page; `hologram/assets/` — hologram art.
- `screenshots/` — verification screenshots. Not game content.
- `README.md` — full game documentation. Keep it accurate when behavior changes; its "Honest limits" section must stay truthful.

Open-source backbone identified for the real build-out: **Karrio** (multi-carrier shipping — FedEx/DHL/USPS rates, labels, tracking), **Medusa** and **Saleor** (commerce engines with B2B/marketplace support), **ZXing / ZXing-JS** and **html5-qrcode** (QR generation/scanning), **Bitcoin Core + Counterparty** (payments).

## Standing rules (apply to every change)

- **Cross-platform, no exceptions:** must work on the owner's Samsung Galaxy S9 (SM-G960U), iPhones (Safari/WebKit), all other phones, and laptops/desktops. Responsive; mouse, touch, and keyboard controls all keep working.
- **Adjust to the device:** the runtime adaptive tiers stay — **full / reduced / basic** (CSS-only, no WebGL) — with particle counts and quality scaling automatically, camera AR → 3D preview → CSS hologram fallback, and reduced-motion honored.
- **The train:** overhead magnetic hover train hanging below a single top rail with a visible magnetic gap — no wheels, no ground track. Lettering on the train is exactly "Excalibur Line"; home is labeled "Fort Valley Georgia". **No train horn, ever** — arrivals are announced by a station-style PA announcement (visual/text).
- **The map:** Fort Valley, Georgia (home) + the Nine states (GA, IL, MS, AL, TN, SC, NC, FL, KY) + Las Vegas, NV. US only.
- **Marketplace law of the game:** B2B ONLY — business to business, never consumer-to-business or business-to-consumer. The Line holds no inventory; sellers ship their own products; carriers are DHL, FedEx, USPS; delivery inside the United States only; seller is paid on delivery.
- **One-picture rule:** all art is drawn in a single canvas pass with one palette and one light direction, finished with a unified color grade + vignette, so every scene reads as ONE seamless picture — no cut-outs, no stickers, no stacked images. UI panels are translucent glass blending over the scene.
- **Lane separation:** this is Excalibur Line only. No HIIYAH material in the game.
- **Credit:** "Created by OPS' Broker" stays in the files and on the credits. Do not remove it, do not add any other creator name.
- **Honesty:** the README's simulation labels stay truthful. Nothing in the game may be described as a real sale, real shipment, or real payment until it actually is one (see below).

## ⭐ REAL PAYMENTS — the top requirement (owner's firm direction, 2026-11-25)

The owner has rejected the payment layer being simulation-only: **"I need for it to be real… I just need for the wallets to be real wallets… Connect me to the real Bitcoin blockchain."** The marketplace checkout must move from in-game simulation to **real transactions**:

1. Replace the simulated payment flow with **real wallet integration** on the open-source Bitcoin stack: **Bitcoin Core + Counterparty** (the same stack FinSwap presents and uses).
2. Buyers pay with **Bitcoin (BTC), PERFECTCERTS, WEALTHTICKET** (the owner's Counterparty assets on the Bitcoin blockchain), and **Alpine Gold-backed currencies**. Replace the fictional in-game sim rates with real chain/market rates.
3. **Business buyers and sellers transact from their own real wallets.** The game constructs the payment request / address / QR; the buyer's wallet signs and broadcasts; the seller is paid on delivery, verified against the real chain — not credited in a fictional treasury.
4. **Never hold, request, receive, store, or transmit a user's seed phrase or private key — server-side or anywhere else.** No custodial key storage, ever. A public address is all a flow may ask for.
5. Keep the game itself fully playable. Stage the change honestly: any payment path not yet connected and verified with a real (even tiny) transaction stays labeled simulation in the UI and README; remove the label only for verified-live paths, and update the README's "Honest limits" in the same change.
6. Tracking codes and QR codes generated locally are in-game artifacts unless tied to a real Karrio/carrier label — label them accordingly.

## Working notes

- Verify changes headlessly where possible (zero JS errors; full B2B flow: list → sale → seller ships via carrier → load → haul → delivered → seller paid; tracking lookup returns timeline + QR; Hologram View toggles) and refresh `screenshots/` when visuals change.
- Report only completed, verified results. An attempt is not a result.
