# Engineering portfolio redesign — isolated preview

This is a **review branch** for a modern static portfolio. The existing root `index.html`, `style.css` and image assets in `main` are untouched.

## Run

Open `docs/index.html` in a browser, or serve the `docs` directory using a simple local HTTP server:

```bash
python -m http.server 8080 --directory docs
```

Then open http://127.0.0.1:8080.

## Architecture and scope

- Responsive, dark-themed, original HTML/CSS portfolio with no frameworks, SDKs, tracking, APIs or build step.
- Functional, accessible category filters, keyboard focus states, navigation anchors and reduced-motion support.
- Four verified public repositories, including actual live demos where available.
- No invented performance, revenue, awards, user counts or paid-client claims.
- Honest separation between deployed demo functionality and unvalidated real-world outcomes.
- Links lead to existing project repositories and public demos.

## Review checklist

- [ ] Real desktop/mobile browser rendering at 320, 375, 390, 768, 1024, 1440 px.
- [ ] English copy, grammar and current evidence reviewed.
- [ ] Internal anchor links and external repository/demo links confirmed.
- [ ] Project filters and keyboard accessibility manually verified.
- [ ] Lighthouse accessibility/performance measured, with actual reports.
- [ ] No accidental external API calls, secrets, or tracking.
- [ ] Existing original site remains available for rollback.
- [ ] Owner explicitly approves any merge and GitHub Pages activation.

This work is **not yet publicly deployed** and no browser performance score has been claimed.
