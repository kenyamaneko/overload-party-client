# syntax=docker/dockerfile:1
#
# Local / e2e serving image for the React client.
#
# Builds the Vite SPA and serves it with `vite preview`. This image exists so
# overload-party-e2e's docker-compose can bring the client up alongside the
# backend, letting Playwright drive the real UI against the dockerized gateway.
# Production delivery is a CDN — not this image.
FROM node:20-bookworm-slim
WORKDIR /app

# VITE_* are baked at build time. Defaults target the e2e docker-compose gateway
# (published on the host at :9001). The browser running the SPA resolves these on
# the host, so localhost works. Firebase values are dummies: UI E2E uses the
# dev-token auth path, which never calls Firebase.
ARG VITE_API_BASE_URL=http://localhost:9001
ARG VITE_WS_HOST=localhost:9001
ARG VITE_ASSET_BASE_URL=
ARG VITE_APP_VERSION=e2e
ARG VITE_FIREBASE_API_KEY=e2e-dummy
ARG VITE_FIREBASE_AUTH_DOMAIN=overload-party-local.local
ARG VITE_FIREBASE_PROJECT_ID=overload-party-local
ARG VITE_FIREBASE_STORAGE_BUCKET=overload-party-local.local
ARG VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
ARG VITE_FIREBASE_APP_ID=1:000000000000:web:e2e
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_WS_HOST=$VITE_WS_HOST \
    VITE_ASSET_BASE_URL=$VITE_ASSET_BASE_URL \
    VITE_APP_VERSION=$VITE_APP_VERSION \
    VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY \
    VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN \
    VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID \
    VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET \
    VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID \
    VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID

COPY package.json package-lock.json .npmrc ./

# @kenyamaneko/* resolve from a private Cloudsmith registry. If it needs an
# entitlement token, pass it as a BuildKit secret (required=false → builds still
# work against an anonymous-read registry). The token never lands in a layer.
RUN --mount=type=secret,id=CLOUDSMITH_TOKEN,required=false \
    if [ -f /run/secrets/CLOUDSMITH_TOKEN ]; then \
      echo "//npm.cloudsmith.io/keyandnotes/overload-party-npm/:_authToken=$(cat /run/secrets/CLOUDSMITH_TOKEN)" >> .npmrc; \
    fi; \
    npm ci; \
    sed -i '/_authToken/d' .npmrc

COPY . .
RUN npm run build

EXPOSE 5173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "5173"]
