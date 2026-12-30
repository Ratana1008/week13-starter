# Week 13 numbers

Measured on the production build with 50,006 events. Environment: Linux container, headless Chromium 159,
Lighthouse 12 (desktop preset), PostgreSQL 16 (the handout uses 17). Re-measure on your own machine.
Pictures were uploaded to events 2 and 737 (737 is on the first list page).

## Lighthouse

| Page | | Perf | A11y | Best pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| List `/` | before | 100 | 83 | 100 | 75 | 0.6 s | 0.023 |
| List `/` | after | 100 | 100 | 100 | 100 | 0.5 s | 0 |
| `/events/2` | before | 100 | 95 | 100 | 83 | 0.5 s | 0 |
| `/events/2` | after | 100 | 100 | 100 | 100 | 0.6 s | 0 |

## Bundle and responses

| | before | after |
|---|---|---|
| Main `index-*.js` (gzip) | 162.22 kB (58.14) | 95.16 kB (34.00) |
| Shared chunk preloaded with it (gzip) | none | 59.03 kB (23.08) |
| First JavaScript download, gzip | 58.14 kB | 57.08 kB |
| `GET /events?pageSize=10` body, with gzip accepted | 2743 B, no Content-Encoding | 478 B, gzip |
| `GET /events` as the list page asks (6 events) | 1680 B | 415 B |
| SQL queries for `GET /bookings` (4 bookings) | 5 | 2 |

Lazy routes shrink `index-*.js` a lot, but the first download barely changes, because the Vue code moved to a
preloaded chunk. The gain is that other pages are no longer downloaded up front.

Sizes are response bodies measured with curl (the Network tab also counts headers).

## EXPLAIN ANALYZE

| Query | before | after |
|---|---|---|
| count category = sport | Seq Scan, 49,005 removed, 3.03 ms | Index Only Scan, 0 removed, 0.17 ms |
| order by title, id, limit 10 | Seq Scan + Sort, 0 removed, 7.60 ms | Index Scan + Incremental Sort, 0.09 ms |
| count organiserId = 2 | Seq Scan, 49,506 removed, 3.72 ms | Index Only Scan, 0 removed, 0.12 ms |
| title ILIKE '%lab%' | Seq Scan, 50,006 removed, 15.87 ms | Seq Scan, 50,006 removed, 17.03 ms |

The last one does not improve: the pattern starts with `%`, so a normal (B-tree) index has no starting point
to search from. A trigram index (`pg_trgm`, GIN) could help; it is not added here.

## Caching check

`GET /events/1` sends `Cache-Control: no-cache` and an ETag. With `If-None-Match` it answers 304.
The API **still runs the database query**: it needs the data to compute the ETag. The saving is the body.

## Why can a phone on a weak connection be much slower?

Lighthouse here ran the desktop preset against a local server: fast CPU, almost no network delay. A phone has
a slower processor (JavaScript takes longer to run) and each request waits on a slow, high-latency link.

## Audit findings

| | Found | Tool | Fix |
|---|---|---|---|
| W1 | Card pictures had no `alt`, no size, loaded at once | Lighthouse, axe test | `alt=""` (title is next to it), width/height, 2:1 ratio, `loading="lazy"` |
| W2 | Cards used h4 straight after h1 | Lighthouse, axe test | h2 |
| W3 | Close button on a notification had no name | axe test | `aria-label="Dismiss notification"` |
| W4 | No `lang`, description, favicon, robots.txt | Lighthouse, axe test, code reading | added all four |
| W5 | Low contrast grey and coloured text; full cards faded with opacity | Lighthouse, code reading | darker colours, background tint instead of opacity |
| W6 | Every page in the first download | unit test, build output | lazy `import()` for all routes except the list |
| W7 | No skip link, focus not moved, same tab title everywhere | unit test, keyboard | skip link, focus on h1 after navigation, title per page |
| W8 | Errors not linked to their fields | unit test, keyboard | `aria-invalid`, `aria-describedby`, focus first wrong field |

The keyboard checks were run with scripted key presses in headless Chromium. Repeat them by hand
(Tab, Shift+Tab, Enter, Space) before you report them as your own check.
