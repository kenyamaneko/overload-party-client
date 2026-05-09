# Overload Party Client

クラウドインフラをテーマにした対戦型デジタルカードゲームのフロントエンドクライアント。

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| Framework | React 19 (TypeScript 5.9) |
| Build | Vite 7.3 |
| Native Wrapper | Capacitor 8 (iOS / Android) |
| State Management | Zustand 5 |
| Routing | React Router 6 |
| Animation | Framer Motion 12 |
| Audio | Howler.js |
| Styling | Tailwind CSS 4.2 |
| i18n | react-i18next (ja / en) |
| Networking | WebSocket (native API) + REST |
| Auth | Firebase Authentication（Dev Auth で代替中） |
| Testing | Vitest + React Testing Library |

## リポジトリ構成

```
overload-party-client/
├── src/
│   ├── components/        # 共通UIコンポーネント
│   ├── contexts/          # React Context プロバイダ
│   ├── features/          # 機能別モジュール
│   │   ├── auth/          # 認証（ログイン/サインアップ）
│   │   ├── battle/        # バトル画面
│   │   ├── card/          # カード一覧・詳細・デッキ編集
│   │   ├── home/          # ホーム画面
│   │   ├── matchmaking/   # マッチング待機
│   │   ├── navigation/    # 初回ナビゲーション（カフカストーリー）
│   │   ├── result/        # バトル結果
│   │   ├── settings/      # 設定
│   │   ├── shop/          # ショップ
│   │   └── story/         # ストーリーエンジン（ADV形式VNプレイヤー）
│   ├── generated/         # 自動生成ファイル（constants.ts 等）
│   ├── hooks/             # カスタムフック
│   ├── i18n/              # 多言語対応（ja / en, 11 namespaces）
│   ├── lib/               # ユーティリティ・API クライアント
│   │   ├── api/           # REST API クライアント
│   │   ├── assets/        # アセットURL管理
│   │   ├── audio/         # BGM / SE 管理（Howler.js）
│   │   ├── auth/          # 認証ヘルパー（Dev Auth）
│   │   ├── battle/        # バトルユーティリティ
│   │   ├── firebase/      # Firebase 初期設定
│   │   ├── iap/           # アプリ内課金
│   │   └── ws/            # WebSocket クライアント
│   ├── stores/            # Zustand ストア（14個）
│   ├── types/             # 型定義
│   └── assets/            # 静的アセット（アイコン等）
├── public/                # 静的ファイル（sw.js 含む）
├── ios/                   # Capacitor iOS プロジェクト
├── android/               # Capacitor Android プロジェクト
├── capacitor.config.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 通信先

クライアントは Gateway (port 9001) のみと通信する。他サービスはすべて Gateway 経由。

## セットアップ

`@kenyamaneko/*` 名前空間の npm パッケージは Cloudsmith (`keyandnotes/overload-party-npm`) から取得する。
ローカルでは個人 entitlement token を `~/.npmrc` に登録する（リポ直下 `.npmrc` には書かない）。

```bash
# 1. Cloudsmith Web UI (https://cloudsmith.io) で keyandnotes org の
#    overload-party-npm リポ向けに個人 entitlement token を発行する。
# 2. ~/.npmrc に Cloudsmith の auth token を追記する:
#    //npm.cloudsmith.io/keyandnotes/overload-party-npm/:_authToken=YOUR_CLOUDSMITH_TOKEN

# 依存インストール
npm install

# 環境変数ファイル作成
cp .env.example .env.local
# VITE_WS_HOST / VITE_API_BASE_URL をローカル gateway に合わせる

# 開発サーバー起動
npm run dev

# iOS ビルド
npx cap sync ios
npx cap open ios

# Android ビルド
npx cap sync android
npx cap open android
```

## 開発

### Gateway 起動

```bash
cd ../overload-party-gateway
make run
```

### 接続先

| 環境 | REST | WebSocket |
|------|------|-----------|
| ローカル | `http://localhost:9001` | `ws://localhost:9001/ws` |
| 開発 | `https://overloadparty-dev.keyandnotes.com` | `wss://overloadparty-dev.keyandnotes.com/ws` |

### 主要コマンド

| コマンド | 説明 |
|---------|------|
| `npm run dev` | Vite 開発サーバー起動 |
| `npm run build` | プロダクションビルド |
| `npm run preview` | ビルド結果のプレビュー |
| `npm run test` | テスト実行 |
| `npm run lint` | ESLint 実行 |
| `npx cap sync` | Capacitor ネイティブプロジェクトの同期 |

