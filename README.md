# Farkle scorecard

A score keeper for the dice game Farkle, built with Svelte, TypeScript and Vite. It builds to static files, which the container serves with nginx.

## Run it

With Docker Compose:

    docker compose up -d --build

Or with plain Docker:

    docker build -t farkle-scorecard .
    docker run -d --name farkle -p 8080:80 --restart unless-stopped farkle-scorecard

Open http://localhost:8080, or `http://<server address>:8080` from another device on your network.
To use another port, change the `8080` on the left of `8080:80`.

The image builds the app itself, so the server needs only Docker. After changing the code, run the build command again.

## Work on it

You need Node 22.12 or newer.

    npm install
    npm run dev      # local server that updates as you edit
    npm test         # tests for the scoring rules
    npm run build    # type check, then build into dist/
    npm run preview  # serve the built files

- `src/lib/rules.ts`: the scoring rules, with no user interface code
- `src/lib/scorecard.svelte.ts`: the current game and everything you can do to it, including undo
- `src/lib/storage.ts`: saving and loading in the browser
- `src/components/`: the parts of the page

## Good to know

- Each game is saved in the browser that is keeping score, not in the container. The container needs no volume or database, and two devices do not share a game.
- There is no login: anyone who can reach the port can open the page, but they only see their own browser's game.
- The Rubik font loads from Google Fonts. Without internet access the page uses the system font.
