# Lighthouse results

Lighthouse 12.3.0, headless Chrome, local static server (`npm run lighthouse`) that gzips text responses as GitHub Pages does. Mobile uses Lighthouse's default simulated throttling (Moto G Power, slow 4G); desktop uses the desktop preset. Measured 2026-12-24.

| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | mobile | 100 | 100 | 100 | 100 | 1.2 s | 1.7 s | 20 ms | 0 |
| `/brief/` | mobile | 100 | 100 | 100 | 100 | 1.4 s | 1.7 s | 0 ms | 0 |
| `/projects/talentgraph/` | mobile | 99 | 100 | 100 | 100 | 1.5 s | 2.1 s | 30 ms | 0.006 |
| `/projects/veridian/` | mobile | 99 | 100 | 100 | 100 | 1.4 s | 2.0 s | 30 ms | 0.006 |
| `/projects/flowrescue-ai/` | mobile | 99 | 100 | 100 | 100 | 1.4 s | 1.8 s | 80 ms | 0.006 |
| `/projects/apex-engine/` | mobile | 99 | 100 | 100 | 100 | 1.4 s | 1.8 s | 20 ms | 0.005 |
| `/projects/terranexus-ai/` | mobile | 99 | 100 | 100 | 100 | 1.5 s | 2.0 s | 80 ms | 0.006 |
| `/projects/liwalink-nexus/` | mobile | 99 | 100 | 100 | 100 | 1.4 s | 2.0 s | 0 ms | 0.006 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |
| `/brief/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0.008 |
| `/projects/talentgraph/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 |
| `/projects/veridian/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.001 |
| `/projects/flowrescue-ai/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0.001 |
| `/projects/apex-engine/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0.002 |
| `/projects/terranexus-ai/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.001 |
| `/projects/liwalink-nexus/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0.011 |
