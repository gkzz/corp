# Corp

日本語 | [English](readme.en.md)

Corp は、専任の IT 担当者がいない小規模な事業者向けの Hugo テーマです。会社紹介、事業内容、お知らせ、問い合わせ先を、スマートフォンからも読みやすい静的サイトにまとめられます。

[デモを見る](https://corp.gkzz.dev/) · [自分のサイトに導入する](#導入方法) · [テーマを開発する](development.md)

## 設計方針

サイトは、所在地や営業時間、サービス、連絡先をいつでも確認できる名刺のような役割を担います。臨時休業やキャンペーン、最近の仕事は、事業者が普段使っている SNS で発信できます。

- 共通のレイアウト、CSS、翻訳はテーマ側で管理します。各サイトには、設定を TOML、本文を Markdown で書き、画像もそのサイトに置きます。
- SNS、地図、予約サービスにはリンクで案内します。埋め込みフィードや個人情報を収集するフォームは設けていません。
- 小さな画面でもナビゲーションが見える構成です。システムフォントとローカルの CSS を使い、表示に JavaScript や外部の CSS フレームワークは必要ありません。
- 独自ドメインで静的ファイルを HTTPS 配信できます。CMS やデータベースは不要です。

## デモ

[![Corpテーマを使った行政書士事務所のサイト紹介（15秒）](docs/corp-demo-15s.gif)](docs/corp-demo-15s.gif)

[福来る行政書士事務所のデモ](https://corp.gkzz.dev/)で、取扱業務や事務所紹介、ご相談ページを確認できます。事務所は架空のもので、掲載情報はすべてサンプルです。

[デモのソース](examples/demo-1/) · [ローカルでデモを確認する](development.md)

[デモの設定](examples/demo-1/hugo.toml)を流用する場合は、公開前に本文と `params.footerNote` を差し替え、`baseURL` を公開先に合わせてください。検索エンジンへの登録を許可する場合は、`noindex` を出力する `params.preview = true` も削除します。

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

## ライセンス

[MIT](LICENSE)
