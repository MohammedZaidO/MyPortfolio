# Rollback — MyPortfolio 6R

GitHub Pages serves `main` → `/docs`. Every release is a merge commit on `main`, so rolling back is a revert of that merge; Pages rebuilds from `main` on its own (about 1–2 minutes). No Pages settings change is needed.

## Checkpoints

| Tag | Commit | What it is |
|---|---|---|
| `checkpoint/v5.0-50af37a` | `50af37a` | `main` before 6R (5.0, previously live) |
| `v5.0.0` | — | 5.0 release tag |
| `checkpoint/v6.0-2c07b13` | `2c07b13` | 6.0 Cinema Index, before Concept R |
| `checkpoint/v4.0-285cbbb` | `285cbbb` | 4.0 |

## Roll back to 5.0

```bash
git fetch origin
git checkout -b rollback/6r origin/main
git revert -m 1 <6R merge commit>   # keeps history; nothing is force-pushed
git push origin rollback/6r          # open a PR into main and merge it
```

Then confirm `https://mohammedzaido.github.io/MyPortfolio/` serves the 5.0 home page (hard refresh; Pages caches for up to 10 minutes).

## Roll forward again

Revert the revert commit the same way, or merge a fixed branch.

## Never

- Force-push `main` or delete checkpoint tags.
- Change the Pages source, repository visibility or the profile README as part of a rollback.
- Commit anything under `docs/media/` (git-ignored, blocked by `tests/static-check.mjs`).
