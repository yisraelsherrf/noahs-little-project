# Noah's Little Project

A cozy little seaside town for two people, built as a phone-first web app.

The town is a painted storybook scene you can slide around and turn, with
day and evening versions. Each building opens into its own space for small
shared moments: notes, plans, memories, questions and games.

## Status

The town is in, and these places are open:

- Café: Guess my answer, Blind reveal, Imaginary lives, Today's story and the record player.
- Beach house: the date jar and the love tray.
- Post office: letters, which can be sealed until a chosen day.
- Cinema: a shared watchlist, a picker for tonight's movie, and hearts.
- Lighthouse: a list of dreams.
- Arcade: noughts and crosses, and four in a row.

The ferry and the inside paintings of the newer places come next.

## How it's put together

- `src/` is the app that runs in the browser.
- `worker/` is the small server on Cloudflare. It only answers `/api/...`
  requests and keeps what the two of you share in one private database
  (a Durable Object), never in this repository.

## Run it locally

```sh
npm install
npm run api   # the small server, on port 8787 (needs `npm run build` once first)
npm run dev   # the app, in a second terminal
```

Then open the address it prints (usually http://localhost:5173).

## Privacy note

This repository is public. Personal content (names, dates, plans, photos,
messages) never goes in the code. It lives only in the app's private
database once the app is running.
