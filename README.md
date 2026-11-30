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
