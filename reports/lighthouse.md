# Lighthouse results

Lighthouse 12.3.0, headless Chrome, local static server (`npm run lighthouse`) that gzips text responses as GitHub Pages does. Mobile uses Lighthouse's default simulated throttling (Moto G Power, slow 4G); desktop uses the desktop preset. Measured 2026-12-15.

| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | mobile | 98 | 100 | 100 | 100 | 1.7 s | 2.3 s | 0 ms | 0 |
| `/projects/talentgraph/` | mobile | 99 | 100 | 100 | 100 | 1.7 s | 1.8 s | 0 ms | 0 |
| `/projects/apex-engine/` | mobile | 99 | 100 | 100 | 100 | 1.5 s | 1.8 s | 0 ms | 0.036 |
| `/projects/terranexus-ai/` | mobile | 99 | 100 | 100 | 100 | 1.5 s | 2.0 s | 0 ms | 0.005 |
| `/projects/liwalink-nexus/` | mobile | 99 | 100 | 100 | 100 | 1.5 s | 2.0 s | 0 ms | 0.019 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.5 s | 0 ms | 0 |
| `/projects/talentgraph/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.4 s | 0 ms | 0.005 |
| `/projects/apex-engine/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.4 s | 0 ms | 0.005 |
| `/projects/terranexus-ai/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.4 s | 0 ms | 0.009 |
| `/projects/liwalink-nexus/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.5 s | 0 ms | 0.005 |
