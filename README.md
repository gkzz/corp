# Corp

日本語 | [English](readme.en.md)

Corp は、専任の IT 担当者がいない小規模な事業者向けの Hugo テーマです。会社紹介、事業内容、お知らせ、問い合わせ先を、スマートフォンからも読みやすい静的サイトにまとめられます。

[デモを見る](#デモ) · [自分のサイトに導入する](#導入方法) · [テーマを開発する](#開発手順)

## 設計方針

サイトは、所在地や営業時間、サービス、連絡先をいつでも確認できる名刺のような役割を担います。臨時休業やキャンペーン、最近の仕事は、事業者が普段使っている SNS で発信できます。

- 共通のレイアウト、CSS、翻訳はテーマ側で管理します。各サイトには、設定を TOML、本文を Markdown で書き、画像もそのサイトに置きます。
- SNS、地図、予約サービスにはリンクで案内します。埋め込みフィードや個人情報を収集するフォームは設けていません。
- 小さな画面でもナビゲーションが見える構成です。システムフォントとローカルの CSS を使い、表示に JavaScript や外部の CSS フレームワークは必要ありません。
- 独自ドメインで静的ファイルを HTTPS 配信できます。CMS やデータベースは不要です。

## デモ

[開発手順](#開発手順)に沿って `mise run dev` を実行し、<http://localhost:1313/demo-1/> を開くと、[架空の行政書士事務所のデモ](examples/demo-1/)を確認できます。掲載している事務所情報はサンプルです。このリポジトリの CI はビルドと検証までを行います。

[デモの設定](examples/demo-1/hugo.toml)を流用する場合は、公開前に本文と `params.footerNote` を差し替え、`baseURL` を公開先に合わせてください。検索エンジンへの登録を許可する場合は、`noindex` を出力する `params.preview = true` も削除します。

### デモ画像の配信

相談室の画像は生成AIで作成しました。Hugo が幅640pxと1280pxの WebP を生成し、通常はサイト内から読み込みます。

外部ストレージから配信する場合は、次の例のように画像の公開先を指定します。

```bash
HUGO_PARAMS_IMAGEBASEURL=https://assets.gkzz.dev/img/corp/demo-1 mise run build
```

このコマンドは画像をアップロードしません。サイトの公開前に、`examples/demo-1/public/img/` の WebP を指定した公開 URL に対応する場所へ同じファイル名で配置してください。ローカル配信に戻すには `mise run build` を実行します。

## 導入方法

Hugo Extended と Go を用意し、**自分の Hugo サイトのルート**で作業します。ドメイン、ホスティング先、デプロイ用の認証情報もそのプロジェクトで管理します。

まだ `go.mod` がなければ、`example.org/site` を自分のモジュールパスに置き換えて初期化します。

```sh
hugo mod init example.org/site
```

`hugo.toml` にテーマの読み込み設定を追加します。URL とサイト名は自分のものに置き換えてください。

```toml
baseURL = "https://example.org/"
title = "サンプル株式会社"
defaultContentLanguage = "ja"
hasCJKLanguage = true

[[module.imports]]
path = "github.com/gkzz/corp"
```

テーマを取得し、プレビューを起動します。

```sh
hugo mod get github.com/gkzz/corp
hugo server
```

[デモの go.mod](examples/demo-1/go.mod) にある `replace` は、開発中のテーマをローカルで読み込むための設定です。自分のサイトには追加する必要はありません。

## サイトの設定

トップページの見出しには、初期設定でサイト名が表示されます。見出しを変えたり、事業内容や会社紹介を載せたりするには、`content/_index.md` の冒頭に設定を追加します。

```toml
+++
label = "サンプル株式会社"
headline = ["技術で、", "仕事を軽やかに。"]
servicesPage = "/services"
aboutPage = "/about"
+++
```

ページの指定は任意です。トップページには[取扱業務](examples/demo-1/content/services.md)の `offerings` と[事務所紹介](examples/demo-1/content/about.md)の `summary` が表示されます。

ナビゲーションに載せるページには正の `weight` を設定します。並び順にかかわらず、`params.contactPage` に指定したページだけがナビゲーション内でボタンとして表示されます。

[ご相談](examples/demo-1/content/contact.md)とプライバシーポリシーのページを用意したら、`hugo.toml` にリンク先とメールアドレスを設定します。
すでに `[params]` がある場合は、見出しを重ねず、既存のセクションで各項目を追加・更新してください。

```toml
[params]
contactPage = "/contact"
privacyPage = "/privacy"
email = "hello@example.org"
```

`contact = true` のページにはメールアドレスが表示されます。未設定の場合はページの `notice` が表示されます。`privacyPage` へのリンクはフッターと問い合わせページに表示されます。

本文へ移動するスキップリンクとナビゲーションのラベルには、[日本語](i18n/ja.toml)と[英語](i18n/en.toml)の翻訳があります。翻訳を追加・変更するには、サイト側の `i18n/<言語コード>.toml` に `skipToContent` と `mainNavigation` を定義します。

### お知らせ

`content/_index.md` に `newsPage = "/news"` を追加すると、最新の3件がトップページに表示されます。デモにはお知らせがないため、利用する場合は `content/news/` に記事を用意します。

- トップページから外すには、`newsPage` を削除します。
- 過去記事の URL を残してナビゲーションからも外すには、さらに `content/news/_index.md` の `weight` を削除します。
- 公開を終了するには、`newsPage` を削除し、`content/news/` をサイトの外に移します。空の出力先にビルドしたサイトを公開し、公開先に残っている古いお知らせのページも削除します。

## 開発手順

[mise](https://mise.jdx.dev/) を用意し、**このリポジトリのルート**で実行します。プレビューは Ctrl+C で終了できます。テストの前に Docker を起動してください。

```sh
mise install
mise run dev
mise run build
mise run test
```

- `mise install` で [mise.toml](mise.toml) に指定した Hugo Extended と Go を導入します。
- `mise run dev` で [デモ](http://localhost:1313/demo-1/)をプレビューします。
- `mise run build` は Hugo Extended を確認し、デモを `examples/demo-1/public/` に生成します。警告が出た場合も失敗します。プレビューとビルドに Node.js、pnpm、Docker は不要です。
- `mise run test` はテスト依存関係を自動で準備し、デモと[英語の検証用サイト](tests/fixtures/consumer/)をビルドして全テストを実行します。英語のサイトでは、Hugo Modules 経由でテーマを利用したときの既定値や、デモの設定が混入していないことを確認します。

[Site ワークフロー](.github/workflows/site.yml)では、`main` 向けの PR に `build`、`integration`、`e2e`、`visual`、`vee-diff` の5件を実行します。3種類のテストはそれぞれ独立して実行します。

公開処理の移行が完了するまで、CI の `build` ジョブでは `mise run check` を実行します。このタスクは依存先の `build` でデモを一度だけビルドし、Python 3.9 以降で[既存の HTML 検査](tests/check.py)を実行します。

### 静的ファイルの出力

`HUGO_BASEURL=https://example.org/ mise run build:demo` で配信用のデモを生成します。URL の末尾には `/` が必要です。CI でもこのコマンドを実行します。

Unix 系環境の Python 3.9 以降でトップページと問い合わせページ、CSS の参照先、canonical、noindex、HTML の URL 属性にある localhost への参照を検査します。成功するとリポジトリ直下の `dist/` を置き換えます。ビルドや検査に失敗すると非ゼロで終了するため、以前の出力が残っていても使用しないでください。

ビルドの中断などで `dist/` と `.dist.previous/` が両方残ると、次のビルドは停止します。他のビルドが終了したことを確認し、両方の内容を確認してください。旧出力の `.dist.previous/` を作業ディレクトリの外に退避し、同じコマンドを再実行します。

### テスト

| コマンド | 検証内容 |
| --- | --- |
| `mise run test:integration` | 生成ページ、内部リンク、サブパス、CSS、翻訳、メタデータ、テーマの既定値、デモ設定の混入 |
| `mise run test:e2e` | スキップリンク、キーボード操作、モバイルでの移動、横スクロールの有無、事業内容から問い合わせまでの導線 |
| `mise run test:visual` | トップと取扱業務を幅 375px と 1280px で比較 |
| `mise run test:visual:update` | 意図したデザイン変更に合わせて基準画像を更新 |
| `mise run test` | 両サイトを準備し、3種類のテストを一括実行 |

内部タスク `test:install` はバージョンを固定した Node.js と pnpm を使い、[ロックファイル](tests/pnpm-lock.yaml)に従って Playwright Test をインストールします。Docker イメージは [tests/package.json](tests/package.json) の `@playwright/test` と同じバージョンです。Renovate はルートの Playwright MCP と Playwright Test を個別に更新します。

初回は Docker イメージを取得します。テスト中の Chromium は外部ネットワークに接続せず、Playwright が読み取り専用のビルド成果物からリクエストに応答します。通常のテストでは基準画像も読み取り専用です。

失敗時は次の実行前に `test-results/playwright/` のスクリーンショット、画像差分、`trace.zip` を確認します。CI の成果物の保存期間は1日です。[Trace Viewer](https://trace.playwright.dev/) では操作履歴と各時点の DOM を確認できます。

意図したデザイン変更を反映するときだけ `mise run test:visual:update` を実行します。`tests/visual/snapshots/<site-id>/` の変更画像を1枚ずつ確認し、`mise run test` を再実行してください。

#### デモの追加

1. デモごとにコンテンツ、画像、Hugo の設定を用意し、内部タスク `test:prepare` にビルド処理を追加します。`tests/` の外に出力する場合は、[tests/playwright.sh](tests/playwright.sh) で出力先を読み取り専用でマウントします。
2. [tests/site.ts](tests/site.ts) の `sites` に固有の ID、出力先、末尾が `/` のベース URL、ロケール、ラベル、問い合わせ先、インデックス登録の設定を追加します。必須ページと画像比較の対象は `news/新着/` のようにエンコード前のパスで指定し、比較する画面幅も設定します。
3. 基準画像を作成して確認します。テーマの既定値を検証する英語サイトは最小構成のままにします。

### Codex で画面を確認する場合

信頼できる作業コピーでは、[Codex](https://developers.openai.com/codex/mcp/) が [.codex/config.toml](.codex/config.toml) から Playwright MCP を読み込みます。自動テストや CI では使いません。

Codex から Node.js 20 以降と pnpm を実行できるようにし、リポジトリのルートで次のコマンドを実行します。MCP の更新後も対応する Chromium をインストールしてください。

```sh
pnpm install --frozen-lockfile
pnpm exec playwright-mcp install-browser chromium
```

新しい Codex セッションで `mise run dev` を起動し、幅 320px と 375px での表示、608px 前後の会社情報、864px 前後のサービス一覧などを確認します。ブラウザには独立したプロファイルを使います。

## ライセンス

[MIT](LICENSE)
