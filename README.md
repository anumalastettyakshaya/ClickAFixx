# ClickAFix

A civic issue reporting and resolution platform. Citizens report public issues with a photo, description, and location. Officials update progress and attach proof of resolution.

**Live demo:** https://click-a-fix-three.vercel.app

## Team

- Harshita: Frontend, hosting, README
- Akshaya: Database, authentication, API integration
- Sanjana: Photo upload, GPS, maps
- Gayathri: AI classification and routing

## Tech Stack

React, Vite, Tailwind CSS (Supabase, Leaflet, and Gemini will be added as the project grows)

## Run Locally

1. Clone the repo
2. Run `npm install`
3. Run `npm run dev`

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

## Demo Flow

1. Open the live site and click **Sign up** as a citizen.
2. Go to **Home**, upload a photo, add a description, and detect or enter a location.
3. Choose a category and submit. Note the complaint ID shown on screen.
4. Open **My Reports** to see your complaint with its status (Reported).
5. Open **Community** to see the public feed.
6. Log in as an official to view assigned complaints and update the status.

**Validation:** submitting an empty form shows errors for the photo, location, category, and description.
