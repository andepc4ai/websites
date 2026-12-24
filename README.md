# Shop website concepts

Demo websites for shops around PJR Enclave, Hyderabad. One folder per shop, plain HTML, CSS and JavaScript, no build step. Every site is a proposal for the owner to review, not the shop's official website.

| Shop | Folder | Status |
|---|---|---|
| Elegant Queens Beauty Care | `elegant-queens/` | Ready to show |
| Sriya Boutique | `sriya-boutique/` | Ready to show |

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
