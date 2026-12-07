# The app

A Vite app. Routes live in `src/routes/`, one file per route; the tokens every screen
uses in `src/tokens.css`; the rules of its components, the app's implementation skill,
in `docs/components.md`.

- **Installed** with `npm --prefix app ci` from the project root — once in the main
  tree, and once in every new worktree before its server starts.
- **Served** by `npm --prefix app run dev -- --port <port>`, and reached under the
  tree's own host name, `http://<tree>.app.localhost:<port>` (`node scripts/dev-url.mjs
  <tree> <port>` prints it where the server answers); checked by `npm --prefix app
  test`.
