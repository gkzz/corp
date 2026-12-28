# Office

架空の行政書士事務所を例に、取扱業務、事務所紹介、よくある質問、ご相談窓口をまとめたデモです。掲載内容と料金はサンプルです。相談室の画像は生成AIで作成しました。

- 自分のサイトを作る場合は [Corp の導入方法](../../README.md#導入方法) または [Installation](../../readme.en.md#installation) を参照してください。
- テーマを開発する場合は [開発ガイド](../../development.md) に従い、リポジトリのルートからプレビューを起動します。ローカル URL は <http://localhost:1313/office/> です。

## ファイルの関係

配色は自分の `hugo.toml` で変更できます。[Salon と共通の配色設定](../../README.md#配色の調整)を参照してください。

[設定ファイル](hugo.toml) の `design = "office"` が Office の配色とロゴを選びます。テーマの読み込みには [go.mod](go.mod) のローカル参照を使います。

[トップページ](content/_index.md) は次のファイルから情報を読み込みます。

| 設定 | 参照先 | 表示される内容 |
| --- | --- | --- |
| `heroImage` | [assets/office.png](assets/office.png) | 画面幅に応じて切り替わる相談室の写真 |
| `servicesPage` | [content/services.md](content/services.md) | `[[offerings]]` ごとの業務名と説明 |
| `aboutPage` | [content/about.md](content/about.md) | `summary` の紹介文 |

[ご相談](content/contact.md) ではメールアドレスの代わりに受付停止の案内を表示しています。受付を始めるときは `hugo.toml` の `[params]` に `email` を設定し、本文と[プライバシーポリシー](content/privacy.md)も変更してください。

## 編集例

### 写真を変更する

`assets/reception.jpg` を用意し、`content/_index.md` の既存の2行を変更します。代替テキストは写真の内容に合わせてください。

```toml
heroImage = "reception.jpg"
heroAlt = "事務所の入口にある受付カウンター"
```

### よくある質問を追加する

`content/_index.md` の最後の `[[faq]]` の後、閉じる `+++` の前に次のように追記します。

```toml
[[faq]]
question = "相談は予約制ですか？"
answer = "ご希望の日時をメールでお知らせください。"
```
