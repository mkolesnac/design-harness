/**
 * Server-rendered HTML. Plain elements, no stylesheet, no scripts, no
 * cookies. Every action is a form post, so the app works with JavaScript
 * off and in any browser that can upload a file.
 */

import { limits } from "../config.js";

/** An error whose message is safe and useful to show to the person using the app. */
export class UserFacingError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "UserFacingError";
  }
}

export const SUPPORT_EMAIL = "support@ridgewick.app";

export function esc(value: unknown): string {
  return String(value ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(title)} · Ridgewick</title>
</head>
<body>
<header><p><a href="/">Ridgewick</a></p></header>
<main>
${body}
</main>
<footer>
<hr>
<p>Help: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>, answered Monday to Friday within two working days.</p>
<p>Map data © OpenStreetMap contributors. Contours from Copernicus DEM GLO-30.</p>
</footer>
</body>
</html>`;
}

export function messagePage(title: string, message: string, backHref?: string): string {
  return layout(
    title,
    `<h1>${esc(title)}</h1>
<p>${esc(message)}</p>
${backHref ? `<p><a href="${esc(backHref)}">Go back</a></p>` : `<p><a href="/">Start again</a></p>`}`,
  );
}

export function uploadPage(): string {
  const mb = limits.uploadBytes / 1024 / 1024;
  return layout(
    "Make a poster from a GPS recording",
    `<h1>Make a poster from a GPS recording</h1>
<p>Upload the GPX, TCX or FIT file of a run, ride or hike. You will see a free preview before you pay anything. No account needed.</p>

<form method="post" action="/posters" enctype="multipart/form-data">
  <p>
    <label for="files">Files (up to ${limits.tracksPerPoster}, ${mb} MB each)</label><br>
    <input id="files" name="files" type="file" accept=".gpx,.tcx,.fit" multiple required>
  </p>
  <p><button type="submit">Upload and preview</button></p>
</form>

<h2>Before you upload</h2>
<ul>
  <li>Most watch and phone apps have an "Export GPX" or "Export original" option on the activity page.</li>
  <li>Several files become one poster, for example the days of a multi-day hike. Together they can cover up to ${limits.maxExtentKm} km across.</li>
  <li>The first and last ${limits.privacyTrimDefaultMetres} m of each track are hidden by default so the poster does not show where you live. You can change this.</li>
  <li>Files are deleted after ${limits.unorderedRetentionDays} days if you do not buy anything.</li>
</ul>

<h2>Lost the link to your order?</h2>
<form method="post" action="/orders/resend">
  <p>
    <label for="email">Email address you paid with</label><br>
    <input id="email" name="email" type="email" required>
    <button type="submit">Email me my links</button>
  </p>
</form>`,
  );
}

export interface EditorView {
  posterId: string;
  editToken: string;
  previewUrl: string;
  saved: boolean;
  settings: {
    styleId: string;
    sizeId: string;
    orientation: "portrait" | "landscape";
    title: string;
    subtitle: string;
    units: "km" | "mi";
    showStats: boolean;
    trimStartM: number;
    trimEndM: number;
  };
  styles: Array<{ id: string; name: string; summary: string }>;
  sizes: Array<{ id: string; label: string; region: string }>;
  tracks: Array<{ id: string; label: string; distance: string }>;
  purchased: boolean;
  /** Human-readable date, when purchased. */
  textEditableUntil: string | null;
  textEditable: boolean;
  sizeLabel: string;
  digitalPrice: string;
  printPrice: string;
  printCountries: Array<{ code: string; name: string; shipping: string; total: string }>;
  orderLinks: Array<{ href: string; label: string }>;
}

export function editorPage(v: EditorView): string {
  const q = `t=${encodeURIComponent(v.editToken)}`;
  const base = `/p/${v.posterId}`;
  const s = v.settings;
  const locked = v.purchased ? " disabled" : "";
  const textLocked = v.textEditable ? "" : " disabled";
  const checked = (on: boolean) => (on ? " checked" : "");
  const selected = (on: boolean) => (on ? " selected" : "");

  const styleOptions = v.styles
    .map(
      (st) => `<p><label><input type="radio" name="style" value="${esc(st.id)}"${checked(st.id === s.styleId)}${locked}> <strong>${esc(st.name)}</strong>: ${esc(st.summary)}</label></p>`,
    )
    .join("\n");

  const sizeGroup = (region: string, label: string) =>
    `<optgroup label="${label}">${v.sizes
      .filter((z) => z.region === region)
      .map((z) => `<option value="${esc(z.id)}"${selected(z.id === s.sizeId)}>${esc(z.label)}</option>`)
      .join("")}</optgroup>`;

  const trackRows = v.tracks
    .map(
      (t) => `<li>${esc(t.label)}, ${esc(t.distance)}${
        v.purchased || v.tracks.length === 1
          ? ""
          : ` <form method="post" action="${base}/tracks/${esc(t.id)}/delete?${q}"><button type="submit">Remove</button></form>`
      }</li>`,
    )
    .join("\n");

  const lockNote = v.purchased
    ? `<p><strong>This poster has been bought.</strong> Style, size, tracks and trim are fixed. ${
        v.textEditable
          ? `Title and subtitle can still change until ${esc(v.textEditableUntil)}; your files are made again when you save.`
          : `The title and subtitle could be changed until ${esc(v.textEditableUntil)}.`
      }</p>`
    : "";

  return layout(
    "Your poster",
    `<h1>Your poster</h1>
<p>Keep this page's address: anyone with it can change the poster until it is bought. ${v.saved ? "<strong>Saved.</strong>" : ""}</p>
${lockNote}
${v.orderLinks.length ? `<p>Orders for this poster: ${v.orderLinks.map((o) => `<a href="${esc(o.href)}">${esc(o.label)}</a>`).join(", ")}</p>` : ""}

<p><img src="${esc(v.previewUrl)}" alt="Preview of the poster" width="600"></p>
<p>The preview is watermarked and low resolution. Bought files and prints have no watermark.</p>

<form method="post" action="${base}?${q}">
  <fieldset${locked}>
    <legend>Style</legend>
    ${styleOptions}
  </fieldset>

  <fieldset${locked}>
    <legend>Size and orientation</legend>
    <p>
      <label for="size">Size</label>
      <select id="size" name="size">
        ${sizeGroup("europe", "Metric, printed and shipped in Europe")}
        ${sizeGroup("north-america", "Inches, printed and shipped in the US and Canada")}
      </select>
    </p>
    <p>
      <label><input type="radio" name="orientation" value="portrait"${checked(s.orientation === "portrait")}> Portrait</label>
      <label><input type="radio" name="orientation" value="landscape"${checked(s.orientation === "landscape")}> Landscape</label>
    </p>
  </fieldset>

  <fieldset${textLocked}>
    <legend>Text</legend>
    <p><label for="title">Title (up to ${limits.titleChars} characters)</label><br>
      <input id="title" name="title" maxlength="${limits.titleChars}" value="${esc(s.title)}"></p>
    <p><label for="subtitle">Subtitle (up to ${limits.subtitleChars} characters)</label><br>
      <input id="subtitle" name="subtitle" maxlength="${limits.subtitleChars}" value="${esc(s.subtitle)}"></p>
  </fieldset>

  <fieldset${locked}>
    <legend>Date, distance and climb</legend>
    <p><label><input type="checkbox" name="show_stats" value="on"${checked(s.showStats)}> Print the date, distance and elevation gain under the title</label></p>
    <p>
      <label><input type="radio" name="units" value="km"${checked(s.units === "km")}> Kilometres and metres</label>
      <label><input type="radio" name="units" value="mi"${checked(s.units === "mi")}> Miles and feet</label>
    </p>
  </fieldset>

  <fieldset${locked}>
    <legend>Privacy</legend>
    <p>Hide this much of every track on the poster, so it does not show where you start and finish. 0 to ${limits.privacyTrimMaxMetres} m.</p>
    <p><label for="trim_start_m">Hide at the start (m)</label>
      <input id="trim_start_m" name="trim_start_m" type="number" min="0" max="${limits.privacyTrimMaxMetres}" step="50" value="${s.trimStartM}"></p>
    <p><label for="trim_end_m">Hide at the end (m)</label>
      <input id="trim_end_m" name="trim_end_m" type="number" min="0" max="${limits.privacyTrimMaxMetres}" step="50" value="${s.trimEndM}"></p>
  </fieldset>

  <p><button type="submit">Save and update preview</button></p>
</form>

<h2>Tracks on this poster</h2>
<ul>
${trackRows}
</ul>
${
  v.purchased || v.tracks.length >= limits.tracksPerPoster
    ? ""
    : `<form method="post" action="${base}/tracks?${q}" enctype="multipart/form-data">
  <p><label for="more">Add another file</label>
    <input id="more" name="files" type="file" accept=".gpx,.tcx,.fit" multiple required>
    <button type="submit">Add</button></p>
</form>`
}

<h2>Buy</h2>
<p>Prices for ${esc(v.sizeLabel)}. To buy another size, change the size above and save first.</p>

<form method="post" action="${base}/checkout?${q}">
  <input type="hidden" name="kind" value="digital">
  <p><strong>Files, ${esc(v.digitalPrice)}</strong>: a vector PDF at the exact paper size and a PNG. Download for a year from the link we email you.</p>
  <p><button type="submit">Buy files</button></p>
</form>

<form method="post" action="${base}/checkout?${q}">
  <input type="hidden" name="kind" value="print">
  <p><strong>Print, ${esc(v.printPrice)} plus shipping</strong>: matte 200 g/m² paper, unframed, rolled in a tube. Includes the files. Printed in 2 to 4 working days.</p>
  <p>
    <label for="country">Ship to</label>
    <select id="country" name="country" required>
      ${v.printCountries.map((c) => `<option value="${esc(c.code)}">${esc(c.name)}: shipping ${esc(c.shipping)}, total ${esc(c.total)}</option>`).join("\n      ")}
    </select>
    <button type="submit">Order print</button>
  </p>
</form>
<p>You pay by card on Stripe's checkout page. EUR prices include VAT; US sales tax is added at checkout.
Prints to the UK, Switzerland, Norway and Canada may be charged import VAT or fees by the carrier on delivery; we cannot collect these in advance.</p>

${
  v.purchased
    ? ""
    : `<h2>Delete</h2>
<form method="post" action="${base}/delete?${q}">
  <p>Delete this poster and the uploaded files now, instead of after ${limits.unorderedRetentionDays} days.
  <button type="submit">Delete poster</button></p>
</form>`
}`,
  );
}

export interface OrderView {
  heading: string;
  statusText: string;
  kindLabel: string;
  sizeLabel: string;
  paidOn: string | null;
  downloads: Array<{ label: string; url: string }>;
  trackingUrl: string | null;
  editHref: string | null;
  filesDeleted: boolean;
}

export function orderPage(v: OrderView): string {
  return layout(
    v.heading,
    `<h1>${esc(v.heading)}</h1>
<p>${esc(v.kindLabel)}, ${esc(v.sizeLabel)}${v.paidOn ? `, paid ${esc(v.paidOn)}` : ""}.</p>
<p><strong>Status:</strong> ${esc(v.statusText)}</p>
${v.trackingUrl ? `<p><a href="${esc(v.trackingUrl)}">Track the parcel</a></p>` : ""}
${
  v.downloads.length
    ? `<h2>Files</h2>
<ul>
${v.downloads.map((d) => `<li><a href="${esc(d.url)}">${esc(d.label)}</a></li>`).join("\n")}
</ul>
<p>Download links on this page work for 15 minutes; reload the page for new ones. The PNG has no DPI setting stored in it, so some programs show it as very large. Print from the PDF where you can.</p>`
    : ""
}
${v.filesDeleted ? `<p>The files for this order were deleted ${limits.orderedRetentionDays} days after purchase.</p>` : ""}
${v.editHref ? `<p><a href="${esc(v.editHref)}">Open the poster</a></p>` : ""}
<p>Keep this page's address. It is the only way to reach your order without writing to us.</p>`,
  );
}
