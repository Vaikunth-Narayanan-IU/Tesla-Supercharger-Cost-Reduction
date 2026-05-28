# Supercharger Cost Reduction Command Center

Synthetic executive analytics dashboard for a Tesla Charging Cost Reduction / Energy Engineering internship portfolio submission.

This application simulates how a charging cost reduction team could identify, prioritize, and justify cost-saving opportunities across a synthetic Supercharger-style network using tariff optimization, solar plus storage modeling, incentive tracking, and transparent priority scoring.

Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.

## Why This Was Built

The project was designed to mirror the analytical responsibilities of a Charging Cost Reduction team:

- identify run-rate savings opportunities across a charging network
- benchmark current tariffs against alternative structures
- model solar plus storage economics with user-adjustable assumptions
- track incentives, grants, and application urgency
- prioritize sites under operational and implementation constraints
- translate analysis into executive-ready recommendations

## Features

- Premium, Tesla-inspired command-center interface with motion-rich dark UI
- Deterministic synthetic dataset covering 216 charging sites across 12 states
- Network cost dashboard with filters, map, scatterplots, and ranked tables
- Tariff optimizer comparing four synthetic rate structures
- Solar plus storage payback model with live sliders
- Incentive and grant tracker with expected-value application queue
- Priority engine with transparent, adjustable scoring weights
- Executive memo generator with copy, download, and print actions
- Methodology section explaining logic, assumptions, and limitations
- Frontend-only architecture suitable for static hosting

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide React

## Project Structure

```text
src/
  components/
  data/
  hooks/
  types/
  utils/
  App.tsx
  main.tsx
  index.css
```

## Running Locally

1. Open the app directory:

```bash
cd Tesla-Supercharger-Cost-Reduction
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open the local Vite URL shown in the terminal.

## Building

```bash
cd Tesla-Supercharger-Cost-Reduction
npm run build
```

## Previewing the Production Build

```bash
cd Tesla-Supercharger-Cost-Reduction
npm run preview
```

## Deploying on Render

This project is configured for Render Static Sites.

1. Push repo to GitHub
2. Create New Static Site on Render
3. Connect repo
4. Use build command: `npm install && npm run build`
5. Use publish directory: `dist`
6. Add rewrite rule `/* -> /index.html` if not using `render.yaml`
7. Deploy

The repository root includes a `render.yaml` Blueprint configured for a Render Static Site from the repo root.

## Deployment Notes

- No backend, database, server process, API key, or external data service is required.
- All portfolio data is synthetic and generated locally in TypeScript.
- The app is SPA-safe for static hosting with client-side rewrites.
- The Vite build is root-hosted and does not depend on localhost URLs or environment variables.

## Synthetic Data Disclaimer

Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.

## Role Relevance

This project was designed to mirror the analytical responsibilities of a Charging Cost Reduction team: identifying run-rate savings, benchmarking tariffs, modeling solar/storage economics, tracking incentive opportunities, and translating analysis into clear recommendations.
