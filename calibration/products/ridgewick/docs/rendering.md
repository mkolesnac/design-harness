# How a poster is made

From an uploaded file to the PDF the print lab receives. Code references are
to `src/`.

## At upload

1. **Detect the format** (`track/parse.ts`). FIT by its header bytes, GPX
   and TCX by their root element. KML and GeoJSON are turned away with a
   message to export GPX.
2. **Parse** into segments of points. GPX keeps its `<trkseg>` pieces;
   GPX routes (`<rte>`) are accepted. TCX laps are joined into one segment
   per activity. FIT records without a position (indoor, before a fix) are
   skipped.
3. **Clean**: drop invalid coordinates and `(0, 0)`, drop repeated points,
   and split a segment wherever two points are more than 2 km apart. The
   gap is not drawn.
4. **Check**: at least 500 m long, does not cross the 180° meridian, and
   all tracks of the poster together fit in 300 km across.
5. **Measure** distance and elevation gain on the full-resolution track.
   These are what the stats line shows, before any trimming.
6. **Simplify** (Douglas–Peucker) until all tracks together are under
   20,000 points, with the tolerance capped at 50 m.
7. **Store** the original file in object storage and the simplified
   geometry in `tracks.geometry`, without timestamps.

## At render

Previews (watermarked, 1200 px on the long edge) render in the web process
and are cached in object storage by a hash of every setting plus
`RENDER_VERSION`. Order files render in the worker.

1. **Privacy trim** each track: the first and last N metres (default 200,
   up to 2000) are removed, with the cut interpolated between points.
2. **Frame**: take the bounding box of all tracks in Web Mercator, pad it by
   8% on each side, then widen the short side to the map area's aspect
   ratio. The track is always centred; there is no manual pan or zoom.
3. **Pick a tile zoom** (`render/project.ts`). We aim for about 3000 tile
   pixels across the map area, clamp to zoom 8–15, and step down while more
   than 96 tiles would be needed. Detail depends on the area shown, not on
   the paper: a 30×40 and a 70×100 of the same track show the same roads.
4. **Load features** (`render/tiles.ts`) for the layers the style uses. Tile
   reads are HTTP range requests against the `.pmtiles` files in object
   storage; decoded tiles are cached in memory (4000 tiles per process).
5. **Draw the SVG** (`render/poster.ts`) in millimetres:
   paper, then land cover, water, rivers, contours, roads from paths up to
   highways, track casing, track, start and end dots, then the text block
   and the attribution. Each kind of feature is one `<path>`.
6. **Export** (`render/export.ts`): PDF with pdfkit and svg-to-pdfkit, fonts
   embedded; PNG with resvg.

### Page layout

All sizes use the same proportions:

| | |
|---|---|
| Margin | 7% of the short side |
| Text block | 13% of the height, at least 60 mm × (short side ÷ 500 mm) |
| Map area | everything else, clipped to a rectangle |
| Title | 5% of the page width, shrunk to fit on one line |
| Subtitle | 2.2% of the page width |
| Stats line | 1.6% of the page width |
| Attribution | 1.8 mm on a 50×70, never below 1.6 mm |

Line widths in `render/styles.ts` are millimetres on a 50×70 and are
multiplied by (short side ÷ 500 mm), so every size is the same picture
scaled.

### Output files

