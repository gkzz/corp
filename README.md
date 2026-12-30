# Corp

日本語 | [English](readme.en.md)

Corp は、小規模な事業者向けの Hugo テーマです。事業内容や問い合わせ先を、スマートフォンでも読みやすいサイトにまとめられます。

## 特徴

- トップページに取扱業務、よくある質問、最新のお知らせを掲載できます。
- Markdown で本文を編集し、地図や予約サービスにリンクできます。
- 静的なサイトなので、表示に JavaScript やデータベースは不要です。

## デザイン・デモ一覧

| デザイン | 用途 | `params.design` | デモ | ソースコード |
| --- | --- | --- | --- | --- |
| Office | 士業・事務所 | `office` | [デモを見る](https://corp.gkzz.dev/office/) | [examples/office/](examples/office/) |
| Salon | 美容室 | `salon` | [ローカルで見る](examples/salon/README.md#手元で見る) | [examples/salon/](examples/salon/) |

テーマ名は `corp` です。自分のサイトの `hugo.toml` でデザインを選び、[配色を調整](#配色の調整)できます。

```toml
[params]
design = "office"
```

以前の設定で `design = "grove"` を使っている場合は、`design = "office"` に変更してください。これまでの配色とロゴを引き続き使えます。

[![架空の行政書士事務所のサイト紹介（15秒）](docs/corp-demo-15s.gif)](docs/corp-demo-15s.gif)

## 導入方法

### 必要な環境

[Hugo](https://gohugo.io/installation/)（標準版 0.172.2 で確認）と Git を用意します。以下のどちらかの手順を選んでください。

### デモをベースにサイトを作る（推奨）

Salon を使う場合は、以下のコピー元と設定を [Salon の例](examples/salon/README.md#自分のサイトで使う)に合わせてください。

新しいサイトにテーマを登録し、Office の文章と画像をコピーします。掲載情報はすべて架空のものです。

```sh
hugo new project my-site
cd my-site
git init
git submodule add https://github.com/gkzz/corp themes/corp
cp -R themes/corp/examples/office/content/. content/
cp -R themes/corp/examples/office/assets/. assets/
```

`my-site/hugo.toml` の内容を次の設定で**置き換えます**。デモと同じ表示を確認できるよう、サンプル表記と検索除外の設定を残しています。

```toml
baseURL = "https://example.org/"
title = "福来る行政書士事務所（サンプル）"
defaultContentLanguage = "ja"
hasCJKLanguage = true
disableKinds = ["taxonomy", "term"]
timeZone = "Asia/Tokyo"
theme = "corp"

[params]
design = "office"
description = "見本県七福市の架空の行政書士事務所を題材にした Corp のデモサイトです。"
preview = true
footerNote = "架空の行政書士事務所を題材にしたデモサイトです。掲載画像は生成AIで作成しました。"
privacyPage = "/privacy"
contactPage = "/contact"
```

```sh
hugo server
```

ターミナルに表示された URL を開き、相談室の写真、取扱業務、よくある質問が表示されることを確認します。終了するには Ctrl+C を押します。

### 最小構成からサイトを作る

自分で文章や画像を用意する場合は、[Hugo の Quick start](https://gohugo.io/getting-started/quick-start/) に沿ってテーマだけを追加します。

```sh
hugo new project quickstart
cd quickstart
git init
git submodule add https://github.com/gkzz/corp themes/corp
```

`quickstart/hugo.toml` を次の内容で置き換えます。URL、サイト名、言語は自分のサイトに合わせてください。

```toml
baseURL = "https://example.org/"
title = "サンプル株式会社"
defaultContentLanguage = "ja"
hasCJKLanguage = true
theme = "corp"
```

```sh
hugo server
```

最小構成では、標準のスタイルでサイト名が表示されます。Office デモから始めると、写真や取扱業務、よくある質問も表示されます。

既存サイトでは、サイトのルートで `git submodule add` の行を実行し、既存の設定の最上位に `theme = "corp"` を指定します。

## サイトの編集方法

### ディレクトリ構成

```text
my-site/
├── hugo.toml
├── content/      # ページの文章と設定
├── assets/       # 画像
└── themes/corp/  # Git サブモジュール
```

自分のサイトのファイルを編集します。`themes/corp/` の中はテーマの更新用にそのまま残します。

### 編集するファイルの一覧

| 変更したい内容 | 編集するファイル | 設定・編集箇所 |
| --- | --- | --- |
| サイト名・URL | `hugo.toml` | `title`、`baseURL` |
| デザイン | `hugo.toml` | `params.design` |
| ボタンの色・背景色 | `hugo.toml` | [`[params.corp.colors]`](#配色の調整) |
| メールアドレス | `hugo.toml` | `params.email` |
| トップページの見出し | `content/_index.md` | `headline` |
| よくある質問 | `content/_index.md` | `faqTitle`、`[[faq]]` |
| 事業者紹介 | `content/about.md` | `summary` と本文 |
| 取扱業務 | `content/services.md` | `[[offerings]]` と本文 |
| お問い合わせ | `content/contact.md` | `notice` と本文 |
| プライバシーポリシー | `content/privacy.md` | 本文 |
| 画像 | `assets/` | `content/_index.md` の `heroImage` と `heroAlt` も更新 |
| アクセス | `content/access.md` | 住所、道順、`summary`、地図の説明を更新します。Front Matter の `[params.areaMap]` も設定します |
| ブラウザのアイコン | `assets/favicon.svg` | 正方形の SVG に差し替えます |
| SNS のサムネイル | `content/_index.md` | `heroImage` の中央を 1200 × 630 px に切り抜き、全ページで共有します。代替テキストは `heroAlt` で指定します |

ページの構成はデモによって異なります。[Office の編集例](examples/office/README.md)と [Salon の料金・写真・予約案内の編集例](examples/salon/README.md#編集するファイル)を参照してください。

### 地図の設定

`content/access.md` の Front Matter で、次の設定を編集します。

```toml
[params.areaMap]
center = "35.6812,139.7671"
title = "東京駅周辺の地図"
```

`center` は緯度、経度の順で指定します。緯度は -90 から 90、経度は -180 から 180 の範囲です。`title` は地図の内容を説明する必須項目です。Google マップは、訪問者が「Google マップを表示」を選んだときに読み込まれます。

地図を使わない場合は `[params.areaMap]` と地図の説明を削除してください。Office ではプライバシーポリシーの地図に関する案内も削除します。

### お知らせの追加方法

1. `content/news/_index.md` を作り、冒頭に次の設定を記載します。

   ```toml
   +++
   title = "お知らせ"
   weight = 4
   +++
   ```

2. `content/news/open.md` に記事を書きます。

   ```markdown
   +++
   title = "開業のお知らせ"
   date = 2026-01-15
   +++
   本日よりご相談を受け付けます。
   ```

3. `content/_index.md` がある場合は、先頭の `+++` の直後に `newsPage = "/news"` を追加します。ファイルがない場合は、次の内容で `content/_index.md` を作成します。

   ```toml
   +++
   title = "ホーム"
   newsPage = "/news"
   +++
   ```

トップページには日付の新しい順に最大3件が表示されます。

## 設定リファレンス

### hugo.toml

`baseURL` は末尾に `/` を付けた公開先 URL、`title` はヘッダーやフッターに表示するサイト名です。以下は `[params]` 内に記載します。

| 設定 | 役割 |
| --- | --- |
| `design` | `"office"` または `"salon"` で配色、書体、ロゴ、レイアウトを選択 |
| `description` | ページ固有の説明や要約がない場合の説明文 |
| `contactPage` | メニュー内でボタンにするページのパス |
| `email` | 問い合わせページに表示するアドレス。未設定時は `notice` を表示 |
| `privacyPage` | フッターと問い合わせページからリンクするページのパス |
| `imageBaseURL` | メイン写真と SNS 画像の配信先（例 `https://cdn.example.org/photos/`）。設定する場合は、ビルド先の `img/` の中身をその URL 配下にアップロードしてください |
| `preview` | `true` で検索エンジン向けに `noindex` を出力。アクセス制限はかかりません |
| `footerNote` | 著作権表示に添える注記 |

### 配色の調整

Office と Salon は同じ設定で色を調整できます。自分の `hugo.toml` の末尾に次の例を追加し、変更したい行だけを残してください。省略した色には選択中のデザインの色を使います。

```toml
[params.corp.colors]
primary = "#70452f"    # メニュー内の問い合わせ・予約ボタン
background = "#fffcf7" # ページの背景
surface = "#f4ede4"    # Office の業務紹介、Salon のメイン写真横の背景
```

色は `#RRGGBB` 形式で指定します。ボタンの文字は白なので、背景には濃い色を選んでください。
写真と見出しは `content/_index.md` で変更します。デザインを切り替えてもページの内容は変わりません。

### Front Matter

各 Markdown ファイルの先頭の `+++` で囲んだ部分です。正の `weight` を指定したページがメニューに並びます。

- トップページの `headline` は行ごとの文字列の配列です。省略するとサイト名を表示します。
- `servicesPage` と `aboutPage` は、指定したページからそれぞれ `offerings` と `summary` を読み込みます。
- 問い合わせページには `contact = true` を指定します。

ヘッダーのページは `weight` の小さい順に並びます。デモでは業務・メニューが `1`、事務所・店舗紹介が `2`、アクセスが `3`、問い合わせ・予約が `100` です。お知らせを `4` で追加すると、アクセスの次に表示されます。

### デモと利用者向け設定の違い

| 項目 | リポジトリ内のデモ | 自分のサイト |
| --- | --- | --- |
| テーマの読み込み | Hugo Modules | Git サブモジュール |
| テーマ指定 | `[[module.imports]]` | `theme = "corp"` |
| `go.mod` | 必要 | 不要 |
| `replace` | ローカル開発用 | 不要 |
| `baseURL` | ローカルの `/office/` または `/salon/` | 自分の公開先 URL |
| `params.preview` | `true` | 検索に載せるときは削除 |
| `params.footerNote` | サンプル表記 | 変更または削除 |

各デモは[共通設定](hugo.demo.toml)と、デモごとの `hugo.toml` を組み合わせています。`go.mod` の `replace` は2階層上のテーマを参照します。Git サブモジュールで使う場合は、これらの設定ファイルをコピーせず、導入手順の設定例を使ってください。

## 公開前のチェックリスト

- [ ] `baseURL` を公開先の URL に変更した
- [ ] サイトの説明文（`params.description`）を変更した
- [ ] トップページの `label` を変更または削除した
- [ ] 画像の代替テキスト（`heroAlt`）を変更した
- [ ] サイト名を変更した
- [ ] 事業者情報を変更した
- [ ] アクセスページの住所・道順・`summary` を変更した
- [ ] 地図の座標とタイトルを変更、または地図を削除した
- [ ] 紹介ページとアクセスページの所在地が一致している
- [ ] 外部サービスの利用に合わせてプライバシーポリシーを確認した
- [ ] 問い合わせ先と受付案内を変更した
- [ ] サンプルの文章・画像を差し替えた
- [ ] サンプル用の `footerNote` を削除または変更した
- [ ] 検索結果に掲載する場合は `preview = true` を削除した

サイトのルートで `hugo` を実行し、生成された `public/` の中身を[公開先](https://gohugo.io/host-and-deploy/)に配置します。

## 生成AIの利用について

Office の相談室と Salon の店内の画像は生成AIで作成しました。デモに登場する事業者やスタッフは架空です。Salon には人物の写っていない店内画像だけを掲載しています。

画像の作成方法を伝え、実際の写真との混同を防ぐため、各デモのフッターに生成AIの利用を明記しています。これは以下の資料を参考に、Corp が独自に定めた方針です。

### 参考資料

- [姶良市「生成AIの利用に関する実施手順」第7条第3項第4号「出典の明記」（2ページ）](https://www.city.aira.lg.jp/densan/documents/aipolicy.pdf#page=2)
- [福井県「福井県生成AI利用ガイドライン Ver.3.0」肖像権・パブリシティ権侵害（7ページ）](https://www.pref.fukui.lg.jp/doc/dx-suishin/top_d/fil/guideline_Ver3-0.pdf#page=7)
- [AI時代の知的財産権検討会「中間とりまとめ」AI生成物の表示と来歴管理（37ページ）](https://www.cas.go.jp/jp/seisakukaigi/titeki2/chitekizaisan2024/0528_ai.pdf#page=37)

## テーマの開発

[開発ガイド](development.md)にローカルでのプレビュー、テスト、Hugo Modules の使い方をまとめています。

## ライセンス

[MIT](LICENSE)
