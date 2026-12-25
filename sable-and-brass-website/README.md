# Sable & Brass — Barber Atelier

A premium, single-page barber shop website built with React, TypeScript and Vite. It uses a
black, charcoal and metallic-gold identity, custom serif typography, responsive photography and a
WhatsApp-based appointment request flow.

## Run the site

```bash
npm install
npm run dev       # local dev server on http://localhost:3000
npm run build     # typecheck + production build in dist/
npm run preview   # preview the production build
npm run typecheck # TypeScript only
npm run images    # rebuild optimized WebP images from assets-src/photos
```

Requires Node.js 20.19 or newer (or 22.12 or newer).

## Change the business details (start here)

Everything the shop owner needs to edit is in **`src/config.ts`**:

| What to change | Where |
| --- | --- |
| Brand name, city, region | `business.name`, `business.fullName`, `business.descriptor`, `business.city`, `business.region` — the logo and logo mark follow `business.name` |
| WhatsApp number | `business.whatsappNumber` — digits only, country code first (for example `919876543210`) |
| Phone number | `business.phoneDisplay` and `business.phoneHref` |
| Shop address | `business.address.line1` and `business.address.line2` |
| Opening hours shown on the site | `business.hoursDisplay` and `business.hoursNote` |
| Hours used to create booking time slots | `business.schedule` (0 = Sunday … 6 = Saturday; use `null` for a closed day) |
| Map and directions | `business.map` — set `query`, `embedUrl` and `directionsUrl` to the exact shop address or Google Maps place |
| Owner details | `business.founder` |
| Services, prices and durations | `services` (all prices are whole INR) |
| Gallery photos, titles, categories and alt text | `galleryItems` |
| Reviews | `testimonials` |

### Demo mode and placeholders

The file starts with `isDemo: true`. In this mode the site clearly labels sample prices, demo
reviews, the stock gallery and placeholder contact details. **Set `isDemo: false` only after you
replace every placeholder.**

Placeholders that must be replaced before launch:

- WhatsApp number (`919000000000` is a placeholder and is not the shop's number).
- Phone number (`+91 90000 00000`).
- Street address, map location and directions.
- Opening hours, if they differ from the placeholder schedule.
- Services, INR prices and durations.
- Founder name, qualification and years of experience.
- Testimonials (names, quotes and ratings).
- Gallery photographs (the current set is licensed stock for preview, not the shop's own work).

The page title, meta description, keywords, JSON-LD and favicon in `index.html` are static files.
Update the brand and city there (and in `public/favicon.svg`) when you rename the shop or move to
another city. Replace the relative `og:image` URL with the live domain before sharing links.

## How booking works

This build has **no backend and does not store bookings**. It uses a transparent WhatsApp request
workflow:

1. The customer selects a service, a date and a request time, then enters their name, mobile number
   and optional notes.
2. The form validates each step and prevents incomplete submissions.
3. A confirmation screen shows a booking summary and a pre-filled WhatsApp message:

   ```text
   Hello! I would like to book an appointment.

   Name: …
   Service: …
   Preferred Date: …
   Preferred Time: …

   Please confirm availability.
   ```

4. The customer taps **Send on WhatsApp**, presses send in WhatsApp, and the shop confirms the slot
   in that chat.

The site states this clearly on the booking form and confirmation screen. Time slots are request
times generated from `business.schedule`, not live availability. If you later add a backend,
replace the WhatsApp-only confirmation with real availability checks and stored appointments.

Same-day requests need 60 minutes' notice. Requests can be made up to 60 days ahead. Both values and
the 45-minute slot interval live in `bookingRules` in `src/config.ts`.

## Images

- Optimized WebP files are in `public/images/` and are served with `srcset` and lazy loading.
- Original photographs are in `assets-src/photos/` and are not copied into the production build.
- To use the shop's own photos, replace the matching files in `assets-src/photos/` and run
  `npm run images`. Keep the same file names, or update the job list in
  `scripts/optimize-images.mjs` and the paths in `galleryItems`.
- See [CREDITS.md](CREDITS.md) for photo sources and licenses.

## Project structure

```text
index.html                  Metadata, Open Graph, local business JSON-LD, hero preload
src/config.ts               Editable business content and booking rules
src/lib/booking.ts          Date, time-slot, validation and WhatsApp helpers
src/App.tsx                 Page composition
src/components/             Header, Hero, About, Services, Booking, Gallery, Lightbox,
                            Testimonials, Contact, Footer, FloatingWhatsApp, icons, Reveal
src/styles/base.css         Design tokens, buttons, header, hero, footer, floating button
src/styles/sections.css     Section styles and responsive rules
scripts/optimize-images.mjs Resizes source photos to WebP and creates the social cover
assets-src/photos/          Original source photographs (not shipped)
public/images/              Optimized images shipped with the site
```

## Deploy to Cloudflare

The site is set up to run on Cloudflare Workers static assets (`wrangler.jsonc`). The Worker
name `sable-and-brass` gives the address `https://sable-and-brass.<your-subdomain>.workers.dev`.

1. Create a Cloudflare API token at **My Profile → API Tokens → Create Token → Custom token**
   with the permission **Account → Workers Scripts → Edit**. Copy the token.
2. Set the token and your account ID in the environment, or save them as project secrets when
   using Freebuff:

   ```bash
   export CLOUDFLARE_API_TOKEN="..."
   export CLOUDFLARE_ACCOUNT_ID="..."   # optional, needed if the token sees several accounts
   ```

3. Build and deploy:

   ```bash
   npm run deploy      # npm run build, then wrangler deploy
   ```

To attach the shop's own domain later, open **Workers & Pages → sable-and-brass → Settings →
Domains & Routes** in the Cloudflare dashboard and add a custom domain. Then set the `og:image`
URL in `index.html` to the live domain.

## Accessibility and performance notes

- Semantic landmarks, one `h1`, skip link, visible focus styles and labelled form controls.
- Mobile menu and lightbox trap focus, close on Escape and restore focus.
- Motion is reduced automatically under `prefers-reduced-motion`.
- Fonts are self-hosted (Latin subsets only). No UI framework or animation library is used.
- The Google Map is loaded in an iframe only when scrolled near it.

## Before launch checklist

- [ ] Replace all placeholder details in `src/config.ts` and set `isDemo` to `false`.
- [ ] Replace the gallery with real shop photos.
- [ ] Replace the demo reviews with real customer reviews (with their permission).
- [ ] Send a test booking to the real WhatsApp number and confirm the message arrives.
- [ ] Confirm the map points to the exact shop and "Get Directions" opens the right destination.
- [ ] Update the city and metadata in `index.html`, and set an absolute `og:image` URL.
- [ ] Run `npm run build` and spot-check the built site on a phone.
