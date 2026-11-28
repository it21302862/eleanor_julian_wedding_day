# Eleanor & Julian

Wedding site for Eleanor Montgomery and Julian Vance — Saturday, October 18, 2025, Villa Bellissima, Lake Como.

Static site. No build step. Vercel serves `index.html` from the project root.

## Preview locally

```bash
npx serve .
```

Then open the URL it prints.

## Host on Vercel

From this folder, with the [Vercel CLI](https://vercel.com/docs/cli) signed in:

```bash
npx vercel
npx vercel --prod
```

Or import the Git repository at [vercel.com/new](https://vercel.com/new). Leave the build command empty and the output directory as the repository root.

RSVP replies are confirmed on the page and kept in the guest's browser (`localStorage`). They are not emailed. To collect them, point the form at Formspree, a Vercel serverless function, or your own inbox.
