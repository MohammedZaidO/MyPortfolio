# Lighthouse results

Lighthouse 12.3.0, headless Chrome, local static server (`npm run lighthouse`). Mobile uses Lighthouse's default simulated throttling (Moto G Power, slow 4G); desktop uses the desktop preset. Measured 2026-12-15.

| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | mobile | 95 | 100 | 100 | 100 | 1.7 s | 2.8 s | 40 ms | 0 |
| `/projects/talentgraph/` | mobile | 96 | 100 | 100 | 100 | 1.7 s | 2.6 s | 0 ms | 0 |
| `/projects/apex-engine/` | mobile | 97 | 100 | 100 | 100 | 1.5 s | 2.6 s | 20 ms | 0 |
| `/projects/terranexus-ai/` | mobile | 95 | 100 | 100 | 100 | 1.5 s | 2.9 s | 0 ms | 0 |
| `/projects/liwalink-nexus/` | mobile | 96 | 100 | 100 | 100 | 1.5 s | 2.6 s | 90 ms | 0 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0 |
| `/projects/talentgraph/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 |
| `/projects/apex-engine/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 |
| `/projects/terranexus-ai/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 |
| `/projects/liwalink-nexus/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0.001 |
