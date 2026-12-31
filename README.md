# overload-party-client

## 概要

カードゲーム Overload Party のフロントエンドクライアント。

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React, TypeScript |
| モバイル | Capacitor |
| スタイル | Tailwind CSS |
| 状態管理 | Zustand |
| ルーティング | React Router |
| アニメーション | Framer Motion |
| 音声処理 | Howler.js |
| 多言語対応 | react-i18next |
| 通信 | REST, WebSocket |
| 認証 | Firebase Authentication |
| テスト | Vitest, React Testing Library |
| 開発ツール | Vite |

## テストケースカタログ

[テスト名から自動生成した、テスト済みの振る舞いの一覧](https://kenyamaneko.github.io/overload-party-client/)

## アーキテクチャ

クライアントは Gateway (port 9001) のみと通信する。他サービスはすべて Gateway 経由。

## ライセンス

[MIT License](LICENSE)
