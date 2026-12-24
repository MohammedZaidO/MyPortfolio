# Lighthouse results

Lighthouse 12.3.0, headless Chrome, local static server (`npm run lighthouse`) that gzips text responses as GitHub Pages does. Mobile uses Lighthouse's default simulated throttling (Moto G Power, slow 4G); desktop uses the desktop preset. Measured 2026-12-24.

| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 320×700 | 99 | 100 | 100 | 100 | 1.2 s | 1.8 s | 40 ms | 0 |
| `/` | 375×812 | 99 | 100 | 100 | 100 | 1.2 s | 1.8 s | 0 ms | 0 |
| `/` | 390×844 | 99 | 100 | 100 | 100 | 1.2 s | 1.8 s | 0 ms | 0.007 |
| `/` | 430×932 | 99 | 100 | 100 | 100 | 1.2 s | 1.8 s | 0 ms | 0.011 |
| `/` | 1366×768 | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |
| `/` | 1440×900 | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |
| `/` | 1920×1080 | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0 |
