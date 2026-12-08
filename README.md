# Wayfinder Access (React) – CECS 448 Assignment 4

**Project:** Accessible Autonomous Public Transportation System · **Group 7** (Jaden Carroll, Tara Nguyen, Dorian Zelaya)

Front-end only rider app built from our Figma screens. There is **no backend, database, live API or real calling**. All data is fictional and held in React state, so a page refresh resets the demo.

## Tools and dependencies
Vite 6, React 18, Tailwind CSS 4 (`@tailwindcss/vite`), and `@fontsource/atkinson-hyperlegible` (the font is bundled, so there are no external requests). Needs Node 18 or newer.

## Run and build
```
npm install
npm run dev        # local dev server
npm run build      # outputs the static site to dist/
npm run preview    # test the production build locally
```
**Deploy (free):** Netlify (drag `dist/` onto https://app.netlify.com/drop, or build command `npm run build`, publish `dist`), Vercel (import the repo, defaults work), or GitHub Pages (publish `dist/`). `vite.config.js` uses `base: './'`, so no path changes are needed. No secrets or API keys are used.
**Public URL:** *(add after deploying)*

## Where things live
| Path | What it holds |
|---|---|
| `src/data/mockData.js` | **All mock data**: places, accommodations, routes, the disruption, alternative stops, assistant messages, history |
| `src/data/simulate.js` | **Simulated system responses**: route loading delay, a one-time failure for the retry demo, the fake clock |
| `src/screens.jsx` | The 10 screens |
| `src/components/ui.jsx` | Shared pieces: buttons, headers, status boxes, rows, dialog, icons |
| `src/App.jsx` | App shell, state, navigation, toast |

## Use cases
| Use case | Start | Main sequence | Outcome |
|---|---|---|---|
| **1 Trip planning (routine)** | Home | Favorite or search > Plan > Accommodations (select or Skip) > Routes (loading; first load fails, then Try again) > pick route | Ride with vehicle, ETA, pickup, accommodations |
| **2 Route-change recovery (high-stress)** | Ride | Simulate route disruption (or tap Arrive at destination to finish the routine trip) > Route changed > Reroute > pick stop (or Request assistance > Confirm new plan, or Keep current route, or Cancel ride with confirmation) > Route updated > Arrive | Updated Ride, then Arrived, trip saved to Recents |
| **3 Privacy (optional)** | Account | Edit accommodations > Save, or Delete accommodation data (confirm) | Confirmation message, empty state |

**Simulated states:** loading spinner, error with retry, empty search and empty profile states, alert and success boxes, toasts, assistant "typing".
**Out of scope / labeled:** voice search (not built), real calling and messaging (buttons show a "simulated" message), payment (read-only), live vehicle data. Buttons marked "(demo)" exist only to trigger scripted events.

## Accessibility
18px base text, 52px touch targets, visible focus outline, labeled inputs, real checkboxes, focus moves to each screen title, `role="alert"`/`status` live regions, dialog closes with Esc, alerts use a bold title plus a thick bar (not color alone), reduced-motion respected.

## Changes from Assignment 3 feedback
Search opens a real Plan screen; the alert explains the disruption and has no close icon; Reroute has Back; the updated route and walking directions persist on Ride; accommodations show on Ride and affect which routes are usable; vehicle ID and pickup shown; every visible control works.

## Test checklist (run on the deployed URL)
1. Home > Cafe > Continue > Skip > routes fail once > Try again > Line 12 > Ride.
2. Repeat with Ramp ticked: Line 7 + Line 3 is unavailable.
3. Search "zzz": empty state. Search "lib": City Library.
4. Ride > Simulate disruption > Reroute > Penny Lane Stop > Arrive > Done (Recents updated).
5. Disruption > Request assistance > wait for messages > Confirm new plan.
6. Disruption > Cancel ride > dialog (Esc and both buttons).
7. Account > Edit > Save; Delete data > confirm > empty state.
8. Keyboard only through tests 1 and 4.

Testing was informal group testing, not a formal usability study.
