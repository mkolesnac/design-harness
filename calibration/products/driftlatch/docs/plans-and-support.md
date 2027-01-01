# Plans, prices and support

## What is free

Everything in this repository except `driftlatch comment` works without a
key: `check`, `fix`, `stats`, every rule, every output format, and the GitHub
Action. That will stay true. Nothing that was free in a release becomes paid
in a later one.

## Team

Team is for companies that want the pull request comment and someone to
answer email.

| Plan     | Monthly | Yearly | Private repositories |
|----------|---------|--------|----------------------|
| Team     | $29     | $290   | up to 50             |
| Team 200 | $79     | $790   | up to 200            |

Both plans include:

- `driftlatch comment` for GitHub.com and GitHub Enterprise Server;
- email support at support@driftlatch.dev, with a first reply within one
  business day (Monday to Friday, 09:00 to 17:00 UTC);
- a look at your migration when you are not sure a finding or a fix is
  right, if you send the SQL.

Prices are per organisation, in US dollars, and exclude VAT or sales tax
where that applies. There is no per-seat or per-developer charge.

The repository limit is in the agreement, not in the software. The key does
not count repositories and does not phone home. If you go over, tell us and
move to the next plan.

### Free Team keys

- Public repositories: free, with no limit. Ask on GitHub Discussions or by
  email and say which organisation.
- Non-commercial projects, education and registered charities: free. Email
  us.
- Trial: 30 days, no card. Email team@driftlatch.dev with the organisation
  name.

### Buying

There is no web shop. Email team@driftlatch.dev with:

- the organisation name to put on the key;
- the plan, monthly or yearly;
- a billing address, and a VAT ID if you have one.

We reply with a card payment link (monthly or yearly), or an invoice payable
by bank transfer within 30 days (yearly only). The key arrives by email once
payment goes through, usually the same business day.

Over 200 private repositories, purchase orders, vendor forms, or changes to
our terms: email us. We answer security questionnaires. They are short,
because Driftlatch sends nothing anywhere (see below).

### Renewals, cancelling, refunds

- Keys are valid to the end of the paid period. Team features keep working
  for 14 days after that, with a warning in the CI log, so a late renewal
  does not break a pipeline.
- Monthly plans can be cancelled any time, by email, effective at the end of
  the month already paid.
- Yearly plans: full refund if you ask within 30 days of paying, no refund
  after that.
- If your key expires, `comment` stops. `check` and everything else keep
  working.

### Installing a key

```sh
driftlatch license install DL1.eyJvcmciOi...   # writes ~/.config/driftlatch/license (Linux)
driftlatch license                             # shows organisation, plan and expiry
```

In CI, put the key in a secret and pass it as `DRIFTLATCH_LICENSE_KEY`, or as
the action's `license-key` input.

The key check is in the open source code, and anyone could remove it. We
keep the price low and hope people pay because the tool is useful to them.

## Free support

- Questions: [GitHub Discussions](https://github.com/driftlatch/driftlatch/discussions).
- Bugs and wrong advice: [GitHub Issues](https://github.com/driftlatch/driftlatch/issues).

Maintainers answer when they can, usually within a few days. Reports of an
unsafe fix, meaning a rewrite that would still lock or would fail at deploy,
are handled first for everyone, paid or not. Label them `unsafe-fix`.

## What support does not include

- No phone, video calls or chat server.
- No response-time guarantee outside business hours, and no uptime SLA.
  There is no service to be up.
- No writing custom rules for one customer. If a rule would help others,
  open an issue.
- No running or reviewing your deploys, and no access to your databases.

## Your data

- `check` and `fix` read files and run `git`. They make no network requests.
- `stats` connects only to the database you name, read-only, and writes the
  snapshot to stdout or a file you choose.
- `comment` talks only to the GitHub API URL in `GITHUB_API_URL` (default
  `https://api.github.com`).
- There is no telemetry, no crash reporting, no update check and no license
  server. License keys are checked offline against a public key built into
  the binary.

If you email us SQL for support, we use it to answer you and delete the
email thread 90 days after the ticket is closed.
