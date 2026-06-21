# syntax=docker/dockerfile:1
#
# React client のローカル / e2e 配信用イメージ。
#
# Vite SPA をビルドし `vite preview` で配信する。overload-party-e2e の
# docker-compose が client を backend と並べて起動し、dockerized gateway に対して
# Playwright が実 UI を駆動できるようにするためのイメージ。本番配信は CDN が担う。
FROM node:20-bookworm-slim
WORKDIR /app

# VITE_* はビルド時に焼き込まれる。デフォルトは e2e docker-compose の gateway
# (ホストの :9001 に publish) を指す。SPA はホストのブラウザで動くため localhost で解決できる。
# Firebase 値はダミー: UI E2E は dev-token 認証経路を使い Firebase を呼ばない。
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

# @kenyamaneko/* は private な Cloudsmith registry から解決する。entitlement token が
# 必要な場合は BuildKit secret で渡す (required=false なので anonymous-read registry なら
# token 無しでもビルドできる)。token はレイヤーに残らない。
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
