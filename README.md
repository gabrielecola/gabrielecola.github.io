# gabrielecola.github.io

Source of my personal site: **[gabrielecola.github.io](https://gabrielecola.github.io)**

A single static page with no build step and no dependencies, served by GitHub Pages straight from `main`.

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-0E2830?style=flat-square&logo=githubpages&logoColor=white)

---

## What's on the page

- **Hero:** a profile card that tilts in 3D with the pointer. Its top panel holds a rotating 3D transaction network, drawn on a canvas with a hand-written perspective projection. An amber ring of accounts passing money in a loop is the pattern an anti-money-laundering model would flag.
- **About, Work, Education, Research:** background, experience and the published paper.
- **Projects:** cards with generated SVG covers, tool tags and filters by area.
- **Skills:** progress bars that fill when they scroll into view.

Motion respects `prefers-reduced-motion`, and the layout works down to phone width.

---

## Structure

```
.
├── index.html        # Page content
├── css/site.css      # Styles and design tokens
├── js/site.js        # Projects, skills, 3D card and network, tilt effects
├── assets/
│   ├── img/          # Portrait, favicons
│   └── pdf/          # CV
└── pdf/              # Bachelor's thesis
```

---

## Editing content

Projects and skills are plain config arrays at the top of `js/site.js`, so updating them never touches the layout code.

```js
const PROJECTS = [
  { title: "NYC taxi fare prediction", url: "https://github.com/...", tags: "ml", cover: "taxi",
    tools: ["Python", "BigQuery", "XGBoost"], desc: "..." },
  // ...
];

const SKILLS = [
  { name: "Python", level: 90, tools: "pandas, NumPy, scikit-learn" },
  // ...
];
```

- `tags` decides which filter buttons show a project (`ml`, `dl`, `stats`, `graphs`).
- `cover` picks the generated illustration: `taxi`, `imbalance`, `ner`, `cells`, `bayes`, `network` or `bikes`.

Everything else (experience, education, research) is plain HTML in `index.html`.

---

## Run locally

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Pushing to `main` publishes the site.
