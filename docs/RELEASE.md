# ストアリリース手順

iOS / Android アプリを検証配布 → 審査 → 本番公開の順で配布する手順。配布するビルドは本番バックエンドに接続する構成で作り、検証配布と審査提出は同一の構成にする (検証したものをそのまま審査に出すため)。

## 前提

- App Store Connect / Google Play Console にアプリ (`com.overloadparty.client`) が登録済みで、署名 (iOS の証明書・プロビジョニングプロファイル / Android の upload keystore) を利用できること
- 本番向けのビルド変数 (`VITE_API_BASE_URL` / `VITE_WS_HOST` / `VITE_FIREBASE_*` の本番値) を `.env.production` に用意済みであること

## バージョンの確定

1. `package.json` の `version` を、共通ルール (keyandnotes-rules の principles「バージョニング」) の基準で上げる
2. iOS (Xcode の Version / Build) と Android (`android/app/build.gradle` の `versionName` / `versionCode`) を同じバージョンに揃え、ビルド番号を前回配布より増やす

## ビルド

```
npm ci
npm run build
npx cap sync
```

`npm run build` は production モードでビルドされ、`.env.production` の値が使われる。

## 検証配布

### iOS (TestFlight)

1. `npx cap open ios` で Xcode を開き、実機向けに Archive する
2. App Store Connect にアップロードし、TestFlight の内部テストに配布する

### Android (Play 内部テスト)

1. 署名付き App Bundle を作る

```
cd android && ./gradlew bundleRelease
```

2. Play Console の内部テストに `android/app/build/outputs/bundle/release/app-release.aab` をアップロードする

## 検証

検証配布から実機にインストールし、本番バックエンドに対してログインからホーム表示・対戦開始までの主要動線を確認する。

## 審査申請と公開

1. 検証したビルドをそのまま審査に提出する (App Store / Google Play)
2. 審査通過後、段階的公開で配布を開始する (Play の段階的公開 / App Store のバージョンの段階的リリース)。公開後は Slack の `#overload-party-alerts` の発報とストアのクラッシュレポートを確認しながら公開割合を引き上げる
3. 公開したバージョンに対応する commit にタグ `vX.Y.Z` を打つ
