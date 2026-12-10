# Home Gym ACSM Protocol

A React and TypeScript home-workout tracker with warm-up, Workout A, and Workout B exercise decks. ACSM stands for the American College of Sports Medicine. The app provides a home-based strength-training plan, a four-week rotation schedule, exercise illustrations, ordered set tracking, notes, a rest timer, and a tempo pacer.

## Features

- New users create a local profile and choose three weekly workout days with rest days between sessions. An interactive app tour starts after setup; replay it from the Rules tab.
- Navigate exercises with the deck tabs, step buttons, previous/next controls, keyboard arrows, or touch gestures.
- Complete exercise sets in order; only the latest completed set can be undone. Out-of-order saved set data is cleaned up when the app loads.
- Follow the four-week A/B/A - B/A/B rotation in order. Only the next session and most recently completed session can be changed, and workout logging must match the next scheduled deck.
- Set three non-adjacent workout days. Check-in is disabled on rest days, and activity logging is restricted to scheduled workout days.
- Record up to 200 characters of notes per exercise.
- Edit a profile with an avatar, optional weight and height, and BMI preview.
- Delete the local account from the Profile dialog. This clears the profile, workout history, progress, notes, and preferences stored by the app, then returns to setup.
- Use the rest timer and tempo pacer with voice, beeps, or muted audio.
- Switch between Obsidian Coral, Warm Sand Light, and Monotone Noir themes.
- Automatically load illustration sheets from `public/sheets/`; built-in SVG illustrations are used as fallback.
- Persist profiles, workout progress, and preferences in browser storage. The app has no remote account service; data remains on the device.

## Training Plan

Choose three non-adjacent training days each week. The four-week rotation alternates Workout A and Workout B in an A/B/A - B/A/B sequence. Start sessions with a five-drill warm-up focused on general movement, the spine and upper back, shoulders, and hips.

- **Workout A:** upper and mid chest, lats, quads and glutes, hamstrings, side delts, brachialis and biceps, forearms, gastrocnemius calves, and lower abs.
- **Workout B:** front and rear delts, lower chest and triceps, lats and biceps, mid-back, quads and glutes, hamstrings, soleus calves, and the full core including obliques.

Exercise cards include target muscles, equipment, set and rep guidance, form cues, breathing cues, precautions, and a form-video link. The plan supports bodyweight movements and common home equipment such as a pull-up bar, chair, towels, and light dumbbells.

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
- `src/views/` - app header, exercise cards, onboarding, feature tour, illustrations, and modal views
- `src/styles/` - global application styles
- `public/sheets/` - optional bundled exercise illustration sheets
