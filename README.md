# DRUK HOMESTAY — Website

A premium, fully responsive luxury homestay website for **Druk Homestay**, Kaza, Spiti Valley.
Editorial, cinematic, calm — inspired by Aman.com. Built with hand-written HTML5 / CSS3 / JavaScript
plus GSAP (animation), Swiper (carousels) and Lenis (smooth scroll), all loaded from CDN.

## Pages
`index.html` · `stay.html` · `dining.html` · `experiences.html` · `travel.html`
`gallery.html` · `reviews.html` · `about.html` · `contact.html`

Open `index.html` in any browser to view. No build step is required.

## Folder structure
```
css/styles.css            – full design system (tokens, layout, components, responsive)
js/main.js                – nav, overlay menu, FAB, owner modal, smooth scroll, GSAP, Swiper, gallery lightbox
js/booking.js             – booking + contact form handling → Google Sheets
admin/google-sheet-config.js  – the ONE file you edit to connect Google Sheets + contact details
assets/images/            – D1.png … D60.png  (placeholders — replace with real photos)
assets/videos/            – drop hero.mp4 / experiences.mp4 etc. here (optional)
```

## 1. Replacing the images
All images are named `D1.png` through `D60.png`. **Replace each file with your own photo,
keeping the exact same filename** and the whole site updates automatically. A map of what each
number is used for lives in `gen_images.py` (the `LABELS` dictionary), e.g. D1 = hero, D11 = Sonam Ji
avatar, D13–D15 = Double room, D16–D18 = Triple room, D37–D52 = gallery, etc.

## 2. Adding videos
The hero and experience sections look for a local file first, then fall back to a remote
mountain clip, then to the poster image. To use your own footage, drop these into `assets/videos/`:
`hero.mp4`, `experiences.mp4` (and any others referenced in the HTML). Keep them muted and looping.
If you add nothing, the remote sample clips / poster images are shown.

## 3. Connecting bookings to Google Sheets
Everything you need to edit is in **`admin/google-sheet-config.js`** — no other file needs touching.

1. Create a Google Sheet. Note its **Sheet ID** (the long string in the URL).
2. In the Sheet: **Extensions → Apps Script**. Paste the `doPost` template included as a comment
   at the bottom of `admin/google-sheet-config.js`.
3. **Deploy → New deployment → Web app**, set *Execute as: Me* and *Who has access: Anyone*.
   Copy the resulting **Web App URL**.
4. Back in `admin/google-sheet-config.js`, paste your `WEB_APP_URL` and `SHEET_ID`, and update the
   `CONTACT` block (phone, WhatsApp, email, address, map coordinates).

Bookings will append a row with: Booking ID, Name, Phone, Email, Check In, Check Out, Guests, Rooms,
Room Type, Message, Timestamp. Until you add a real URL, the form simulates success so you can demo it.

## 4. Contact details
Phone / WhatsApp / email / address currently use placeholders
(`+91 98765 43210`, `stay@drukhomestay.com`). Update them in `admin/google-sheet-config.js`
(used by the floating action button, owner modal and contact page) — and in the footer text inside
`partials.py` / the generated HTML if you want them changed there too.

— Generated for Sonam Ji · © Druk Homestay, Kaza, Spiti Valley
