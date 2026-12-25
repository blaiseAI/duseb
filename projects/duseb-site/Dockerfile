FROM node:24-alpine AS build
WORKDIR /site
COPY package.json build.mjs ./
COPY src/ ./src/
COPY test/ ./test/
RUN npm test && npm run build

# Coolify terminates TLS. Expose only the internal HTTP listener.
FROM alpine:3
COPY --from=caddy:2-alpine /usr/bin/caddy /usr/bin/caddy
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /site/out/ /srv/
WORKDIR /srv
ENV XDG_DATA_HOME=/tmp/data XDG_CONFIG_HOME=/tmp/config
USER 65534:65534
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
