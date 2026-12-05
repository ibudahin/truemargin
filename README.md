# TrueMargin

A free, single-page Etsy fee calculator. Paste item price, shipping, product cost and country — see exactly what you keep per sale after listing, transaction, processing, offsite ads and currency fees.

No signup, no backend, no tracking. One static `index.html`.

## Run locally

Open `index.html` in a browser.

## Files

- `index.html` — the whole app (calculator + landing copy)
- `og.png` — social preview image (1200x630)

## Fee model

Etsy listing fee $0.20 per item, 6.5% transaction fee on item + shipping, payment processing by country, offsite ads 12% / 15% only on attributed sales, 2.5% currency conversion. Rates are configurable in the `FEE` object inside `index.html`.
