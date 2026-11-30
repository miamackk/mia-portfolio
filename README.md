# Mia McCarthy — Portfolio

All about me and the things I've made! Three pages (Art Projects, Coding Projects, About Me), built with D3 and bundled with Parcel.

## Run it

```bash
npm install
npm start        # dev server at http://localhost:1234
npm run build    # static site in dist/
```

## Structure

```
mia-portfolio/
├── index.html              # header, tab buttons, page container, modal
├── package.json
├── .parcelrc               # copies src/images into the build
└── src/
    ├── css/
    │   └── style.css
    ├── data/
    │   ├── art_projects.json     # one entry per art piece
    │   ├── coding_projects.json  # one entry per coding project
    │   └── about.json            # bio, skills, contact links
    ├── images/                   # put artwork photos here
    └── js/
        ├── main.js         # tab switching (#art, #coding, #about)
        ├── artPage.js      # size-accurate gallery + skyline packing
        ├── codingPage.js
        ├── aboutPage.js
        └── modal.js        # detail popup
```

## Adding content

**Art piece** — drop the photo in `src/images/`, then add to `art_projects.json`:

```json
{
  "id": "unique-id",
  "title": "Title",
  "medium": "Acrylic on canvas",
  "year": 2026,
  "width_in": 16,
  "height_in": 20,
  "image": "images/your-photo.jpg",
  "description": "..."
}
```

`width_in` / `height_in` are the real canvas dimensions; tiles are drawn to scale against each other. Leave `image` empty to show a placeholder.

**Coding project** — add to `coding_projects.json`. Links with an empty `url` are hidden.

**New tab** — add a button with a `data-page` key in `index.html`, write a `renderXPage(container)` function, and register it in `PAGES` in `main.js`.
