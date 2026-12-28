# Corp の開発手順

日本語 | [English](development.en.md) · [README に戻る](README.md)

## 準備とローカルプレビュー

[mise](https://mise.jdx.dev/) を用意し、リポジトリのルートで次のコマンドを実行します。
`mise install` で [mise.toml](mise.toml) が指定する Hugo と Go を導入します。

```sh
mise install
mise run dev
```

<http://localhost:1313/office/> を開いて変更を確認します。Ctrl+C で終了します。

美容室のデモは `mise run dev:salon` で起動し、<http://localhost:1313/salon/> で確認します。先に Office のサーバーを停止してください。

## デモがローカルのテーマを読み込む仕組み

ビルドとプレビューでは、[mise.toml](mise.toml) の `demoConfig` を Hugo の `--config` に渡します。各デモのディレクトリを基準に、次の2つのファイルを読み込みます。

- [hugo.demo.toml](hugo.demo.toml) は言語、タイムゾーン、分類ページの無効化、検索除外、テーマの読み込みをまとめたデモ共通の設定です。
- [Office](examples/office/hugo.toml) と [Salon](examples/salon/hugo.toml) の各設定には URL、サイト名、デザイン、リンク先などの違いを記載します。

配色の調整は [README](README.md#配色の調整) を参照してください。両方のデモで試す場合は共通設定の配色例を、一方だけならそのデモの `hugo.toml` を使います。

共通設定の `[[module.imports]]` に Hugo が読み込むテーマを指定します。
`path = "github.com/gkzz/corp"` はテーマの [go.mod](go.mod) にあるモジュール名と一致します。

[デモの go.mod](examples/office/go.mod) は、同じモジュール名を使って Corp の参照先を決めます。

- `module github.com/gkzz/corp/examples/office` はデモを独立したモジュールとして定義します。これでデモ自身の依存関係をテーマと分けて管理できます。
- `go 1.22` はデモに必要な Go の最低バージョンを指定します。
- `require github.com/gkzz/corp v0.0.0` はデモが Corp に依存することを宣言します。`v0.0.0` はローカルのテーマを使うための仮のバージョンです。
- `replace github.com/gkzz/corp => ../..` は Corp の参照先をローカルに切り替えます。`../..` は `examples/office/` から2階層上のリポジトリルートです。

このため、GitHub への push 前でも、ルートの `layouts/` や `assets/` の変更をデモで確認できます。
新しいデモでは、同じ小文字の名前を `examples/<名前>/`、`params.design`、URL のパス、モジュール名の末尾、テストの ID に使います。`replace` はルートを指したままにします。

自分のサイトでは、デモ用の `replace` は不要です。

詳しくは [Hugo Modules](https://gohugo.io/hugo-modules/use-modules/) と [go.mod のリファレンス](https://go.dev/doc/modules/gomod-ref)を参照してください。

## ビルドとテスト

テストには Docker が必要です。各コマンドの定義は [mise.toml](mise.toml) にあります。

| コマンド | 用途 |
| --- | --- |
| `mise run build` | `dist/` を作り直してデモをビルド |
| `mise run build:salon` | Salon を `examples/salon/public/` にビルド |
| `mise run test` | 統合・E2E・画像比較テストをすべて実行 |
| `mise run test:integration` | 生成した HTML やリンクを検証 |
| `mise run test:e2e` | ブラウザーでの操作を検証 |
| `mise run test:visual` | 画面を基準画像と比較 |
| `mise run test:visual:update` | 意図した表示変更に合わせて基準画像を更新 |

更新後は [基準画像](tests/visual/snapshots/) を確認し、`mise run test` を再実行します。

## ほかの導入方法

[README の手順](README.md#導入方法)では Git Submodule を使います。自分のサイトでは次の方法も選べます。

- **Git Clone** で試す場合は、サイトのルートで `git clone https://github.com/gkzz/corp themes/corp` を実行し、`hugo.toml` に `theme = "corp"` を指定します。
- **[Hugo Modules](https://gohugo.io/hugo-modules/use-modules/)** を使う場合は Go が必要です。`theme` の代わりに次の設定を `hugo.toml` に追加します。

```toml
[[module.imports]]
path = "github.com/gkzz/corp"
```

`go.mod` がなければ `hugo mod init example.org/site` で初期化します。`example.org/site` は自分のモジュール名に置き換えてください。
`hugo mod get github.com/gkzz/corp` を実行すると、`go.mod` に Corp のバージョンが記録されます。
