# Overload Party Client

クラウドインフラをテーマにした対戦型デジタルカードゲームのフロントエンドクライアント。

## Tech Stack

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

> MVP は React + Capacitor で開発速度を優先する。将来的に演出面で不足があれば Unity への移行を検討。

## Repository Structure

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

## Related Repositories

- **Server**: [overload-party-server](https://github.com/kenyamaneko/overload-party-server)

## Setup

```bash
# 依存インストール
npm install

# 開発サーバー起動
npm run dev

# iOS ビルド
npx cap sync ios
npx cap open ios

# Android ビルド
npx cap sync android
npx cap open android
```

## Development

### サーバー起動

```bash
cd ../overload-party-server
go run cmd/server/main.go
```

### WebSocket接続先

| 環境 | URL |
|------|-----|
| ローカル | `ws://localhost:8080/ws/game` |
| 開発 | `wss://dev.overload-party.example.com/ws/game` |

### 主要コマンド

| コマンド | 説明 |
|---------|------|
| `npm run dev` | Vite 開発サーバー起動 |
| `npm run build` | プロダクションビルド |
| `npm run preview` | ビルド結果のプレビュー |
| `npm run test` | テスト実行 |
| `npm run lint` | ESLint 実行 |
| `npx cap sync` | Capacitor ネイティブプロジェクトの同期 |

---

## Frontend Roadmap

- [ ] Firebase Authentication 連携（Dev Auth → Firebase Auth 移行）
- [ ] チュートリアル
- [ ] ベータテスト
- [ ] 本番リリース
