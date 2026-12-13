# VXNT Photography

A single-page portfolio website for **VXNT Photography**, a freelance events and portrait photographer based in Pangasinan, Philippines. Built with plain HTML, CSS and JavaScript, with no frameworks and no build step.

<!-- Add your live link here once deployed: **Live site:** https://your-project.vercel.app -->

## Features

- **Darkroom look** with film grain, monospace labels and a light/dark mode toggle
- **Camera readout** in the hero that changes as you move the mouse (or tilt a phone)
- **Contact sheet gallery** with category filters (Events, Portraits, Moments)
  - Frames "develop" from black and white to color on hover (always color on touch devices)
  - Scroll fade-in animation
- **Lightbox** with arrow-key navigation, swipe on mobile and Esc to close
- **Before / after slider** comparing a raw (NEF) photo with the final edit
- **Booking calendar** where visitors pick a date, see which dates are already booked, and send a booking request. Requests stay *pending* until you approve them on a private admin page. The public only ever sees "Booked" or "Available", never names
- Fallback message builder (copy it or send it as a text) in case the booking system is down
- Links to Facebook and Instagram
- Responsive layout for phones, tablets and desktops

## Project structure

```
vxnt-site/
├── index.html     # page structure and content
├── style.css      # all styling, including light/dark themes
├── script.js      # gallery, lightbox, slider, calendar, booking form
├── admin.html     # private page to approve or decline bookings
├── api/           # Vercel serverless functions for bookings
│   ├── _lib.js        # shared helpers (database, auth, validation)
│   ├── availability.js# GET booked dates (no names)
│   ├── book.js        # POST a new pending request
│   └── admin.js       # list / approve / decline / delete / block dates
├── .env.example   # environment variables the API needs
└── photos/        # gallery and before/after images
```

## Run locally

Open `index.html` in a browser to see the page. The calendar will show everything as available and the booking button will fail, because the API only runs on Vercel.

To run the booking system locally, install the Vercel CLI, copy `.env.example` to `.env`, fill it in, then:

```bash
npx vercel dev
```

## Adding or changing photos

1. Put the image in the `photos/` folder. Use short file names with no spaces and keep each file under about 500 KB (around 1600 px on the long side is plenty).
2. Open `script.js` and edit the `P` list at the top. Each line is one gallery frame:

```js
{c:"Portraits", t:"Portrait", m:"", src:"photos/portrait-outdoor.jpg"},
```

| Field | Meaning |
|-------|---------|
| `c` | Category: `Events`, `Portraits` or `Moments` (must match the filter buttons) |
| `t` | Title shown in the lightbox |
| `m` | Optional camera info, for example `"f/1.8 · 1/250 · ISO 100"`. Use `""` to hide it |
| `src` | Path to the image file |
| `w:1` | Optional. Makes the frame twice as wide, good for landscape photos |

Keep a comma after every line except the last one.

**Before / after slider:** replace `photos/before.jpg` (raw) and `photos/after.jpg` (edited) with your own pair, keeping the same file names. If you rename them, update the two `url(photos/...)` lines in `style.css`.

## Customizing

- **Colors:** the theme variables are at the top of `style.css` (`--hot` is the red accent)
- **Contact details and booking phone number:** edit `index.html` and the `sms:` number in `script.js`
- **Text and headings:** edit `index.html`

## Booking system setup

The booking system needs a small free database. It uses [Upstash Redis](https://upstash.com/) through the Vercel Marketplace.

1. In your Vercel project, open **Storage** (or **Marketplace**), add **Upstash for Redis** (free plan) and connect it to the project. Vercel adds the database environment variables automatically.
2. In **Settings → Environment Variables**, add:
   - `ADMIN_PASSWORD`: a long password only you know. It protects the admin page.
   - `NOTIFY_WEBHOOK_URL` (optional): a webhook that is called when a new request arrives, for example an n8n, Discord or Telegram webhook, so you get pinged.
3. **Redeploy** the project so the variables take effect.
4. Open `https://YOUR-SITE/admin.html`, log in, and approve or decline requests there.

How it works:
- A visitor picks a date and sends a request. It is saved as **pending** and does not block the date.
- When you press **Approve**, the date becomes **Booked** on the public calendar. Declining or deleting frees it.
- **Block a date** in the admin page marks days you are unavailable, for example bookings you took by message.
- Visitors are limited to 5 requests per hour and a hidden field catches simple bots. Wrong admin passwords are rate limited.
- Do not link to `admin.html` from the public page.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set the framework preset to **Other**. Leave the build command empty and keep the output directory as the root (`./`).
4. Click **Deploy**.

Every push to the main branch redeploys the site automatically.

## Photo credits and permissions

All photos are by VXNT Photography. Please do not reuse them without permission. Photos of other people are published with their consent.

## Contact

- Facebook: [VXNT Photography](https://www.facebook.com/vxntphotography)
- Instagram: [@vixie.nt](https://www.instagram.com/vixie.nt/)
