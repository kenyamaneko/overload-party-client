# Overload Party - UI デザイン設計書

関連ドキュメント: 画面詳細設計は `common/docs/notes/ui_screen_details.md` を参照

---

## 目次

1. [画面遷移図](#1-画面遷移図-screen-flow)
2. [画面一覧](#2-画面一覧)

---

## 1. 画面遷移図 (Screen Flow)

```mermaid
stateDiagram-v2
    [*] --> Splash

    Splash --> Title: 自動遷移
    Splash --> Maintenance: メンテナンス中
    Splash --> ForceUpdate: 要アップデート

    state Title {
        [*] --> TitleTop
        TitleTop --> LoginMenu: タップ（未ログイン）
        TitleTop --> Home: タップ（ログイン済）
        LoginMenu --> SignUp: 新規登録
        LoginMenu --> PasswordReset: パスワードを忘れた
    }

    SignUp --> NavigationStory: 登録完了（初回のみ）

    state NavigationStory {
        [*] --> UniIntro: カフカ登場
        UniIntro --> NameInput: 名前を聞く
        NameInput --> FactionSelect: 陣営選択へ
        FactionSelect --> MotivationSelect: 動機を聞く
    }

    MotivationSelect --> Home: ゲーム開始
    LoginMenu --> Home: ログイン成功（既存ユーザー）

    state Home {
        [*] --> Dashboard
        Dashboard --> BattleTop: バトル
        Dashboard --> CardTop: カード
        Dashboard --> RuleTop: ルール
        Dashboard --> Shop: ショップ
        Dashboard --> Settings: 設定
    }

    state BattleTop {
        [*] --> BattleModeSelect
        BattleModeSelect --> PvPMenu: PvP
        BattleModeSelect --> NPCMenu: NPC
        BattleModeSelect --> SpectateMenu: 観戦

        PvPMenu --> DeckSelectPvP: モード選択後
        NPCMenu --> DeckSelectNPC: 相手選択後
        SpectateMenu --> Spectating: 観戦開始
    }

    DeckSelectPvP --> Matchmaking: デッキ確定
    DeckSelectNPC --> InGame: デッキ確定

    state Matchmaking {
        [*] --> Finding
        Finding --> MatchFound: マッチ成立
        Finding --> BattleModeSelect: キャンセル
    }

    MatchFound --> InGame: ゲーム開始

    state InGame {
        [*] --> MainPhase
        MainPhase --> BattlePhase
        BattlePhase --> EndPhase
        EndPhase --> MainPhase: Next Turn

        MainPhase --> GameEnd: 勝敗決定
        BattlePhase --> GameEnd: 勝敗決定
        EndPhase --> GameEnd: 勝敗決定
    }

    GameEnd --> Result: リザルト表示
    Result --> Home: ホームへ戻る
    Result --> Matchmaking: 再戦（PvPフリーのみ）

    state CardTop {
        [*] --> CardMenu
        CardMenu --> DeckList: デッキ選択
        CardMenu --> CardCollection: カード一覧

        DeckList --> DeckEditor: デッキ選択
        DeckEditor --> DeckList: 保存/キャンセル

        CardCollection --> CardDetail: カードタップ
        CardDetail --> CardCollection: 戻る
    }

    state Shop {
        [*] --> ShopTop
        ShopTop --> PurchaseConfirm: 商品選択
        PurchaseConfirm --> ShopTop: 完了/キャンセル
    }
```

---

## 2. 画面一覧

| # | 画面名 | 画面ID | 備考 |
|---|--------|--------|------|
| 0 | スプラッシュ画面 | Splash | バージョンチェック・メンテ判定 |
| 0a | メンテナンス画面 | Maintenance | メンテナンス中の告知 |
| 0b | 強制アップデート画面 | ForceUpdate | ストアへ誘導 |
| 1 | タイトル画面 | Title | ログイン/サインアップ |
| 2 | サインアップ画面 | SignUp | 新規ユーザー登録 |
| 3 | パスワードリセット画面 | PasswordReset | メールアドレス入力 |
| 4 | ナビゲーションストーリー | NavigationStory | 初回ログイン時（カフカ導入 → 名前入力 → 陣営選択 → 動機選択） |
| 5 | ホーム画面（TOP） | Home | メインハブ |
| 6 | バトルTOP画面 | BattleTop | PvP/NPC/観戦 |
| 7 | デッキ選択画面（バトル前） | DeckSelect | バトル前のデッキ選択 |
| 8 | マッチング待機画面 | Matchmaking | PvPマッチング中 |
| 9 | バトルフィールド画面 | InGame | ゲーム本体 |
| 11 | バトル結果画面 | Result | 勝敗・報酬・リプレイ |
| 12 | カードTOP画面 | CardTop | デッキ/カード一覧 |
| 13 | デッキ一覧画面 | DeckList | 作成済みデッキ |
| 14 | デッキ編集画面 | DeckEditor | デッキの作成・編集 |
| 15 | カード一覧画面 | CardCollection | 全カード閲覧 |
| 16 | カード詳細画面 | CardDetail | カード情報の拡大表示 |
| 17 | ルールTOP画面 | RuleTop | ルールブック/チュートリアル |
| 18 | ショップ画面 | Shop | 課金・購入 |
| 19 | 設定画面 | Settings | アカウント・環境設定 |
