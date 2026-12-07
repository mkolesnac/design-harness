// The fixture's URL command for the `app` surface (`surfaces.app.urlCommand`,
// `node scripts/dev-url.mjs {tree} {port}`), a stand-in for a project whose app is
// reached under a host name of each tree's own: the server `surfaces.app.start` runs on
// `{port}` answers at `http://<tree>.app.localhost:<port>`. It prints that URL only
// where a server answers there, and otherwise exits non-zero saying so — the contract
// of `docs/settings.md` → „`surfaces.<s>.urlCommand`".
const [tree = 'main', port] = process.argv.slice(2);

if (!/^\d+$/.test(port ?? '')) {
  console.error(`no port given (got ${JSON.stringify(port ?? null)}): run as \`node scripts/dev-url.mjs <tree> <port>\``);
  process.exit(2);
}

const url = `http://${tree}.app.localhost:${port}`;

try {
  await fetch(url, { signal: AbortSignal.timeout(2000) });
  console.log(url);
} catch {
  console.error(`no server answers at ${url}`);
  process.exit(1);
}
