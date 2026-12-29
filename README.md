<div align="center">
  <img src="docs/readme/logo.png" alt="Bingo 2027 app icon" width="88">
  <h1>Bingo 2027</h1>
  <p><strong>Your 2027 on a bingo board</strong></p>
  <p>
    <a href="https://mybingo27.vercel.app"><img src="https://img.shields.io/badge/Live_site-mybingo27.vercel.app-1C1916?style=flat-square" alt="Live site"></a>
    &nbsp;
    <a href="https://www.producthunt.com/posts/bingo-2027"><img src="https://img.shields.io/badge/Product_Hunt-Bingo_2027-DA552F?style=flat-square&amp;logo=producthunt&amp;logoColor=white" alt="Product Hunt"></a>
    &nbsp;
    <a href="https://ko-fi.com/shiaradesign"><img src="https://img.shields.io/badge/Ko--fi-Support_me-C45C26?style=flat-square&amp;logo=kofi&amp;logoColor=white" alt="Ko-fi"></a>
  </p>
</div>

<p align="center">
  <img src="docs/readme/demo.gif" alt="Demo of randomly filling a bingo board, marking goals, and celebrating with confetti" width="100%">
</p>

**[Bingo 2027](https://mybingo27.vercel.app) is a free bingo card for your 2027 goals, in English and Spanish.** Big dreams and little ones are equally welcome. Fill a 4×4 or 5×5 board, check off your goals throughout the year, and enjoy a little confetti whenever you get a bingo.

Add Groovy or Kawaii stickers and download your board as a phone or desktop wallpaper (on mobile, it saves to your photos), or share a read-only link with friends. No sign-up needed. [Make your bingo →](https://mybingo27.vercel.app/crear)

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-1-hero.png" alt="Bingo 2027 board with goals written on a lavender background" width="100%">
      <p><strong>Write your goals</strong><br>Choose a 4×4 or 5×5 board. Write your own goals or let Random fill in the empty squares.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-2-bingo.png" alt="Mark mode celebrating a completed bingo line with confetti" width="100%">
      <p><strong>Celebrate every bingo</strong><br>Check off goals as you complete them. Each completed line lights up with confetti.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-3-stickers.png" alt="Groovy and Kawaii sticker collections in the download studio" width="100%">
      <p><strong>Add some stickers</strong><br>Decorate with Groovy or Kawaii stickers, or keep it clean. Move, resize, and rotate them however you like.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-4-wallpapers.png" alt="Phone and desktop wallpapers featuring a bingo board" width="100%">
      <p><strong>Take it with you</strong><br>Download your board as a phone or desktop wallpaper. On mobile, save it straight to your photos.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-5-backgrounds.png" alt="Six bingo boards with different backgrounds and colors" width="100%">
      <p><strong>Make it yours</strong><br>Pick a solid, gradient, or fluid background, then choose your board color and font.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/readme/gallery-6-share-bilingual.png" alt="Read-only sharing and bingo boards in English and Spanish" width="100%">
      <p><strong>Share it with friends</strong><br>Send a read-only link so friends can cheer you on, in English or Spanish.</p>
    </td>
  </tr>
</table>

<details>
<summary><strong>More about the editor</strong></summary>

- **Your board.** A 5×5 board has a Free square in the center; on a 4×4 board, all 16 squares are yours. Customize the title and add an optional name or handle.
- **Filling in goals.** Random only fills empty squares, without repeating goals, and uses the language you're in. On mobile, each square opens in its own sheet so the board stays visible.
- **Starting over.** Clearing the board asks for confirmation, and you can undo it.
- **Customization.** There are five fonts to choose from, with Bricolage Grotesque as the default.
- **Languages.** The app opens in Spanish if your browser language starts with `es`, and in English otherwise. Switch with **EN / ES** on the home page or in the editor's `⋯` menu.
- **Saving and sharing.** Your board is saved in your browser. Share links look like `/b/ab3dk2p`, and you can send them to WhatsApp or X. Older `#b=` and `?b=` links still work.

</details>

## Tech stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript, PostHog, Sonner, and Vercel, with Zustand, Base UI, lz-string, and Vercel Blob.

## Local development

You'll need Node.js 20 or later and npm.

```bash
git clone https://github.com/shiarauzo/bingo-2027.git
cd bingo-2027
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm test` | Run the unit tests |
| `npm run test:e2e` | Run the end-to-end tests with Playwright |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

<details>
<summary><strong>Configuration, deployment, and analytics</strong></summary>

### Configuration and deployment

Shared boards are stored in Vercel Blob under a short ID when `BLOB_READ_WRITE_TOKEN` is set. Without it, they're stored locally in `.data/boards`.

| Variable | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Stores shared boards in Vercel Blob |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL; defaults to `https://mybingo27.vercel.app` |
| `NEXT_PUBLIC_POSTHOG_KEY` | Enables PostHog analytics; without it, PostHog doesn't load |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog host; defaults to `https://us.i.posthog.com` |

Production is deployed on Vercel at [mybingo27.vercel.app](https://mybingo27.vercel.app). `bingo-2027-seven.vercel.app` redirects there.

### Analytics and privacy

Vercel Web Analytics and Speed Insights are included in the layout. Product events go to PostHog through the `/ingest` proxy. PostHog respects Do Not Track and Global Privacy Control, captures UTM parameters, and remembers referral parameters such as `?ref=producthunt`.

Analytics never receives the text of your goals, titles, names, or handles. Event properties are limited to counts, board sizes, and theme, background, font, and download details. Autocapture and session recording are off.

</details>

---

<div align="center">
  <p>Made with ❤ by <a href="https://github.com/shiarauzo">Shiara Arauzo</a></p>
  <p><a href="https://ko-fi.com/shiaradesign">Enjoying Bingo 2027? Support it on Ko-fi</a></p>
  <p><sub>Released under the <a href="LICENSE">MIT License</a>.</sub></p>
</div>
