# Excalibur Line — Open-Source Stack (Repertoire Inventory)

Created by OPS' Broker
Assembled 2026-11-25 at Jay's direction: "the best open source codes… movie-action… all the good graphics and effects… compatible with Xbox and PlayStation also… people with VR should be able to plug in."

Everything below is **vendored locally** under `~/workspace/excalibur-line-game/vendor/` — downloaded from official sources (npm registry tarballs / official GitHub releases), with license files preserved in each folder. Nothing here is published or wired into the game build yet; this is the repertoire the rebuild draws from.

**Verification performed:** each web library's main module was import- or parse-checked in Node (results noted per item). Versions are the exact versions downloaded.

---

## 1. Core graphics & effects stack (web lane)

| Library | Version | License | Local path | What it's for in this game/world |
|---|---|---|---|---|
| **Three.js** | 0.187.0 | MIT | `vendor/three/` | The anchor: real-time 3D rendering (WebGL). The top-tier bullet train, drones, stations, and the route world are built as true 3D models instead of flat 2D canvas. Ships with the full `examples/jsm` addons (`three/addons`): post-processing (below), WebXR (below), loaders, controls. **Verified:** Node import OK, `REVISION = 187`. |
| **Three.js post-processing addons** | (in three 0.187.0) | MIT | `vendor/three/examples/jsm/postprocessing/` | `EffectComposer` + `UnrealBloomPass` + `OutputPass` — the blue glow on the top-tier train, lit windows, energy trails, neon station light. This is the "movie glow" layer. |
| **postprocessing** (vanruesc) | 6.39.6 | Zlib (permissive) | `vendor/postprocessing/` | High-performance alternative post-processing pipeline for Three.js (bloom, vignette, chromatic aberration, SMAA). Faster on mobile GPUs than the stock composer — the effects lane for phones. **Verified:** module parse OK. |
| **GSAP** | 3.15.1 | GSAP Standard License — **free for commercial use, no charge** (all formerly-paid plugins included free since 2025; not an OSI license, and the npm package ships no LICENSE file — terms at gsap.com/standard-license) | `vendor/gsap/` | Cinematic animation and easing: camera moves, train acceleration curves, drone flight paths, UI motion. Includes MotionPath, Flip, Draggable, ScrollTrigger and every plugin in the download. **Verified:** Node import OK, version 3.15.1. |
| **PixiJS** | 8.23.0 | MIT | `vendor/pixi.js/` | GPU-accelerated 2D (sprites) — the fallback/hybrid lane: HUD, map overlays, speed lines, and full-2D mode for weak devices that can't hold 3D frame rates. **Verified:** module parse OK. |
| **tsParticles** | 4.6.0 | MIT | `vendor/tsparticles/` | Particle engine: speed streaks, hover-thrust shimmer, sparks, rain/snow/weather mood, celebration bursts at stations. **Verified:** package + LICENSE present, bundle files in place. |
| **A-Frame** | 1.8.0 | MIT | `vendor/aframe/` | WebXR framework built on Three.js — the VR/AR lane (see §4). **Verified:** module parse OK. (Note: older loose files `vendor/aframe.min.js` / `vendor/aframe-ar.js` from earlier hologram tests also remain in `vendor/` untouched; this folder is the canonical, versioned copy.) |

### How the stack maps to Jay's requirements

