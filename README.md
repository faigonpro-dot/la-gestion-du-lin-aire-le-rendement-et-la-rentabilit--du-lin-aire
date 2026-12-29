# La gestion du linéaire : Rendement et rentabilité

Application pédagogique interactive destinée aux élèves de Bac Pro MCV pour maîtriser le calcul, la comparaison et l'analyse du **rendement** (`€ / mld`) et de la **rentabilité** (`€ / mld`) d'un rayon.

## Publier sur GitHub Pages (sans erreur de permission `workflows`)

L'application est déjà configurée avec `base: './'` dans `vite.config.ts` pour fonctionner sur n'importe quelle URL GitHub Pages.

Une fois le projet poussé sur GitHub :

1. Ouvrez **Settings → Pages** dans votre dépôt GitHub et sélectionnez **Source : GitHub Actions**.
2. Allez dans l'onglet **Actions → New workflow → set up a workflow yourself**.
3. Créez le fichier `.github/workflows/deploy-pages.yml` avec le contenu ci-dessous, puis cliquez sur **Commit changes** :

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm install --legacy-peer-deps
      - run: npm run build
      - run: touch dist/.nojekyll
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Votre lien public `https://<votre-identifiant>.github.io/<nom-du-depot>/` s'affichera dans **Settings → Pages** dès la fin du workflow.

## Commandes locales

```bash
npm install
npm run dev
npm run build
```
