# wordbill

This repository contains the source code for the Wordbill project. The project consists of multiple packages which are organized as a monorepo without a workspace tool. Each package has its own package.json and its own dependencies, which have to be installed separately. The packages are described below.

## Table of Contents

- [Packages](#packages)
- [Requirements](#requirements)
- [Installation](#installation)
- [Development](#development)
- [Testing](#testing)
- [Architecture](#architecture)
- [Contributing](#contributing)

## Packages

- `site/` — the marketing site, built with Astro 5. It contains the pages, the layouts and the data files for the plans. The estimate page is implemented as an island.
- `app/` — the signed-in application, built with Vite 7. Routes are HTML files under `src/routes/`, one per route. Tokens are in `src/tokens.css`. The e-mails are in `src/emails/`.
- `scripts/` — helper scripts. `dev-url.mjs` prints the URL of the app's dev server for the current worktree.
- `docs/` — documentation, product facts, design records and support replies.

## Requirements

You need Node.js 24 or later and npm. Other package managers are not tested. You also need git, since the dev URL script reads the worktree name.

## Installation

Clone the repository, then install the dependencies of each package:

```sh
npm --prefix site ci
npm --prefix app ci
```

## Development

To start the site, run `npm --prefix site run dev -- --port 4321`. To start the app, run `npm --prefix app run dev -- --port 5173`. The app is reached under the host name of the worktree, for example `http://main.app.localhost:5173`, which `node scripts/dev-url.mjs main 5173` prints when the server answers. Note that the app needs you to sign in at `/login` with a test account; ask a team member for one.

## Testing

Run `npm --prefix site run check`, `npm --prefix site test` and `npm --prefix site run build` for the site, and `npm --prefix app test` for the app.

## Architecture

```mermaid
flowchart LR
  A[Visitor] --> B[site]
  B --> C[estimate]
  C --> D[trial]
  D --> E[app]
  E --> F[invoices]
  F --> G[e-mails]
  G --> H[client]
```

The visitor reaches the site, works through the estimate and starts a trial, which signs them into the app. In the app they create invoices, which are sent to their clients as e-mails.

## Contributing

Please open a pull request. Make sure the checks pass before you ask for a review.
