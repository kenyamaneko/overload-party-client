# Overload Party Client

カードゲーム Overload Party のフロントエンドクライアント。gateway サービスのみと通信する。

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フレームワーク | React 19 (TypeScript 5.9) |
| ビルド | Vite 7.3 |
| ネイティブラッパー | Capacitor 8 (iOS / Android) |
| 状態管理 | Zustand 5 |
| ルーティング | React Router 6 |
| アニメーション | Framer Motion 12 |
| オーディオ | Howler.js |
| スタイリング | Tailwind CSS 4.2 |
| 多言語対応 | react-i18next (ja / en) |
| 同期通信 | REST |
| 非同期通信 | WebSocket (native API) |
| 認証 | Firebase Authentication（開発時は Dev Auth を使用） |
| テスト | Vitest + React Testing Library |

クライアントは Gateway (port 9001) のみと通信する。他サービスはすべて Gateway 経由。

## ドキュメント

| ドキュメント | 内容 |
|---|---|
| [セットアップ](docs/SETUP.md) | リポジトリ構成・ローカル開発環境の起動手順・開発コマンド |
| [UI設計](docs/UI_DESIGN.md) | 画面遷移図・画面一覧 |
| [ADR](https://github.com/kenyamaneko/overload-party-common/tree/main/docs/adr)（commonリポジトリ） | 設計判断の背景・理由・結果 |
| [システム構成図](https://github.com/kenyamaneko/overload-party-common#システム構成図)（commonリポジトリ） | Overload Party 全体の構成図 |
| [テスト観点カタログ](https://kenyamaneko.github.io/overload-party-client/) | テスト名から自動生成した、テスト済みの観点一覧 |
