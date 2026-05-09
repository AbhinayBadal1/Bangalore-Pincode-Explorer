# 📌 Bangalore Pincode Explorer

A premium, full-stack **"Utility Data" Dashboard** built with Next.js 15, React-Leaflet, and Tailwind CSS. The application features a striking, high-contrast brutalist design, dynamic geospatial rendering, and prefix-based search autocomplete. It manages a curated, verified dataset of over 120+ unique Bangalore pincodes and administrative nodes.

---

## ✨ Features

- 🏗️ **High-Contrast Brutalist Aesthetic:** Clean, premium, edge-to-edge utility interface using custom design tokens, dark borders, and sharp geometric controls.
- 🗺️ **Geolocated Live Map (React-Leaflet):** An interactive geospatial map locked strictly inside Bangalore's coordinates to prevent panning clutter.
- 🔄 **Smart Map Markers (Dynamic Zoom):**
  - **Zoomed Out (< 13):** Nodes are rendered as sleek brutalist micro-dots (black with white borders) to avoid map clutter.
  - **Zoomed In (>= 13):** Dots seamlessly morph into classic map pins for precise interaction.
- 🖱️ **Double-Click Node Explorer:** Double-clicking any map marker or dot triggers an instant bottom-left detail overlay revealing full regional metadata (Taluk, Division, District, and precise coordinates).
- 🔍 **Prefix-Based Intelligent Autocomplete:** Features a lightning-fast autocomplete dropdown on key inputs. Uses space-delimited word-prefix matching so that queries like `"sil"` return exactly **Silk Institute (560109)**.
- 🔗 **Google Maps Deep-Linking:** Replaces dead logistics fields with a functional "View on Google Maps" CTA, linking directly to the selected area's geolocations in a new tab.
- 🧭 **Seamless Native Navigation:** Synchronizes all search states directly with URL search params (`?q=`, `?map=1`), enabling native-feeling browser back-and-forward history tracking.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router, Client/Server Architecture)
- **Styling:** Tailwind CSS (Utility classes & custom brutalist components)
- **Mapping Engine:** Leaflet & React-Leaflet
- **Data Engine:** Structured JSON API Route with custom prefix-matching filtering
- **Icons:** Material Symbols (Google Fonts)

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to experience the application.

---

## 📂 Project Structure

```bash
├── app/
│   ├── api/pincodes/route.ts  # Prefix-based filtering API route
│   ├── globals.css            # Custom brutalist design tokens & scrollbars
│   ├── layout.tsx             # Edge-to-edge layout & navigation frame
│   └── page.tsx               # Main state machine, autocomplete & side-panel
├── components/
│   └── DynamicMap.tsx         # React-Leaflet map wrapper & marker controllers
└── data/
    └── pincodes.json          # 121+ completely deduplicated Bangalore pincodes
```
