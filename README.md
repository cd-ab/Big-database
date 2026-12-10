# OnlyPopular

A responsive, lightweight local marketplace demo built with React, TypeScript, Vite, and plain CSS. No Tailwind, API keys, paid services, or backend are needed.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run the available checks with:

```bash
npm run build
npm run lint
npm test
```

## Features

- Discover popular, top-purchased, and recently added demo products, plus local stores and category shortcuts.
- Search across product names, descriptions, categories, shops, and locations; filter by category, demo location, and price; sort by popularity, newest, or price.
- Product and store detail dialogs with keyboard Escape support, image fallbacks, favorites, and WhatsApp inquiry links that require a deliberate click.
- Seller listing form with inline validation and an in-memory preview confirmation.
- Responsive navigation and accessible labels and focus indicators.

## What is mocked (and what is not)

All products, stores, locations, ratings, popularity, purchase counts, and contact numbers are sample data. Listings added with the seller form only live in page memory and disappear when the page refreshes. The form asks users to use sample contact details rather than real personal information. WhatsApp actions open an external composer using a mock number and URL-encoded inquiry; no message is sent automatically. This demo does not request browser location, collect or store personal information, process payments, or connect to a server, database, or analytics service. A production marketplace would need secure backend storage, seller verification, privacy protections, moderation, and payment integration.
