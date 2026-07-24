FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends tor tini gosu netcat-openbsd ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY server.js ./
COPY public ./public
COPY torrc /etc/tor/torrc
COPY start.sh ./start.sh

RUN chmod 755 /app/start.sh \
  && chown -R node:node /app \
  && mkdir -p /tmp/tor-data \
  && chown -R debian-tor:debian-tor /tmp/tor-data

ENV NODE_ENV=production
ENV PORT=10000
EXPOSE 10000

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/app/start.sh"]
