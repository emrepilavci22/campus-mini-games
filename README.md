# Campus Mini Games

An interactive 3D open-world browser game set on the **Işık University Şile Campus** (Istanbul, Turkey), featuring procedurally generated buildings and real-world terrain elevation.

## Game Modes

- **Taxi Mode:** Drive a BMW 320i G20 taxi, pick up students across campus and off-campus stops (Market, Dorms, Youth Camp), and earn fares, tips, and star ratings.
- **Treasure Hunt:** Follow clue posters across campus, locate the Mysterious Student for the secret code, and unlock the treasure chest at Youth Camp.
- **Parking Master:** Test your precision across 5 campus parking stages with tight bays, traffic cones, and alignment scoring.
- **Drift Challenge:** Slide through closed-course campus Drift Zones with handbrake physics, tire smoke, live drift angles, and up to `x5` combos.

## Features

- **Character & Vehicle Customization:** Choose Female/Male character styles, outfit colors, and Taxi Yellow or Dark Navy BMW 320i G20 finishes.
- **ESC Pause Menu:** Pause timers and physics anytime, switch modes, reset position, or toggle audio and graphics quality.
- **Real Campus Data:** Built from OpenStreetMap geometry and Mapzen Terrain Tiles elevation data.

## Controls

| Key | Action |
| --- | --- |
| `W A S D` / `Arrows` | Walk / Drive |
| `Mouse` | Camera (click screen to lock) |
| `Shift` | Sprint / Sport Mode |
| `Space` | Jump / Handbrake Drift |
| `F` | Enter / Exit BMW 320i G20 |
| `E` | Inspect nearby poster (Treasure Hunt) |
| `M` | Full campus map |
| `N` | Day / Night cycle |
| `H` | Controls & coordinates |
| `ESC` | Pause menu |

## Tech Stack

- **Vite**, **React 19**, **TypeScript**
- **three.js**, **@react-three/fiber**, **@react-three/drei**, **zustand**

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. To create a production build:

```bash
npm run build
```

## Credits & Licenses

- **Map Data:** © OpenStreetMap contributors (ODbL 1.0)
- **Elevation:** Mapzen Terrain Tiles (AWS Open Data)
- **Character Models:** Kenney *Mini Characters* (CC0 1.0)
- **Code:** MIT License (see `LICENSE` and `CREDITS.md`)
