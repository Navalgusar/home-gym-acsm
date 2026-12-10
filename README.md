# Home Gym ACSM Protocol

A React and TypeScript home-workout tracker with warm-up, Workout A, and Workout B exercise decks. The app includes a four-week rotation schedule, exercise illustrations, set tracking, notes, a rest timer, and a tempo pacer.

## Features

- Navigate exercises with the deck tabs, step buttons, previous/next controls, keyboard arrows, or touch gestures.
- Track completed sets and notes for each exercise.
- Follow the four-week workout rotation and mark scheduled sessions complete.
- Use the rest timer and tempo pacer with voice, beeps, or muted audio.
- Switch between light and dark themes.
- Automatically load illustration sheets from `public/sheets/`; built-in SVG illustrations are used as fallback.
- Persist workout progress and preferences in browser storage.

## Requirements

- Node.js 22 or later
- npm

## Run Locally

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Build

Create a production build:

```sh
npm run build
```

The build runs the TypeScript compiler and then Vite. To serve the built app locally:

```sh
npm run preview
```

## Android

The Capacitor app ID is `com.homegym.acsm`, configured in `capacitor.config.json`. Keep it unchanged for future builds of this app.

Add the Android platform once if the project does not already contain an `android/` directory:

```sh
npx cap add android
```

Build the web app and sync it to Android:

```sh
npm run cap:sync
```

Open the native project in Android Studio with:

```sh
npx cap open android
```

## Project Layout

- `src/controllers/` - workout state, audio, rest timer, and tempo pacer
- `src/models/` - exercises, rotation schedule, types, and local persistence
- `src/views/` - app header, exercise cards, illustration, and modal views
- `src/styles/` - global application styles
- `public/sheets/` - optional bundled exercise illustration sheets
