# Salon

2席の美容室「福来る」を想定したデモです。店舗、スタッフ、価格は架空です。店内の画像は生成AIで作成しました。

## 手元で見る

[開発環境](../../development.md)を準備し、Corp のルートで `mise run dev:salon` を実行します。<http://localhost:1313/salon/> を開いてください。

## 自分のサイトで使う

[導入方法](../../README.md#導入方法)の推奨手順で、コピー元を `examples/office/` から `examples/salon/` に変更します。
サイトの `hugo.toml` には次の設定を使います。

```toml
baseURL = "https://example.org/"
title = "福来る"
defaultContentLanguage = "ja"
hasCJKLanguage = true
disableKinds = ["taxonomy", "term"]
timeZone = "Asia/Tokyo"
theme = "corp"

[params]
design = "salon"
description = "見本県七福市にある架空の美容室「福来る」のデモサイトです。メニューと料金、スタイリスト、営業時間をご案内します。"
preview = true
footerNote = "架空の美容室のデモです。店内の画像は生成AIで作成しました。予約は受け付けていません。"
contactPage = "/reserve"
```

## 編集するファイル

配色は自分の `hugo.toml` で変更できます。[Office と共通の配色設定](../../README.md#配色の調整)を参照してください。

| 変更する内容 | ファイル | 編集箇所 |
| --- | --- | --- |
| 見出しと店内画像 | [content/_index.md](content/_index.md) | `headline`、`heroImage`、`heroAlt` |
| 施術名、料金、所要時間 | [content/menu.md](content/menu.md) | 各 `[[offerings]]` の `title`、`price`、`text` |
| 店内写真と紹介文 | [content/studio.md](content/studio.md) | `studioImage`、`studioAlt`、`summary` |
| スタイリスト、営業時間、所在地 | [content/studio.md](content/studio.md) | 本文 |
| 予約方法 | [content/reserve.md](content/reserve.md) | 本文と `notice` |

料金を変更すると、トップページとメニューの両方に反映されます。写真は `assets/` に置きます。

デモには予約機能がありません。公開前に予約方法を実際の案内に書き換えてください。メールで受け付ける場合は `[params]` に `email` を設定すると、`notice` の代わりにメールリンクが表示されます。
