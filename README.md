# Dinesh E. — AI/ML & Software Engineering

[Live portfolio](https://dineshe-portfolio.netlify.app/) · [Résumé](site/Dinesh-E-Resume.pdf)

The current website lives in **site/**. The original frontend and backend remain in this repository for reference.

## Run locally

Open `site/index.html` or serve the folder on localhost for clipboard support.

```sh
python3 -m http.server 8080 --directory site
```

No package install, API key, backend or build is required. The voice and collections examples use synthetic data and run in the browser.

## Edit and deploy

- Edit content in `site/index.html`, layout in `site/style.css` and interactions in `site/main.js`.
- Replace the public PDF or photo with the same filename to update the corresponding asset.
- For a manual Netlify release, upload the contents of `site/` with index.html at the archive root. The configuration also specifies the publish directory for a future Git connection.
- Check navigation, mobile layout, dialog keyboard controls, reduced motion and the PDF before publishing.
