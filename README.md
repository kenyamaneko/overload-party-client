# Overload Party Client

クラウドインフラをテーマにした対戦型デジタルカードゲームのフロントエンドクライアント。

[テスト観点カタログ](https://kenyamaneko.github.io/overload-party-client/): テスト名から生成した、テスト済みの観点の一覧。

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
| Auth | Firebase Authentication（開発時は Dev Auth を使用） |
| Testing | Vitest + React Testing Library |

クライアントは Gateway (port 9001) のみと通信する。他サービスはすべて Gateway 経由。

リポジトリ構成・セットアップ・開発コマンドは [docs/SETUP.md](docs/SETUP.md) を参照。
