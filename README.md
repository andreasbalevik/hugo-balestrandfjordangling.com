# Balestrand Fjord Angling

## Introduction

Hugo website for Balestrand Fjord Angling, built on the `balevikit-tailwindcss-hugo-theme` submodule. It is maintained by the site owner and edited through the content in this repository.

## Getting started

You need Git, Node.js with npm, and Hugo 0.160.1 (see `HUGO_VERSION` in `netlify.toml`).

```sh
./get-started.sh
npm run dev
npm run build
```

`npm run dev` serves the site at http://localhost:1313/ with drafts included.

## Configuration

Site settings live in `config.toml`, dependencies and scripts in `package.json`, and Netlify build settings in `netlify.toml`. Page and activity content is in `content/` and `data/`; templates, styles and images are in `layouts/`, `assets/` and `static/`; the theme submodule is in `themes/balevikit-tailwindcss-hugo-theme/`.
