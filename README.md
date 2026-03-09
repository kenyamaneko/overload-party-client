# Overload Party Client

クラウドインフラをテーマにした対戦型デジタルカードゲームのフロントエンドクライアント。

## Tech Stack

| カテゴリ | 技術 |
|---------|------|
| Framework | React 18+ (TypeScript) |
| Build | Vite |
| Native Wrapper | Capacitor (iOS / Android) |
| State Management | Zustand / Jotai |
| Animation | Framer Motion |
| Audio | Howler.js |
| Styling | CSS Modules / Tailwind CSS |
| Networking | WebSocket (native API) |
| Auth | Firebase Authentication |
| Testing | Vitest + React Testing Library |

> MVP は React + Capacitor で開発速度を優先する。将来的に演出面で不足があれば Unity への移行を検討。

## Repository Structure

```
overload-party-client/
├── src/
│   ├── components/        # 共通UIコンポーネント
│   ├── features/          # 機能別モジュール
│   │   ├── auth/          # 認証（ログイン/サインアップ）
│   │   ├── battle/        # バトル画面
│   │   ├── card/          # カード一覧・詳細・デッキ編集
│   │   ├── home/          # ホーム画面
│   │   ├── navigation/    # 初回ナビゲーション（ユニ君ストーリー）
│   │   ├── matchmaking/   # マッチング待機
│   │   ├── result/        # バトル結果
│   │   ├── shop/          # ショップ
│   │   └── settings/      # 設定
│   ├── hooks/             # カスタムフック
│   ├── lib/               # ユーティリティ・API クライアント
│   │   ├── api/           # REST API クライアント
│   │   └── ws/            # WebSocket クライアント
│   ├── stores/            # Zustand ストア
│   ├── types/             # 型定義
│   └── assets/            # 静的アセット（アイコン等）
├── public/                # 静的ファイル
├── ios/                   # Capacitor iOS プロジェクト
├── android/               # Capacitor Android プロジェクト
├── capacitor.config.ts
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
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

### Phase 1: プロジェクト基盤

- [x] Vite + React + TypeScript プロジェクトセットアップ
- [x] Capacitor 初期設定（iOS / Android）
- [x] Zustand ストア設計
- [x] WebSocket クライアント実装
- [ ] Firebase Authentication 連携（後回し — Dev Auth で代替中）
- [x] ルーティング設定（React Router）
- [x] 基本的なサーバー状態同期確認

### Phase 2: 認証・導入フロー

- [x] スプラッシュ画面（ヘルスチェック / バージョンチェック）
- [x] メンテナンス画面 / 強制アップデート画面
- [x] タイトル画面
- [x] ログイン / サインアップ画面（Dev Auth — Firebase Auth は後回し）
- [x] 初回ナビゲーションストーリー（ユニ君導入 → 名前入力 → 陣営選択 → 動機選択）
- [x] パスワードリセット画面（プレースホルダー — Firebase Auth は後回し）

### Phase 3: ホーム・カード管理

- [x] ホーム画面（プレイヤー情報、レベル/EXP表示、お知らせ）
- [x] カード一覧画面（フィルター / ソート）
- [x] カード詳細画面
- [x] デッキ一覧画面
- [x] デッキ編集画面（カードプール + デッキ構成 + バリデーション）

### Phase 4: バトルUI

- [x] バトルTOP画面（PvP / NPC / 観戦 モード選択）
- [x] デッキ選択画面（バトル前）
- [x] マッチング待機画面
- [x] バトルフィールド画面
  - [x] フィールドレイアウト（フロントエンド3枠 + バックエンド3枠 + サポート）
  - [x] 手札表示・カードプレイ操作
  - [x] Budget / DV / フェーズ HUD
  - [x] スタンプパレット
- [x] バトル結果画面（勝敗 / EXP獲得アニメーション）

### Phase 5: ショップ・設定

- [x] ショップ画面（プレミアム / カードセット / コレクション / スタンプ）
- [x] Capacitor IAP 連携（スタブ — 実IAP設定は後日）
- [x] 設定画面
- [x] ルールブック画面

### Phase 6: 演出・Polish

- [x] カードプレイ / 攻撃 / 破壊アニメーション（Framer Motion）
- [x] レベルアップ演出
- [x] BGM / SE 実装（Howler.js）
- [x] アセット配信連携（Service Worker キャッシュ）
- [x] パフォーマンス最適化（React.lazy + コード分割）
- [ ] チュートリアル
- [ ] ベータテスト
- [ ] 本番リリース
