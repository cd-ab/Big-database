# Worldtime — Digital World Clock

A small responsive world clock built with React, TypeScript, Vite, and browser `Intl` time-zone support. It needs no API keys, backend, or location permission.

## Run locally

```bash
cd digital-clock
npm install
npm run dev
```

Open the local address printed by Vite. Create a production build with `npm run build`.

## Features

- Live clock cards for cities across several time zones, updated every second.
- 12/24-hour display toggle and device-local time display.
- Add cities from a searchable list, remove clocks, and sort clocks by local hour.
- Date, UTC offset, and a simple day/night indicator for each city.
- Responsive layout and accessible control labels.

Time is calculated in the browser with `Intl.DateTimeFormat`; daylight-saving offsets follow the browser's time-zone database. The site does not request geolocation or send any data to a server. Fonts are loaded from Google Fonts when online, with local system fallbacks.
