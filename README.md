# Shunkpa TV Website

A responsive website for **Shunkpa TV**, a media production company based in Damongo, Savannah Region, Ghana — offering podcast production, event coverage, photography, videography and media training.

This is a static, dependency-free front-end build: plain HTML, CSS, and React (loaded via CDN, no build step or `npm install` required). Open `index.html` and it runs.

## Project structure

```
shunkpa-tv-website/
├── index.html              # Entry point — loads styles.css and app.js
├── css/
│   └── styles.css          # All styling (layout, components, responsive rules, animations)
├── js/
│   └── app.js               # All application logic (React components, pages, admin dashboard)
├── assets/
│   └── images/
│       ├── shunkpa-tv-logo.png
│       └── hero-image.jpg
└── README.md
```

## Running it

No build tools, no `npm install`. Two options:

**Option A — just open it**
Double-click `index.html`, or open it directly in a browser.

**Option B — serve it locally (recommended)**
Some browsers restrict certain features (like `fetch`) when a page is opened via `file://`. Serving it avoids that:

```bash
# From the project folder:
python3 -m http.server 8000
# then visit http://localhost:8000
```

or with Node:

```bash
npx serve .
```

## Deploying

Because this is a static site, it can be hosted anywhere that serves static files:
- **GitHub Pages** — push this folder to a repo, enable Pages on the `main` branch (or a `/docs` folder), done.
- **Netlify / Vercel** — drag-and-drop the folder, or connect the GitHub repo.
- Any standard static file host or web server.

## Pages

- **Home** — hero section, services, featured portfolio, "Why Choose Us", call to action
- **Portfolio** — filterable project grid with a detail modal
- **About** — mission, vision, values
- **Contact** — contact info + form
- **Booking** — booking request form
- **Admin Dashboard** — accessible via the small gear icon in the bottom-left corner of any public page

### Admin login (demo credentials)

```
Username: admin
Password: Shunkpa2026
```

From the dashboard you can add/edit/delete portfolio projects (with drag-and-drop image upload), toggle featured/published status, and manage booking requests (status updates, deletion) with live stats.

## Data persistence

Portfolio and booking data is saved to the browser's `localStorage`, so changes made in the admin dashboard persist across page reloads on the same browser/device.

**Important — this is a front-end demo, not a production backend.** There is no real database, no server-side authentication, and no cloud file storage:

- `localStorage` is per-browser and per-device — data entered on one computer won't show up on another, and clearing browser data will erase it.
- The admin password lives in the client-side JavaScript (`js/app.js`), which means it is not truly secure — anyone who inspects the source can find it.
- Uploaded images are stored as base64 data inside `localStorage`, which has a much smaller capacity (a few MB) than real file storage.

For a real production deployment, the recommended next step is rebuilding this on a proper stack (e.g. Next.js) with a real database, server-side authentication with hashed passwords, environment variables for all secrets, and cloud image storage (e.g. S3, Cloudinary, or Vercel Blob) — **Claude Code** is well suited for that build.

## Brand

| Color | Hex |
|---|---|
| Red | `#E10011` |
| Gold | `#FFBE00` |
| Green | `#008136` |

Fonts: **Anton** (display/headlines), **Manrope** (body), loaded from Google Fonts.

## License

All rights reserved © 2026 Shunkpa TV.
