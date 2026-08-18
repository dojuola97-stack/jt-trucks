# JT Trucks — Website

Static, no-backend website for JT Trucks (truck sales & rental). Plain HTML/CSS/JS —
no frameworks, no build step, no database.

## Project structure

```
/index.html          Home page
/trucks.html          Full truck listing (filterable)
/about.html            About page
/contact.html          Contact page
/css/style.css        All styling (design tokens live at the top)
/js/main.js            Loads data/trucks.json and renders truck cards + modal
/data/trucks.json       Every truck's data — edit by hand or via /admin
/images/                 Logo, favicon, and placeholder truck art
/admin/index.html        Decap CMS admin panel (browser-based editor)
/admin/config.yml         Decap CMS configuration
/sitemap.xml, /robots.txt  Basic SEO files
```

## About the truck photos

Every truck currently uses `images/truck-placeholder.svg` — a simple illustrated
"photo coming soon" graphic, not a broken image. This is intentional until you have
real photos. Once you do, replace the `image` field for that truck in
`data/trucks.json` (or via `/admin`) with a real photo URL or a path to a photo you've
added under `/images`.

## Adding or removing trucks

The number of trucks shown is entirely controlled by `data/trucks.json` — there is no
separate count to update anywhere. To add a truck, copy one whole entry in that file
and paste it as a new item with a new unique `id`. To remove one, delete its entry.
The Home page, Trucks page, and filters all update automatically. There's a full
field-by-field guide in the `_readme` note at the top of that file.

## Everything you need to swap out before going live

Search each file for the word **PLACEHOLDER** — every one marks something to replace:

- **Phone number** — `contact.html` (`tel:+18000000000` and the displayed number).
- **WhatsApp number** — `js/main.js` (`WHATSAPP_NUMBER`), and every `wa.me/18000000000`
  link across the HTML files and the floating contact bar.
- **Telegram handle** — `t.me/jttrucks_placeholder` in every HTML file.
- **Email address** — `info@jttrucks-placeholder.com` in every HTML file.
- **Domain name** — `sitemap.xml`, `robots.txt`, and the `og:url` tag in `index.html`.
- **Stats** — the "12+ years / 40+ trucks" block on the home page.
- **About page copy** — real founding story and mission statement.
- **Address / map** — footer text and the Google Maps embed on the Contact page
  (currently a Dallas, TX placeholder).
- **Nationwide delivery / financing details** — the two cards on the home page make
  claims about delivery time and financing; confirm these are accurate before publishing.
- **Testimonials** — currently placeholder quotes; swap for real customer feedback.
- **Truck photos & prices** — edit directly in `data/trucks.json`, or once deployed,
  through the `/admin` panel. Prices are in USD.
- **Logo** — `images/logo.svg` is an original badge mark in the site's own colors,
  inspired by your reference logo; swap it for your final logo file whenever you have one.
- **Favicon** — `images/favicon.svg` is a simple placeholder mark.

## Editing trucks without touching code

Once deployed to Netlify (see below), visit `yoursite.netlify.app/admin/` to add, edit
or delete trucks and upload photos through a simple form — no code required. Until then,
you can also edit `data/trucks.json` directly; there's a plain-English guide to every
field at the top of that file.

## Deploying

**GitHub Pages** (free, works today, but the `/admin` CMS panel won't function there —
it needs Netlify's Identity + Git Gateway service):
1. Push this repo to GitHub.
2. Repo → Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.
3. Your site goes live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

**Netlify** (needed for the `/admin` panel to work):
1. Push this folder to a GitHub repository.
2. In Netlify: **New site from Git** → pick the repo → deploy (no build command needed,
   publish directory is the project root).
3. In your new Netlify site: **Site settings → Identity → Enable Identity**.
4. **Identity → Registration** → set to "Invite only".
5. **Identity → Services → Git Gateway** → enable it.
6. **Identity → Invite users** → invite yourself.
7. Visit `yoursite.netlify.app/admin/`, accept the invite email, log in, and start
   editing trucks.

## Notes

- The site is fully responsive — test at mobile widths first, since many visitors
  will be on phones.
- Currency, phone format, and address placeholders are set up for a US business.
  If that changes, update `js/main.js` (`formatPrice`) and the address/map on the
  Contact and About pages accordingly.
