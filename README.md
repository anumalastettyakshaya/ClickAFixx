# ClickaFix Landing Page

A responsive landing page prototype for the ClickaFix civic issue reporting platform.

## Tech stack
- React + Vite
- Tailwind CSS
- Lucide React icons
- Browser Geolocation API
- HTML file input for camera/gallery photo selection

## Run locally

1. Install Node.js (LTS recommended).
2. Extract this ZIP.
3. Open the extracted `clickafix-landing-page` folder in VS Code.
4. Open the VS Code terminal and run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Current functionality
- Responsive landing page with navigation.
- Sections for issue categories, workflow and department dashboard concept.
- Photo selection using camera/gallery file input.
- Browser GPS location capture (requires localhost or HTTPS and user permission).
- Demo map illustration with sample pins.

## Not connected yet
This is a frontend landing-page prototype, not the complete ClickaFix application.
- Gemini API image classification
- Supabase database and image storage
- Real Leaflet/OpenStreetMap issue map
- Department routing and jurisdiction logic
- Login, complaint submission and status tracking

These should be integrated during the project build. Never put API keys in frontend code. Keep Gemini credentials in a backend `.env` file and do not commit it to GitHub.

## Folder structure

```text
clickafix-landing-page/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```
