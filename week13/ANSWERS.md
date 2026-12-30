# Week 13 answers

## 1. What is the N+1 problem?

It is running one query for a list and then one more query for each item in it. With `LOG_QUERIES=true`, `GET /bookings` with 4 bookings printed 5 `prisma:query` lines: 1 for the bookings and 4 for their events. After using `include` it prints 2 (bookings, then all their events together), and it stays at 2 however many bookings there are; it is one Prisma call, though not one SQL statement.

## 2. no-cache, no-store and max-age=31536000, immutable

`no-cache` (`GET /events/:id`) lets the browser keep a copy but makes it check with the server before using it, which gives a 304 if nothing changed. `no-store`, sent as `private, no-store` on `GET /bookings`, means personal data is not saved at all. `max-age=31536000, immutable` (`/uploads/<name>`) lets the browser reuse a picture for a year without asking, which is safe because a new picture gets a new name.

## 3. Why not index every column?

Every index takes disk space and must be updated on each insert, update and delete, so writes get slower. Some indexes would never be used, or would not help, such as a normal index for `ILIKE '%lab%'`. Add indexes for queries you have measured with `EXPLAIN ANALYZE`.

## 4. Two problems no automated tool can find

A tool can see that a picture has `alt` text, but not whether the text describes the picture correctly or usefully. It also cannot judge whether the keyboard order and focus make sense to a person, or whether an error message actually explains how to fix the problem.

## 5. Why must a single-page app move the focus?

On a normal website a link loads a new document, so the browser resets the focus and screen readers announce the new page. A single-page app only swaps part of the same document, so the focus can stay on a removed or old element and nothing is announced. Moving the focus to the new `h1` and updating the title restores that signal.
