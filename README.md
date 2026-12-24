# Shop website concepts

Demo websites for shops around PJR Enclave, Hyderabad. One folder per shop, plain HTML, CSS and JavaScript, no build step. Every site is a proposal for the owner to review, not the shop's official website.

| Shop | Folder | Status |
|---|---|---|
| Elegant Queens Beauty Care | `elegant-queens/` | Ready to show |
| Sriya Boutique | `sriya-boutique/` | Ready to show |
| Manikanta Car Care | `manikanta-car-care/` | Ready to show |
| SYS Foam Car Wash | `sys-foam-car-wash/` | Ready to show |

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000/elegant-queens/. Opening the file directly will not work, because the page uses JavaScript modules.

## Publish it

GitHub: Settings, Pages, Deploy from a branch, `main`, `/ (root)`. The site then lives at https://andepc4ai.github.io/websites/elegant-queens/.

## Elegant Queens: before it becomes the real site

Everything the salon may change is in `elegant-queens/js/content.js`.

1. Replace the sample prices and minutes, then set `pricesConfirmed` to `true`. The "Sample prices" notes disappear.
2. Confirm that 73964 44987 is on WhatsApp.
3. Get Sridevi's agreement to use her name, and the quote from a Google review.
4. Have a Telugu reader check the Telugu text.
5. Update the review counts. They were read from Google on 24 December 2026.
6. Replace the model photos with the salon's own, with the customers' permission. Photo addresses are in `content.js` under `PHOTOS`.
7. Remove the concept line (`data-t="concept"`) and the `noindex` tag in `index.html`.

Fonts are Rozha One, Anek Latin and Anek Telugu, all under the SIL Open Font License.

Photos are from Pexels, free for commercial use: 19672985 (hero, Look me Photography), 30574731 (makeup), 13786772 (jasmine). The Pexels licence does not allow using them to suggest the models endorse the salon, or in a logo.

## Sriya Boutique: before it becomes the real site

Everything the boutique may change is in `sriya-boutique/js/content.js`.

1. Replace the sample prices in `COST`, then set `pricesConfirmed` to `true`.
2. Confirm that 93915 20263 is on WhatsApp.
3. Get Harika Reddy's agreement to use her name, and the quote from a Google review.
4. Check with her that the services and tips in the "What we stitch" list are right.
5. Have a Telugu reader check the Telugu text.
6. Add photos of her own finished blouses, with customers' permission.
7. Remove the concept line (`data-t="concept"`) and the `noindex` tag in `index.html`.

The silk, embroidery and blouse are drawn live in the browser (WebGL2). There are no photos or licensed images.

## Manikanta Car Care: before it becomes the real site

The website's text and prices are in `manikanta-car-care/js/content.js`. The app (`app.html`) reads `data/manikanta-data.xlsx`.

1. Get the real prices. Change them in `content.js` and in the `Services` sheet, then set `pricesConfirmed` to `true`.
2. Confirm the services, the hours (9 am to 8 pm) and that 94909 01931 is on WhatsApp.
3. Confirm the wash card offer, or remove it.
4. Add 6 to 8 of the shop's own photos to `PHOTOS` in `content.js`. The gallery then appears.
5. Get agreement to use the quote from a Google review. Review counts were read on 24 December 2026.
6. Have a Telugu reader check the Telugu text.
7. Move the data to a private online database with a real login. **Never put real customers' names, numbers or vehicle numbers in this repository: it is public.** The demo PIN (1234) protects nothing, and changes made in the demo are saved only in that browser.
8. Remove the concept line (`data-t="concept"`) and the `noindex` tags.

The car is "Hot Hatchback" by vinish.dev, CC BY 4.0, recoloured, mirrored to right-hand drive and compressed. The credit in the footer must stay. Fonts are Teko, Instrument Sans and Baloo Tammudu 2, under the SIL Open Font License.

Sound starts only when the visitor taps "Start the engine" or "Sound". The engine is a real recording: "Car Starting and Accelerating" by jackthemurray, Freesound 433584, CC0. Water, foam, switch and whoosh use CC0 recordings from OpenGameArt (npm `game-sound-effects`) and Wyzowl (npm `@fastmotion/sfx`), mixed with computed sound. The vacuum is computed.

`js/film.js` is built from `src/`: `npm i three@0.188 esbuild`, then `npx esbuild src/film.js --bundle --minify --format=esm --outfile=js/film.js`.

## SYS Foam Car Wash: before it becomes the real site

Same engine as Manikanta Car Care, with its own film set (`src/world.js`), colours, words and data. Text and prices are in `sys-foam-car-wash/js/content.js`; the app reads `data/sys-data.xlsx`.

1. Get the real prices for `content.js` and the `Services` sheet, then set `pricesConfirmed` to `true`.
2. Confirm the hours (Google shows 9 am to 12 midnight), and that 95503 22786 is on WhatsApp.
3. Confirm that the lift underbody wash and the waterless wash at home are still offered. They come from Google reviews, some of them old.
4. The signboard, colours and logo in the film are our own design based on the shed in the Google photos. Replace them with the shop's real board and logo.
5. Get agreement to use the quote from a Google review. Counts were read on 24 December 2026.
6. Have a Telugu reader check the Telugu text, add the shop's own photos to `PHOTOS`, and confirm or remove the wash card offer.
7. Move the data to a private database with a real login. Never put real customer details in this public repository.
8. Remove the concept line and the `noindex` tags. The car model credit in the footer must stay.
