# Corp

日本語 | [English](readme.en.md)

Corp は、専任の IT 担当者がいない小規模な事業者向けの Hugo テーマです。
会社紹介、事業内容、お知らせ、問い合わせ先を、スマートフォンでも読みやすいサイトにまとめられます。

## [デモサイトを見る](https://corp.gkzz.dev/)

架空の行政書士事務所のサイトです。掲載情報はすべてサンプルです。

[![Corpテーマを使った行政書士事務所のサイト紹介（15秒）](docs/corp-demo-15s.gif)](docs/corp-demo-15s.gif)

## 特徴

- 事業内容やよくある質問をトップページにまとめられます。
- 地図や予約サービス、SNS にはリンクで案内できます。
- 本文は Markdown で編集できます。サイトの表示に JavaScript やデータベースは不要です。

## 導入方法

[Hugo Extended](https://gohugo.io/installation/) と Git を用意します。
Hugo 公式の [Quick start](https://gohugo.io/getting-started/quick-start/) に沿って、Ananke の代わりに Corp を使うサイトを作ります。

```sh
hugo new project quickstart
cd quickstart
git init
git submodule add https://github.com/gkzz/corp themes/corp
echo "theme = 'corp'" >> hugo.toml
hugo server
```

ターミナルに表示された URL を開きます。
サイトの `hugo.toml` を次の例に合わせて編集し、`baseURL` と `title` を自分のサイトの URL と名前に変更してください。

```toml
baseURL = 'https://example.org/'
locale = 'ja-JP'
defaultContentLanguage = 'ja'
title = 'サンプル株式会社'
theme = 'corp'
```

`title` はブラウザーのタブ、ヘッダー、トップページの見出し、フッターに表示されます。

[ほかの導入方法](development.md#ほかの導入方法)は開発ガイドを参照してください。

## Corp の設定

| [hugo.toml](examples/demo-1/hugo.toml) の設定 | 表示への影響 |
| --- | --- |
| `params.design = "grove"` | デモと同じデザインを使います。 |
| `params.contactPage` | 指定したページをメニュー内でボタンとして表示します。 |
| `params.email` | [問い合わせページ](examples/demo-1/content/contact.md)（`contact = true`）にメールアドレスを表示します。未設定なら `notice` を表示します。 |
| `params.privacyPage` | フッターと問い合わせページにプライバシーポリシーへのリンクを表示します。 |

各ページの冒頭で `weight` に正の数を指定すると、メニューに掲載できます。
[トップページ](examples/demo-1/content/_index.md)では、次の項目を設定できます。

- `headline` でサイト名に代わる見出しを、`faq` でよくある質問と回答を指定します。
- `servicesPage` と `aboutPage` で、[事業内容](examples/demo-1/content/services.md)の `offerings` と[会社紹介](examples/demo-1/content/about.md)の `summary` を読み込みます。
- `newsPage` にお知らせの一覧ページを指定すると、最新の3件を表示します。

**[公開](https://gohugo.io/host-and-deploy/)前の確認**

デモを流用する場合は、事業者名や本文、`params.footerNote` などのサンプル情報を差し替え、`baseURL` を公開先に合わせます。
`params.preview = true` は `noindex` を出力します。検索結果に載せたい場合は、この設定を削除してください。

## テーマの開発

[開発ガイド](development.md)に、手元でのプレビューとテストの手順をまとめています。

## ライセンス

[MIT](LICENSE)
