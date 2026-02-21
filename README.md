# Overload Party Client

クラウドインフラをテーマにした対戦型デジタルカードゲームの Unity クライアント。

## Repository Structure

```
overload-party-client/    ← Unity project root
├── Assets/
│   ├── Scripts/
│   │   ├── Network/     # WebSocket通信
│   │   ├── Game/        # ゲームロジック
│   │   ├── UI/          # UI管理
│   │   └── Models/      # データモデル
│   ├── Scenes/          # シーン
│   ├── Prefabs/         # プレハブ
│   └── Resources/       # リソース
├── Packages/
└── ProjectSettings/
```

## Related Repositories

- **Server**: [overload-party-server](https://github.com/kenyamaneko/overload-party-server)

## Tech Stack

- **Engine**: Unity 2022.3 LTS
- **Language**: C#
- **Networking**: NativeWebSocket
- **Backend**: `ws://localhost:8080/ws/game`

## Setup

1. Unity Hub で Unity 2022.3 LTS をインストール
2. このリポジトリをクローン
3. Unity Hub → Open Project → このディレクトリを選択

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