| | PDF | PNG |
|---|---|---|
| Size | exact paper size, no bleed, no crop marks | as the table below |
| Content | vector | raster, no DPI tag stored |
| Used for | printing (ours and customers') | screens, sharing, home printers |

PNG resolution is capped at 50 megapixels because resvg holds the whole
image in memory:

| Size | PNG dpi | PNG pixels (portrait) |
|---|---|---|
| 30×40 cm | 300 | 3543 × 4724 |
| 50×70 cm | 300 | 5906 × 8268 |
| 70×100 cm | 214 | 5898 × 8426 |
| 12×16 in | 300 | 3600 × 4800 |
| 18×24 in | 300 | 5400 × 7200 |
| 24×36 in | 240 | 5760 × 8640 |

A 70×100 order render takes 20–40 seconds and peaks at about 1.2 GB of
memory; previews take 1–3 seconds once tiles are cached.

## Map data

| File | Source | Licence | Refreshed |
|---|---|---|---|
| `basemap-YYYYMMDD.pmtiles` | Protomaps basemap build of OpenStreetMap | ODbL | quarterly, see operations.md |
| `contours-v3.pmtiles` | Copernicus DEM GLO-30 | Copernicus DEM licence | when needed; v3 is from 2025-11 |

Layers we read from the basemap: `water` (polygons, and `river`/`canal`
lines), `landuse` (`forest`, `wood`, `park`, `nature_reserve`,
`national_park`, `protected_area`), `roads` (`highway`, `major_road`,
`minor_road`, `path`). Points, labels, buildings, boundaries and rail are
never drawn.

Both licences require attribution on every poster. It is printed at the
bottom right. The DEM wording is prescribed by the licence; do not shorten
it, and do not make a style without it if the style draws contours.

### Building the contours

Done on a rented 32-core box, about 30 hours end to end. Keep the commands
here in sync with what was actually run.

```sh
# 1. DEM tiles from the Copernicus S3 bucket (public, no login)
aws s3 sync --no-sign-request s3://copernicus-dem-30m/ dem/ --exclude "*" --include "*_DEM.tif"
gdalbuildvrt dem.vrt dem/**/*_DEM.tif

# 2. 10 m contours, tagged minor or index (every 50 m)
gdal_contour -a ele -i 10 -f FlatGeobuf dem.vrt contours.fgb
ogr2ogr -f FlatGeobuf contours-tagged.fgb contours.fgb -dialect sqlite \
  -sql "select geometry, ele, case when cast(ele as int) % 50 = 0 then 'index' else 'minor' end as kind from contours"

# 3. Tiles: z9–10 index lines only, z11–13 everything
tippecanoe -o contours-v3.pmtiles -l contours -Z9 -z13 \
  -j '{"*":["any",[">=","$zoom",11],["==","kind","index"]]}' \
  --simplification=4 --drop-densest-as-needed contours-tagged.fgb
```

Flat areas and open water have no contours; that is the data, not a bug.

## Styles

Defined in `render/styles.ts`. Each style says which layers it draws and
with what colour and width. Eight are in the picker; `dusk` is retired
(hidden since 2.2, kept so earlier posters still render).

### Adding or changing a style

1. Never change values of a style that has shipped. Sold posters are
   re-rendered when text changes or files are re-made, and must come out the
   same. Add a new id instead, and retire the old one if it is replaced.
2. Polygons get a fill only, never a stroke: tiles are drawn individually
   and a stroke outlines every tile edge.
3. Add the style with `since` set to the next version.
4. Render the reference set (the tracks in `reference/` in the mapdata
   bucket: a city 10 km, a mountain hike, a 200 km ride, a coastal run, a
   10-track multi-day trip) at 30×40 and 70×100, portrait and landscape.
5. Order a real 30×40 print of the darkest and the lightest reference
   poster from the lab, and look at it in daylight before releasing. Screens
   lie about dark colours on matte paper; that is why `dusk` was retired.
6. Add the style to the table in the README.

### Checking a rendering change

Any change under `src/render/` that could alter output:

1. Bump `RENDER_VERSION` in `render/poster.ts` so cached previews are
   regenerated.
2. Render the reference set before and after, and compare them side by
   side. Attach both to the pull request.
3. Files of existing orders are not regenerated by a deploy. They are only
   re-rendered when someone edits the text within the 7 days, so a change
   reaches old orders only then.

## Known limitations

- Tracks crossing the 180° meridian are rejected.
- Above about 85° north or south the projection stops; we have never had a
  track there.
- Where OpenStreetMap has few roads mapped, road styles look empty.
- Tunnels and bridges are drawn like any other road.
- A track that doubles back on itself over the same road shows as one line.
- The title is always one line; long titles get small rather than wrapping.
