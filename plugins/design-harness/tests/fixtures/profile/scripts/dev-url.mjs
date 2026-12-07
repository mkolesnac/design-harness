// The fixture's URL command for the `app` surface (`surfaces.app.devServer.urlCommand`),
// a stand-in for a project whose worktree provisioning starts the app's server: it
// prints the tree's server URL only where a server answers there, and otherwise exits
// non-zero saying so — the contract of `docs/profile.md` → „The URL command".
const tree = process.argv[2] || 'main';
const url = `http://${tree}.app.localhost:5173`;

try {
  await fetch(url, { signal: AbortSignal.timeout(2000) });
  console.log(url);
} catch {
  console.error(`no server answers at ${url}`);
  process.exit(1);
}
