# Hopebridge Ghana brand and logo guide

**Student:** Edem Kofi Afflu (22424139)  
**Project:** Hopebridge Ghana  
**Live site:** https://hopebridge-ghana.vercel.app

This note is the visual contract for the mark, wordmark, colours and type used on the live site. It is not a marketing brochure.

## 1. What the mark is

The mark is a clay square. A gold sun sits at the top. A white arch (the bridge) stands in a band of teal water.

That is the whole story: Ghana warmth, a crossing, and water. There is no flag, no heart, and no caduceus.

![Logo mark](diagrams/logo-mark.png){ height=3.2cm }

## 2. Wordmark lockup

Next to the mark, the name stacks as **Hopebridge** over **Ghana**. On a light page the name is ink `#1c2a24`. On the dark teal footer the name is white.

![Wordmark lockup](diagrams/logo-lockup.png){ height=2.4cm }

This is the header lockup on every public page and in the signed-in shell.

## 3. Colour

| Name | Hex | Use |
| --- | --- | --- |
| Clay | `#c44b1a` | Mark background, primary buttons |
| Teal | `#0c5c4d` | Links, kente stripe, quiet chrome |
| Teal dark | `#083f36` | Footer, water in the mark |
| Gold | `#c9922a` | Sun, small highlights |
| Sand | `#f6efe4` | Page background |
| Ink | `#1c2a24` | Body text |

![Colour chips](diagrams/logo-palette.png){ height=3.2cm }

Buttons use clay, not teal. Teal is for structure. Gold is a spark, not a fill.

## 4. Type

| Role | Face | Where |
| --- | --- | --- |
| Display | Fraunces | Page titles |
| Body | Figtree | Forms, tables, navigation |
| Fallback | Georgia / system sans | If web fonts fail |

Keep titles short. Do not set body copy in Fraunces.

## 5. Clear space and minimum size

Leave at least a quarter of the mark's width empty on every side. Do not crowd it with the kente stripe or a photo edge.

| Use | Minimum |
| --- | --- |
| Screen mark | 32 px |
| Favicon | 16 px (use the ICO with 16, 32, 48 and 64 px faces) |
| Print lockup | 12 mm tall |

![Mark on teal](diagrams/logo-on-teal.png){ height=3.2cm }

## 6. Favicon

The tab icon is the same mark, not the Vercel triangle.

- File: `public/favicon.ico` (real ICO, not a renamed PNG)
- Also: `public/icon.svg`, `public/icon.png`, `apple-icon.png` (180 px)
- HTML uses a cache-buster: `/favicon.ico?v=3`

## 7. Stripe

A 7 px kente-style bar (teal, gold, clay, sand) sits under the public header and above the footer. It is decoration only. It is not the Ghana flag and must not be redrawn as red-gold-green.

## 8. Do

- Use the SVG mark (`LogoMark`) in the product UI
- Keep the sun gold and the water teal
- Put the lockup on sand or on teal dark
- Keep Ghana English in nearby copy

## 9. Do not

- Stretch or rotate the square
- Recolour the sun or the water
- Drop a Ghana flag, a heart, or a hospital cross onto the mark
- Set the wordmark in Fraunces
- Use the old Next.js / Vercel triangle as the favicon
- Place the mark on a busy photo without a sand or teal plate behind it

## 10. Files in this repository

| Asset | Path |
| --- | --- |
| SVG mark | `src/components/LogoMark.tsx`, `src/app/icon.svg` |
| Header lockup | `src/components/Logo.tsx` |
| Favicon | `public/favicon.ico` |
| Apple icon | `src/app/apple-icon.png` |
