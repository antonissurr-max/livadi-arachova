# Livadi Arachova

Marketing and booking site for a stone house rental in Livadi, Arachova. Showcases the property, location, and availability synced from an Airbnb calendar (.ics).

## Live

<!-- Add the production URL when available, e.g. https://… -->

## Screenshot

<!-- Add a screenshot of the homepage here, e.g. ![Livadi homepage](docs/screenshot.png) -->

## Tech stack

- Vite · React · TypeScript
- Airbnb iCal availability sync
- Vercel-ready (`vercel.json`)

## Run locally

```bash
npm install
npm run dev
```

Optional: set `AIRBNB_ICAL_URL` in a local `.env` (see `.env.example`), or paste the calendar URL in `booking.config.ts`.

```bash
npm run build
npm run preview
```
