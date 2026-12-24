# Rollback — MyPortfolio 7.0 hybrid

GitHub Pages serves `main` → `/docs`. Every release is a merge commit on `main`, so rolling back is a revert of that merge; Pages rebuilds from `main` on its own (about 1–2 minutes). No Pages settings change is needed.

The 7.0 hybrid is a **local release candidate** on `design/portfolio-7-hybrid`. Until it is pushed and merged, the live site is 6R and nothing needs rolling back.

## Checkpoints

| Tag | Commit | What it is |
|---|---|---|
| `v6.0.0` | `71c6839` | 6R release merge, currently live |
| `checkpoint/v6.0-2c07b13` | `2c07b13` | 6.0 Cinema Index, before Concept R |
| `checkpoint/v5.0-50af37a` | `50af37a` | `main` before 6R (5.0) |
| `v5.0.0` | — | 5.0 release tag |
| `checkpoint/v4.0-285cbbb` | `285cbbb` | 4.0 |
| `checkpoint/v7.0-rc` (local) | release-candidate commit | 7.0 hybrid as reviewed |

Branches kept: `design/portfolio-7-atelier` (three concepts), `design/portfolio-7-hybrid` (candidate), `feature/portfolio-6-cinema-index`, `feature/portfolio-4-art-direction`, `feature/engineering-portfolio-redesign`.

## After 7.0 is merged: roll back to 6R

```bash
git fetch origin
git checkout -b rollback/7 origin/main
git revert -m 1 <7.0 merge commit>   # keeps history; nothing is force-pushed
git push origin rollback/7            # open a PR into main and merge it
```

Then confirm `https://mohammedzaido.github.io/MyPortfolio/` serves the 6R home page (hard refresh; Pages caches for up to 10 minutes). Roll back further to 5.0 the same way, reverting the 6R merge `71c6839`.

## Roll forward again

Revert the revert commit the same way, or merge a fixed branch.

## Restore from the offline copy

The review package contains `MyPortfolio.bundle` (every branch and tag) and a plain source archive, so the project can be restored without GitHub:

```bash
git bundle verify MyPortfolio.bundle
git clone MyPortfolio.bundle MyPortfolio && cd MyPortfolio
git checkout design/portfolio-7-hybrid
npm ci && npx playwright test          # local preview: node tests/serve.mjs → http://localhost:4173/MyPortfolio/
git remote set-url origin https://github.com/MohammedZaidO/MyPortfolio.git   # when GitHub is available again
```

Compare `sha256sum` of the bundle and archive with `SHA256SUMS.txt` before restoring.

## Never

- Force-push `main` or delete checkpoint tags.
- Change the Pages source, repository visibility or the profile README as part of a rollback.
- Commit anything under `docs/media/` (git-ignored, blocked by `tests/static-check.mjs`).