- **Top-tier bullet train with blue glow** → Three.js 3D model + `UnrealBloomPass` (or postprocessing's BloomEffect on mobile) for the glow; GSAP for the glide/acceleration feel.
- **Movie-action cinematic feel** → GSAP-driven camera moves (tracking shots, fly-bys), camera shake and parallax, tsParticles speed streaks, light trails from the post-processing pass.
- **Drones launching off the train** → Three.js models on GSAP MotionPath flight curves, particle shimmer at launch.
- **Day/night and weather mood** → Three.js lighting/fog + tsParticles rain/snow; scene lighting graded through the post-processing pipeline.
- **Runs on a Galaxy S9 and iPhones — hard requirement** → WebGL with **quality scaling**: bloom/particle counts/resolution scale down by device capability, PixiJS 2D fallback for weak GPUs, graceful non-3D fallback. Nothing in this stack excludes a device; features detect and adapt at runtime.

---

## 2. Cross-platform engine lane — Godot

| Item | Version | License | Local path |
|---|---|---|---|
| **Godot Engine** (Linux editor binary) | 4.7.2-stable | MIT | `vendor/godot/Godot_v4.7.2-stable_linux.x86_64` (+ the original `.zip`) |
| **Godot export templates** | 4.7.2-stable | MIT | `vendor/godot/Godot_v4.7.2-stable_export_templates.tpz` |

**Verified:** the editor binary was executed — it reports `4.7.2.stable.official`. Godot's `LICENSE.txt` is preserved in `vendor/godot/`.

Godot is the open-source game engine: one project exports to **Windows, Mac, Linux, Android, iOS, and web (HTML5)**. This is the native-app lane alongside the web stack — same game, built once, exported per platform.

---

## 3. Platform compatibility — the honest map

| Target | Status with this stack | How |
|---|---|---|
| **Phones (Galaxy S9, iPhone, all others)** | ✅ Covered now | Web build (Three.js/PixiJS) in any mobile browser + Godot Android/iOS exports. Quality scaling + graceful fallback per Jay's cross-platform rule. |
| **Computers (Windows / Mac / Linux)** | ✅ Covered now | Web build + Godot native exports. |
| **Web (any browser)** | ✅ Covered now | The primary lane; also the delivery route for VR (§4) and the interim Xbox lane (below). |
| **Steam / PC storefronts** | ✅ Pathway open | Godot exports a standard PC build; Steam publishing is a storefront account/paperwork step, not a code problem. |
| **Xbox** | ⚠️ **Pathway identified — gated by Microsoft's program, NOT "compatible out of the box"** | No open-source code alone puts a game on Xbox. Console release runs through **ID@Xbox** (already in progress for Jay) plus Microsoft's own SDK and approval. Interim playable lane: the web build runs in the **Xbox Edge browser** today. Godot Xbox ports exist through third-party porting/publishing providers (e.g., W4 Games, Lone Wolf Technology). |
| **PlayStation** | ⚠️ **Pathway identified — gated by Sony's program, NOT "compatible out of the box"** | Same reality: release runs through **PlayStation Partners** (already in progress for Jay) plus Sony's SDK and approval. Godot console ports exist through the same third-party providers. No honest stack can promise more than this. |
| **Nintendo Switch** | ⚠️ Same holder-gated note | Nintendo's developer program + SDK; third-party Godot porting providers cover Switch as well. Named here because it's the other major console platform. |

**Bottom line for consoles:** the code side is solved (Godot + third-party console ports). The gate is the platform holders' partner programs — which Jay already has in motion for both PlayStation and Xbox.

---

## 4. VR lane — "people with VR should be able to plug in"

- **WebXR** is the open standard for VR in the browser, and this stack carries it twice over: **Three.js WebXR addons** (`vendor/three/examples/jsm/webxr/` — `VRButton`, `XRButton`, controller/hand models — verified present) and **A-Frame 1.8.0** (`vendor/aframe/`), the WebXR framework built on Three.js.
- What that means: the game/world built on this stack can be **entered from VR headsets through the headset's WebXR browser** (Meta Quest Browser and other WebXR browsers) — the player plugs in from the web version, **no app-store gate** for that lane.
- **Honest limits:** standalone headsets are mobile GPUs — the same quality-scaling rule applies harder (reduced bloom/particles, simpler geometry inside VR). Native **Quest Store** publishing is a separate Meta program, only if ever wanted.
- **Status: pathway built into the stack** — the libraries are vendored and verified. It is **not** a finished VR build; the world still has to be built on the stack.

---

## 5. POWER — open-source code for giving energy to phones

Jay asked for "open source code for energy that just gives your phone power." The straight answer first, then what genuinely exists:

### The physics, plainly
**Code cannot create power.** Charging is hardware — coils, chips, batteries. No library, open-source or otherwise, makes a phone gain charge "just by being in a certain situation." What code *can* do is **manage and control** real charging hardware: run a wireless-power transmitter/receiver, manage a battery safely, and squeeze the most out of solar/harvested energy. Anyone selling "software that charges your phone from the air" is selling fiction.

### What is genuinely open source (verified on GitHub 2026-11-25, fetched where fetchable)

All under `vendor/power/`:

| Project | License | State | What it actually is |
|---|---|---|---|
| **LibreSolar bms-firmware** | Apache-2.0 | ✅ Active (updated Nov 2026), 279★ | Firmware for battery-management boards (TI bq769x0 family) — the code that keeps lithium battery packs charging safely. Fetched: `vendor/power/bms-firmware/` |
| **LibreSolar charge-controller-firmware** | Apache-2.0 | ✅ Active (updated Nov 2026), 197★ | Firmware for MPPT/PWM solar charge controllers — turns solar input into managed battery charging. Fetched: `vendor/power/charge-controller-firmware/` (the matching open hardware design, LibreSolar mppt-2420-lc, is CC-BY-SA-4.0) |
| **foxBMS 2** (Fraunhofer IISB) | BSD-3-Clause (software) + CC-BY-4.0 (hardware/docs) — license files verified in the repo | ✅ Active (updated Oct 2026), 512★ | Research-grade open battery-management system — the heavy-duty end of charge management. Fetched: `vendor/power/foxbms-2/` |
| **Qi wireless receiver (ATtiny13)** — vinodstanur/qi_wireless_receiver_attiny13 | ⚠️ **No license file** | Hobby project, 61★, last updated 2019 | Real working code for the *receiving* side of Qi wireless charging on a tiny microcontroller. Fetched for reference: `vendor/power/qi_wireless_receiver_attiny13/` — **reference only: with no license, it is not legally reusable in a product.** |
| **DIY Qi Charger** — drewsum/QI_Charger | ⚠️ **No license file** | Hobby project, 20★, last updated 2019 | A DIY Qi wireless phone-charger build (ESP32-era hobby design). Fetched for reference: `vendor/power/QI_Charger/` — same no-license warning. |

### What is NOT open source — said plainly
- **The Qi standard itself** belongs to the Wireless Power Consortium; the full specification is members-only. The open projects above are small hobby implementations around it — there is **no** mature, licensed, open-source Qi stack for phones.
- **Long-range "power through the air"** (Energous WattUp, Powercast, Ossia Cota) is **proprietary and patented** — no open-source version exists.
- **Ambient energy harvesting** (scavenging RF/solar/vibration) is real physics but yields **microwatts to milliwatts** — enough for sensors, nowhere near a phone's watts. Open-source activity there is scattered university research fragments (e.g., the WISP batteryless-RFID platform's repos — small, unlicensed, stale), **not** a usable phone-charging technology. Nothing in this lane was worth vendoring.

### The practical application for Jay
- **In the game/world:** the Excalibur Line's interior already calls for charging spots at seats. The real-world version of that is **Qi wireless-charging pads (hardware purchase)** built into the train, with charge management of exactly the kind the LibreSolar/foxBMS code runs. The code in `vendor/power/` is the management layer; the pads, coils, and power supply are hardware buys. No code purchase is needed — and no code alone makes it work.
- **In the game's fiction:** the Energy Source theme can honestly borrow the real concepts — MPPT solar management, smart battery systems, wireless pads at every seat — which are futuristic because they're *engineered*, not because software conjures power.

---

## Totals

- Web stack: three 0.187.0 · gsap 3.15.1 · pixi.js 8.23.0 · postprocessing 6.39.6 · tsparticles 4.6.0 · aframe 1.8.0
- Engine: Godot 4.7.2-stable (editor + export templates)
- Power lane: LibreSolar bms-firmware · LibreSolar charge-controller-firmware · foxBMS 2 · 2 Qi reference projects (unlicensed — reference only)
- All vendored under `~/workspace/excalibur-line-game/vendor/` with licenses preserved. Nothing published; the game/scene builds were not modified by this stack work.
