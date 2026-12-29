# Farkle scorecard

The whole app is `index.html`: plain HTML, CSS and JavaScript, with no build step. The container serves it with nginx.

## Run it

With Docker Compose:

    docker compose up -d --build

Or with plain Docker:

    docker build -t farkle-scorecard .
    docker run -d --name farkle -p 8080:80 --restart unless-stopped farkle-scorecard

Open http://localhost:8080, or `http://<server address>:8080` from another device on your network.
To use another port, change the `8080` on the left of `8080:80`.

After editing `index.html`, run the build command again.

## Good to know

- Each game is saved in the browser that is keeping score, not in the container. The container needs no volume or database, and two devices do not share a game.
- There is no login: anyone who can reach the port can open the page, but they only see their own browser's game.
- The Rubik font loads from Google Fonts. Without internet access the page uses the system font.
