# Family Alert System (FAS) — Behavioral Road Safety Platform

> *"Fines punish. Families persuade."*

**Family Alert System (FAS)** is an interactive road-safety behavioral intervention platform and optical speed-detection simulator designed for Indian urban mobility corridors. It demonstrates how existing ANPR/ITMS speed cameras can replace impersonal fines with compassionate, non-shaming alerts sent to a single pre-consented family member.

---

## Features

### 1. Interactive Roadside Monitor (Dual-Mode Optical Detector)
- **Simulation Mode:** Two-lane virtual track with calibrated **Gate A** and **Gate B** (10m spacing). Dispatches only the user-selected vehicle at the exact speed set on the slider (10–140 km/h) and flashes each gate as the vehicle crosses.
- **Webcam Mode:** Uses `getUserMedia` to detect real object motion crossing Gate A and Gate B via frame-diffing and calculates estimated speed in km/h (with graceful fallback to Simulation Mode if camera permission is denied).
- **Simulation Test Dispatcher:**
  - 4 preset Indian vehicle profiles (`UP 32 AB 1234`, `MH 01 DE 8842`, `DL 04 CA 5910`, `KA 05 MN 3021`) plus **custom plate entry**.
  - 4 deployment zones with distinct speed limits and statutory base fines:
    - Urban Arterial Road — `60 km/h` (Base fine: ₹2,000)
    - School & Hospital Zone — `30 km/h` (Base fine: ₹2,000)
    - City Entry/Exit Point — `50 km/h` (Base fine: ₹1,500)
    - Accident-Prone Stretch — `40 km/h` (Base fine: ₹2,000)
- **Live Session Telemetry & Fine Calculator:** Tracks vehicles clocked, violations, concession alerts, full fines, total fines levied, and total amount saved via the monthly concession policy. Includes a collapsible per-zone challan schedule and **Reset Session** button.

### 2. Automated Dispatch Pipeline & Dynamic SMS Preview
- **4-Stage Step-by-Step Verification Workflow:** Animated sequential pipeline connected by directional arrows with live monospace timestamps (`01 → 02 → 03 → 04`):
  1. Speed Camera Captured
  2. Vehicle Database (VAHAN) Lookup
  3. Opt-In Family Consent Verified
  4. Gentle SMS Dispatched
- If the detected speed is within the zone limit, the alert is suppressed with an inline confirmation.
- **Compassionate Family SMS Preview:** Displays the dispatched message inside a notification frame with the key exceedance line highlighted:
  > *"This is a road safety alert. **Your family member exceeded the speed limit today at [HH:MM] near [Zone].** Overspeeding puts their life and others at risk. Your care can help them drive safer. For safety resources: fas-safety.in/care"*
- Withholds exact km/h speed, avoids shaming language, and routes to a single masked, consented contact.

### 3. Live Violation Tracking & 2-Violation Monthly Concession Dashboard
Automatically tracks monthly occurrences per vehicle plate in real time:
- **1st Monthly Alert:** `Non-Penal` (₹0 fine, family awareness only)
- **2nd Monthly Alert:** `50% Concession` (50% reduced fine + family alert)
- **3rd+ Violation:** `Standard Enforcement` (full statutory e-Challan)

Every new violation detected in the simulator prepends directly to the tracking table and updates the KPI counters. Includes:
- Search by vehicle plate number
- Filter by deployment zone dropdown
- Filter by policy tier / acknowledgement status
- Inline **Mark Acknowledged** action button for `Delivered` alerts

### 4. Alert Detection Detail & Actions View
Clicking **Inspect** on any table row opens a detailed record page featuring:
- Full ANPR camera telemetry and zone context
- Audit & dispatch timeline (updated live when actions are taken)
- Dispatched family SMS preview with the highlighted alert line
- Monthly concession ledger showing the active tier
- Working actions: **Mark Family Acknowledged**, **Send Follow-Up Care SMS**, and **Update Opt-In Contact**

### 5. Privacy, Ethics & Theme Support
- 5-card architecture overview: *Opt-In Participation Only*, *Single Trusted Contact*, *Zero Public Shaming*, *Safety-Only Data Usage*, and *Existing Infrastructure Ready*.
- Light-mode Swiss Civic-Tech default with a persistent **Light / Dark** theme toggle (`localStorage`).
- Responsive layout across desktop, tablet, and mobile viewports.

---

## Tech Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite 8](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Typography:** Plus Jakarta Sans, DM Sans, and JetBrains Mono (`tabular-nums`)

---

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── index.css                      # Tailwind v4 theme tokens & dark variant
    ├── App.tsx                        # Root state, theme toggle, navigation & actions
    ├── types/
    │   └── fas.ts                     # TypeScript interfaces & union types
    ├── data/
    │   └── initialData.ts             # Vehicle presets, zones, seed records & SMS helpers
    └── components/
        ├── Navbar.tsx                 # Sticky header, smooth scroll, theme toggle
        ├── HeroSection.tsx            # Hero copy, metrics & ANPR-to-SMS showcase card
        ├── SimulatorWorkbench.tsx     # Optical monitor, webcam detector, pipeline & SMS
        ├── TrackingDashboard.tsx      # Concession KPIs, filters & live detection table
        ├── AlertDetailView.tsx        # Single-record audit detail & family actions
        ├── PrivacyArchitecture.tsx    # 5-card privacy & zero-hardware section
        └── Footer.tsx                 # Institutional footer
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (20+ recommended)
- npm

### Local Development

```bash
# Install dependencies
npm install

# Start the dev server (runs on port 3000)
npm run dev
```

### Production Build & Type Check

```bash
# Run TypeScript check
npm run lint

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Deployment (Vercel)

This project is configured for zero-config deployment as a **Vite** application on Vercel:
1. Push your repository to GitHub.
2. Import the repository in Vercel with Framework Preset set to **Vite** and Root Directory set to `./`.
3. Deploy — `npm install` and `npm run build` will run automatically.

> **Note:** Webcam Mode requires HTTPS (provided automatically by Vercel) and browser camera permissions.

---

## Disclaimer

This application is an interactive policy prototype and simulator built for demonstration purposes. All vehicle registrations, VAHAN lookups, masked phone numbers, and SMS dispatches are simulated client-side with no real personal data stored or transmitted.
