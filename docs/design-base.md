# Design base · shared look for every part

Proposed by **Granit Llugiqi** after studying how professional crypto sites lay out market data. We take the *ideas* (clean cards, big numbers, coin icons, colour only for movement), never their images, logos, or code. Each student applies this to **their own section**; nobody restyles another student's part.

All of it uses Bootstrap 5.3.3 classes we already learned (Labs 06–09) plus a few CSS rules.

## 1. Name and logo

**Bitrack**: "B" for Group B, plus a rising arrow for tracking prices. Proposed by Granit; the group can still change it.

- Logo: `images/bitrack-logo.svg`, drawn by us (a purple circle, a white "B", and a mint arrow). No outside images.
- Brand colours from the logo: purple `#534AB7`, mint `#9FE1CB`. Use them only in the logo and brand. Buttons stay Bootstrap's `btn-primary`, and gains and losses stay green and red.
- Navbar (Rinor's part): `<a class="navbar-brand d-flex align-items-center gap-2" href="#overview"><img src="images/bitrack-logo.svg" alt="" width="32" height="32"> Bitrack</a>`. The page `<title>` can become "Bitrack · Crypto market tracker".

## 2. Cards

| Rule | Bootstrap / CSS |
| --- | --- |
| Every section is a card with a thin border and rounded corners | `card rounded-4` |
| **No shadows** (flat, clean look) | drop `shadow-sm` |
| Same inner spacing everywhere | `card-body p-3 p-md-4` |
| Section title, then one short grey caption | `h2.h5 fw-semibold mb-1` + `p.small.text-body-secondary` |

## 3. Numbers

| Rule | Bootstrap / CSS |
| --- | --- |
| The most important number is the biggest thing in its card | `fs-2 fw-bold` (or larger) |
| Units are small and grey, next to the number | `<span class="small text-body-secondary">USDT</span>` |
| Number columns line up | `text-end` + `font-variant-numeric: tabular-nums` |

## 4. Colour

| Use | Class |
| --- | --- |
| Price went up | `text-success` with **↑ +** |
| Price went down | `text-danger` with **↓ −** |
| No change | `text-body-secondary` |
| Main action button (Search, Start) | `btn btn-primary` (one per card) |
| Secondary actions | `btn btn-sm btn-outline-secondary` |
| Everything else | normal body text or `text-body-secondary` |

Green and red are **only** for price movement, so they stand out. Use Bootstrap theme variables (`var(--bs-…)`) in CSS, never fixed colours, so dark mode keeps working.

## 5. Coin icons

- Files: `images/coins/btc.svg`, `eth.svg`, `sol.svg`, `bnb.svg`, `xrp.svg`, `doge.svg`.
- Source: the **cryptocurrency-icons** project, version 0.18.1, licensed **CC0 1.0** (public domain, free to copy and use). Stored in our repo, so the page's security policy (`img-src 'self'`) allows them.
- Size: **24px** in tables and lists, **40px** in the quote card header. Always round: `class="rounded-circle"`.
- The coin's name is always written next to the icon, so the icon gets `alt=""` (it is decoration).
- Only the six popular pairs have icons. For any other coin, hide the image when it fails to load (`error` event, the same idea as the `load` event in Lab 02).
- Path from JavaScript: `'images/coins/' + base.toLowerCase() + '.svg'`. The practice pages sit in `practice/`, so they set a different folder (`../images/coins/`).

## 6. Bootstrap Icons (Lab 08 Exercise 1)

Same pattern as Lab 08: one stylesheet, then an `<i>` in front of the text.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<button class="btn btn-primary" type="submit"><i class="bi bi-search me-2" aria-hidden="true"></i>Search</button>
```

- Icon **before** the text, `me-2` gap, always `aria-hidden="true"` (the text already says what the button does).
- Main buttons and section labels only. Not on every word.
- Suggested icons: Search `bi-search` · Refresh `bi-arrow-clockwise` · Start/Stop auto-refresh `bi-play-fill` / `bi-pause-fill` · Save `bi-star` · Compare `bi-plus-lg` · Remove `bi-x-lg` · Dark mode `bi-moon-stars` / `bi-sun` · History `bi-calendar3` · Navbar links `bi-grid`, `bi-star`, `bi-bar-chart`.
- **For `index.html` (Lorand's `<head>`):** add the stylesheet link above, and add `font-src https://cdn.jsdelivr.net` to the Content-Security-Policy. Without `font-src` the browser blocks the icon font and the icons stay blank. Nothing breaks; the text still shows.

## 7. Hover effects

| Element | Effect | How |
| --- | --- | --- |
| Table rows | Light grey highlight under the mouse | Bootstrap `table-hover` (Lab 09) |
| Clickable text (pair names, links) | Underline and a slightly darker colour | `:hover { text-decoration: underline; color: var(--bs-primary-text-emphasis); }` |
| Buttons | Bootstrap's own hover colour | `btn btn-primary` / `btn-outline-secondary`, nothing extra |
| Navbar links | Bootstrap's own hover colour, active link bold | `nav-link`, `active` on the current one |

Keep hover effects quiet: no movement, no shadows, no colour changes on things that can't be clicked.

## 8. Layout

- One `container`, sections separated by `mb-4`, grid gaps `g-3` (controls) and `g-4` (details), as in the team guide.
- On phones everything stacks in one column. The most important number stays at the top of each card.

## Status

| Part | Owner | Follows the design base |
| --- | --- | --- |
| 1 · Search and popular pairs | Granit | Yes |
| 2 · Navbar and quote | Rinor | Owner to decide |
| 3 · History and refresh | Lorand | Owner to decide |
| 4 · Watchlist and theme | Riga | Owner to decide |
| 5 · Comparison and footer | Puhize | Owner to decide |
