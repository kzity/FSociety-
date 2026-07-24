# FSociety

A dark, privacy-focused DuckDuckGo search and sanitized Tor reader built for Docker and Render. The name is meme-inspired; this project is not affiliated with any television series, studio, or privacy service.

FSociety is intentionally a **search-and-reader proxy**, not an unrestricted open relay. Search requests leave through Tor, while opened pages are stripped of remote JavaScript, cookies, forms, embeds, and original styling.

## Features

- DuckDuckGo HTML and Lite search through a local Tor client
- SOCKS5 hostname resolution and per-request Tor stream isolation
- Sanitized reader for ordinary HTTP and HTTPS pages
- Proxied page images so the browser does not contact target sites directly
- Direct IP, internal hostname, unusual port, and `.exit` target blocking
- Request, response-size, redirect, and rate limits
- No application search-history database
- Docker image and Render Blueprint included
- GitHub Actions checks JavaScript and builds the container on every push

## Privacy model

FSociety reduces direct exposure, but a hosted service cannot promise complete anonymity. Render terminates inbound HTTPS and can observe connection metadata. DuckDuckGo and destination websites see a Tor exit address. Platform logs and network metadata are outside this application's control.

Interactive sites, account logins, video streaming, downloads, JavaScript applications, raw TCP forwarding, and CONNECT tunnelling are intentionally unsupported.

## Create the GitHub repository

Extract this project, open a terminal in the `fsociety-proxy` folder, then run:

```bash
git init
git add .
git commit -m "Initial FSociety release"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fsociety-proxy.git
git push -u origin main
```

Before publishing, replace `OWNER` in `.github/ISSUE_TEMPLATE/config.yml` with your GitHub username or organisation.

GitHub Pages cannot run FSociety because Pages only serves static files. The repository is designed to stay on GitHub while the Docker web service runs on Render.

## Deploy from GitHub to Render

1. Push the repository to GitHub.
2. Open the Render Dashboard.
3. Select **New → Blueprint**.
4. Connect the `fsociety-proxy` repository.
5. Render reads `render.yaml`, builds the Dockerfile, starts Tor, then starts Node.js.
6. Confirm the deployment health endpoint returns HTTP 200 at `/health`.

Every push to `main` triggers Render auto-deploy after the repository is connected.

## Run locally with Docker

```bash
docker build -t fsociety-proxy .
docker run --rm -p 10000:10000 fsociety-proxy
```

Open `http://localhost:10000`.

## Run Node.js locally

A Tor SOCKS client must already be listening on `127.0.0.1:9050`.

```bash
cp .env.example .env
npm install
npm run check
npm start
```

## Environment variables

| Variable | Default | Purpose |
|---|---:|---|
| `PORT` | `10000` | HTTP listening port |
| `APP_NAME` | `FSociety` | Display name used by reader pages |
| `TOR_HOST` | `127.0.0.1` | Tor SOCKS host |
| `TOR_PORT` | `9050` | Tor SOCKS port |
| `REQUEST_TIMEOUT_MS` | `22000` | Remote request timeout |
| `MAX_HTML_BYTES` | `3000000` | Maximum HTML response size |
| `MAX_IMAGE_BYTES` | `8000000` | Maximum image response size |
| `RATE_LIMIT_MAX` | `90` | Requests per 10-minute window |

## Repository checks

```bash
npm install
npm run check
docker build -t fsociety-proxy:check .
```

The included GitHub Actions workflow repeats these checks for pushes and pull requests.

## Keep these protections

Do not remove SSRF validation, redirect checks, rate limits, content-size limits, HTML sanitization, or Tor-only outbound routing. Avoid adding unrestricted file proxying, raw sockets, or CONNECT support; those changes would turn a private reader into an easily abused public relay.

See [SECURITY.md](SECURITY.md) before operating a public deployment.
