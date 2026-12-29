# Konakanchi Ganesh — AI & Python Developer Portfolio

A clean, zero-dependency, responsive portfolio website built specifically from Konakanchi Ganesh's resume.

## Included Files
- `index.html` — Semantic single-page portfolio with ATS-friendly printable resume modal
- `styles.css` — End-to-end animation system, dual Dark/Light mode styling, and print stylesheet
- `script.js` — Interactive hero neural constellation canvas, scroll reveals & counters, **Doc Q&A (RAG) & Refusal Simulator**, **Smart Energy Linear Regression & Two-Rate Tariff Explorer**, skill filters, clipboard helpers, and printable resume modal
- `favicon.svg` — Custom geometric SVG emblem

## Customizing Profile Links
All profile links live in `PORTFOLIO_CONFIG` at the top of `script.js`:
```js
const PORTFOLIO_CONFIG = {
  fullName: "Konakanchi Ganesh",
  email: "konakanchiganesh666@gmail.com",
  phone: "+91 9666383480",
  githubUrl: "https://github.com/Ganesh-k66",
  linkedinUrl: "https://www.linkedin.com/in/konakanchi-ganesh-k2003",
};
```

## Running Locally
1. Double-click `index.html` to open directly in any browser, **or**
2. Open the folder in VS Code and start **Live Server**, **or**
3. Serve locally with Python:
   ```bash
   python -m http.server 8080
   ```

## Deploying Free on GitHub Pages
1. Create a public GitHub repository named `Ganesh-k66.github.io` (or any repo name).
2. Push `index.html`, `styles.css`, `script.js`, and `favicon.svg` to `main`.
3. Enable **Settings → Pages → Deploy from branch (`main` / root)**.
