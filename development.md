# Corp の開発手順

日本語 | [English](development.en.md)

[README に戻る](README.md)

## ローカルでデモを確認する

[mise](https://mise.jdx.dev/) を用意し、**このリポジトリのルート**で実行します。`mise install` で [mise.toml](mise.toml) に指定した Hugo Extended と Go を導入します。

```sh
mise install
mise run dev
```

<http://localhost:1313/demo-1/> を開きます。プレビューは Ctrl+C で終了できます。

## ビルドとテスト

テストの前に Docker を起動してください。

```sh
mise run build
mise run test
```

- `mise run build` は Hugo Extended を確認し、デモサイトをリポジトリ直下の `dist/` に生成します。警告が出た場合も失敗します。プレビューとビルドに Node.js、pnpm、Docker は不要です。
- `mise run test` はテスト依存関係を自動で準備し、デモと[英語の検証用サイト](tests/fixtures/consumer/)をビルドして全テストを実行します。英語のサイトでは、Hugo Modules 経由でテーマを利用したときの既定値や、デモの設定が混入していないことを確認します。

[Site ワークフロー](.github/workflows/site.yml)は、PR のマージ先にかかわらず、`build`、`integration`、`e2e`、`visual`、`vee-diff` の5件を実行します。
`main` への push では、`vee-diff` を除く4件を実行します。3種類のテストはそれぞれ独立して実行します。

CI の `build` ジョブは `mise run check` でデモをビルドし、テーマの互換性を確認します。

### デモ画像の配信

相談室の画像は生成AIで作成しました。Hugo が幅640pxと1280pxの WebP を生成し、通常はサイト内から読み込みます。

外部ストレージから配信する場合は、次の例のように画像の公開先を指定します。

```bash
HUGO_PARAMS_IMAGEBASEURL=https://assets.gkzz.dev/img/corp/demo-1 mise run build
```

このコマンドは画像をアップロードしません。サイトの公開前に、`dist/img/` の WebP を指定した公開 URL に対応する場所へ同じファイル名で配置してください。ローカル配信に戻すには `mise run build` を実行します。

### デモの公開

`mise run check` と `mise run test` も `dist/` を作り直します。公開用のビルドはテストがすべて終わってから実行してください。

公開先の URL を指定するには、`HUGO_BASEURL=https://example.org/ mise run build` を実行します。指定を省略すると、デモの設定にある `baseURL` を使います。

公開用のビルドが成功した場合だけ、`dist/` の内容を配信してください。デプロイ方法は利用者が管理します。廃止した `publish-worker` を使っていた場合は、ワークフローから該当ステップを削除し、`dist/` の内容を公開先へアップロードしてください。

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
