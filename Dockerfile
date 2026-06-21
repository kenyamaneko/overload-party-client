# syntax=docker/dockerfile:1
#
# overload-party-e2e の docker-compose が client を backend と並べて起動し、
# dockerized gateway に対して Playwright が実 UI を駆動するための配信イメージ。
# 本番配信は CDN が担うため、これはローカル / e2e 専用。
FROM node:20-bookworm-slim
WORKDIR /app

# VITE_* は Vite がビルド時に SPA へ焼き込むため build ARG として与える。デフォルトは
# e2e docker-compose の gateway (ホスト :9001) を指す。SPA はホストのブラウザで動くため
# localhost で解決でき、Firebase 値がダミーで済むのは UI E2E が dev-token 認証経路を使い
# Firebase を呼ばないため。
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

# private な Cloudsmith (@kenyamaneko/*) が entitlement token を要する場合に備え
# BuildKit secret で渡す。required=false なので anonymous-read なら token 無しでもビルド
# でき、token はレイヤーに残らない。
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
