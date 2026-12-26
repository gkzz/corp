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

[開発手順](#開発手順)に沿って `mise run dev` を実行し、<http://localhost:1313/corp/> を開くと、[日本語のデモサイト](exampleSite/)を確認できます。掲載している会社情報はサンプルです。このリポジトリの CI はビルドと検証までを行います。

[デモの設定](exampleSite/hugo.toml)を流用する場合は、公開前に本文と `params.footerNote` を差し替え、`baseURL` を公開先に合わせてください。検索エンジンへの登録を許可する場合は、`noindex` を出力する `params.preview = true` も削除します。

### 士業事務所のデモ

`mise run dev:professional` で[架空の行政書士事務所](examples/professional/)を起動し、<http://localhost:1313/professional/> を開きます。相談室の画像は生成AIで作成しました。Hugo が幅640pxと1280pxの WebP を生成し、通常はサイト内から読み込みます。

Cloudflare R2 から配信する場合は、次の例のように画像の公開先を指定します。

```bash
HUGO_PARAMS_IMAGEBASEURL=https://assets.gkzz.dev/img/corp/professional mise run build:professional
```

このコマンドは画像をアップロードしません。サイトの公開前に、`examples/professional/public/img/` の WebP を同じファイル名で R2 の `img/corp/professional/` に配置してください。ローカル配信に戻すには `mise run build:professional` を実行します。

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

[デモの go.mod](exampleSite/go.mod) にある `replace` は、開発中のテーマをローカルで読み込むための設定です。自分のサイトには追加する必要はありません。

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

ページの指定は任意です。トップページには[事業内容](exampleSite/content/services.md)の `offerings` と[会社紹介](exampleSite/content/about.md)の `summary` が表示されます。

ナビゲーションに載せるページには正の `weight` を設定します。並び順にかかわらず、`params.contactPage` に指定したページだけがナビゲーション内でボタンとして表示されます。

[お問い合わせ](exampleSite/content/contact.md)とプライバシーポリシーのページを用意したら、`hugo.toml` にリンク先とメールアドレスを設定します。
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

`content/_index.md` に `newsPage = "/news"` を追加すると、最新の3件がトップページに表示されます。[デモのコンテンツ](exampleSite/content/)を使う場合は、更新の予定に合わせて公開範囲を選べます。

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
- `mise run dev` で [デモ](http://localhost:1313/corp/)をプレビューします。
- `mise run build` は Hugo Extended を確認し、デモを `exampleSite/public/` に生成します。警告が出た場合も失敗します。プレビューとビルドに Node.js、pnpm、Docker は不要です。
- `mise run test` はテスト依存関係を自動で準備し、2種類のデモと[英語の検証用サイト](tests/fixtures/consumer/)をビルドして全テストを実行します。英語のサイトでは、Hugo Modules 経由でテーマを利用したときの既定値や、デモの設定が混入していないことを確認します。

[Site ワークフロー](.github/workflows/site.yml)では、`main` 向けの PR に `build`、`integration`、`e2e`、`visual`、`worker`、`vee-diff` の6件を必須としています。3種類のテストはそれぞれ独立して実行します。

公開処理の移行が完了するまで、CI の `build` ジョブでは `mise run check` を実行します。このタスクは依存先の `build` でデモを一度だけビルドし、Python 3.9 以降で[既存の HTML 検査](tests/check.py)を実行します。

### テスト

| コマンド | 検証内容 |
| --- | --- |
| `mise run test:integration` | 生成ページ、内部リンク、サブパス、CSS、翻訳、メタデータ、テーマの既定値、デモ設定の混入 |
| `mise run test:e2e` | スキップリンク、キーボード操作、モバイルでの移動、横スクロールの有無、事業内容から問い合わせまでの導線 |
| `mise run test:visual` | 幅 375px と 1280px のデモ画像。会社紹介は 608px、事業内容は 864px でも比較 |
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

### 公開ツールの保守

デモの公開用 Action を保守する場合は、Node.js 22.19.0 以降と [package.json](.github/actions/publish-worker/package.json) の `packageManager` に指定された pnpm を用意します。どちらのタスクも依存関係のインストール前に pnpm のバージョンを確認します。

- `mise run worker:lock` は依存関係の定義を変更した後に実行します。更新されたロックファイルを確認し、定義と一緒にコミットします。
- `mise run worker:check` は Bash と jq を使い、[GitHub API と Wrangler のモック](tests/worker.sh)で公開前のリビジョン検査と Preview URL の選択をテストします。続いて一時ディレクトリに固定バージョンの依存関係をインストールし、Wrangler のバージョンを表示します。CI の `worker` ジョブも同じタスクを実行します。Cloudflare の認証情報は不要です。

### デモ公開用の Action

このリポジトリでは[公開用 Action](.github/actions/publish-worker/action.yml) を保守します。呼び出し元の非公開リポジトリでワークフロー、ステージングと本番の設定、認証情報を管理してください。

入力はビルド用ワークフローが作成した成果物の数値 ID `artifact-id` と、公開先の Cloudflare の `account-id`、`api-token` です。`url` は PR のプレビュー時だけ出力されます。

1. 呼び出し元で Corp のコミット SHA を固定し、ビルド記録に残します。
2. 公開先の URL で `mise run build` を実行して成果物を検証した後、ビルド時の `GITHUB_SHA` の全桁と末尾の LF 1文字を `exampleSite/public/version.txt` に書き込みます。ビルドは出力先を作り直すため、先に書いたファイルは残りません。`main` への push ではそのコミット、PR ではテスト用マージコミットの SHA を使います。
3. `exampleSite/public/` の中身をアップロードします。成果物の直下に `index.html`、`version.txt`、`news/` などが並ぶ構成にします。Action はこの成果物を `exampleSite/public/` に展開します。
4. 認証情報を渡す前に、成果物の ID が想定したリポジトリ、ワークフロー実行、成功したビルドジョブ、リビジョンに対応することを確認します。`version.txt` は作成者が変更できるため、これだけでは出所を確認できません。
5. クリーンな公開ジョブで、信頼できるリビジョンの `wrangler.jsonc` を作業領域のルートに置きます。`uses: gkzz/corp/.github/actions/publish-worker@<SHA>` の SHA には、テーマとは独立にレビューした40桁のコミット SHA を指定します。Action と設定は成果物に含めず、認証情報を扱うジョブでは PR 由来のコードや設定を読み込まないでください。

PR と本番は同じ Worker を使います。`wrangler.jsonc` のトップレベルに `name`、`assets.directory`（`./exampleSite/public`）、`"previews": {}` を設定します。PR では `wrangler preview --name pr-<番号>` で PR ごとのプレビューを更新します。`main` への push では `wrangler deploy` で本番を更新します。認証情報は GitHub Environments の `staging` と `production` で分けて管理します。

本番の `workers.dev` を無効にしても Preview URL を使えるように、`wrangler.jsonc` に `"preview_urls": true` を設定します。初回の PR 公開前に Cloudflare 側でも Preview URL を有効にしてください。

#### 公開ジョブの直列化

呼び出し元の非公開リポジトリで、公開ジョブに `contents: read` と `pull-requests: read` を付与します。次の設定を公開ジョブに追加し、同じ PR 番号への公開は1件ずつ、本番への公開は全体で1件ずつ実行してください。

```yaml
concurrency:
  group: ${{ github.event_name != 'push' && format('corp-preview-{0}', github.event.workflow_run.pull_requests[0].number || github.event.pull_request.number) || 'corp-production' }}
  cancel-in-progress: false
```

公開中のジョブをキャンセルしても、Cloudflare が受け付けた処理は取り消せない場合があります。ワークフロー全体のキャンセル設定で公開ジョブを中断しないでください。

公開ジョブの待機中に新しいコミットが追加されることもあります。ジョブの開始後、Action は Wrangler を実行する直前に最新の状態を再確認します。

Preview の更新には、PR が開いていて `main` へマージできることが必要です。PR の先端 SHA とテスト用マージコミットの SHA は、それぞれビルド元の先端 SHA と成果物の `version.txt` に一致する必要があります。マージ可否の計算中は5秒間隔で最大2回再取得します。未確定のままの場合や API エラー時は公開しません。

PR のプレビューには、保護した `main` 上の公開用ワークフローと GitHub ホストの Ubuntu ランナーを推奨します。両環境の公開元を `main` に制限します。

ビルド用ワークフローが完了すると、`workflow_run` イベントで公開用ワークフローが起動します。公開用ワークフローには `actions: read` を付与します。ビルド用ワークフローのパス、ワークフロー実行 ID、試行番号を確認し、対象の成果物を選びます。Action はビルドが成功し、同じリポジトリの PR が1件だけ紐づいている場合に成果物を取得します。公開ジョブでは PR のコードを実行しません。

従来の PR マージ用 ref と `main` への push では同一のワークフロー実行で作成した成果物を使い、ビルド時の SHA と照合します。本番では `main` の先頭も確認します。

## ライセンス

[MIT](LICENSE)
