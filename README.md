# コーポレートサイト

HTML5 / CSS3 / Vanilla JS のみで構成した静的サイトです。ビルド不要で、そのままWebサーバーに配置できます(フォームの送信のみPHPを使用)。

## ファイル構成

```
/
├── index.html      トップページ
├── privacy.html    個人情報保護方針
├── contact-privacy.html  個人情報の取り扱いについて(問合せ時・フォームの同意対象)
├── security.html   情報セキュリティ基本方針
├── contact.php     お問い合わせフォームのメール送信処理
├── css/style.css   全ページ共通スタイル(色・余白は冒頭の :root で管理)
├── js/main.js      全ページ共通スクリプト
├── images/         図版(SVG)、OGP画像、アイコン
└── README.md
```

## 公開前に必ず行うこと

| 項目 | 現状 | 対応 |
| --- | --- | --- |
| ロゴ | I案(ハイスピード)に決定。`images/logo.svg`(ヘッダー・フッター)、`favicon.svg`、`apple-touch-icon.png`、`ogp.png` | 他の案は `images/logo/` に保管 |
| フォーム送信先 | `info@hightechsystems.co.jp`(`contact.php`) | PHPが使えるサーバーで送受信テスト |
| 導入事例 | サンプル | 実際の事例に差し替え、「※掲載内容はサンプルです。」を削除 |
| プライバシーマーク | `images/PrivacyMark.png`(登録番号入り) | 更新時に画像、登録番号(`index.html` の2か所)、全4ページのフッター画像のalt属性を更新 |
| 個人情報の取り扱い(問合せ時) | 支給文面を修正済み | 個人情報保護管理者による最終確認 |
| 情報セキュリティ基本方針 | 仕様書の文面 | 制定日などを追記 |

会社情報を変更するときは、会社概要・フッター・JSON-LD(`index.html`)、フッター(`privacy.html`・`security.html`・`contact-privacy.html`)、連絡先(`privacy.html`・`contact-privacy.html`)を更新してください。

## お問い合わせフォーム

フォームの内容は `contact.php` が受け取り、`info@hightechsystems.co.jp` 宛にメールで送信します。宛先は `contact.php` の `MAIL_TO` で変更できます。

- **動作条件**: PHP 7.4以上、mbstring、メール送信機能(sendmail等)が使えるサーバー。GitHub Pagesなどの静的ホスティングでは動作しません(送信エラーが表示されます)。
- **送信元**: `MAIL_FROM` のドメインのSPFに、公開サーバーを含めてください。含まれていないと迷惑メール扱いになる場合があります。
- **許可するドメイン**: `ALLOWED_HOSTS` 以外からの送信は拒否します。テスト環境で試す場合は、そのホスト名を一時的に追加してください。
- **送信制限**: 同一IPから10分間に5回までです。
- **公開前の確認**: 本番サーバーで実際に送信し、`info@hightechsystems.co.jp` に届くことを確認してください。

別の受信先を使う場合は、`index.html` の `data-endpoint` を変更します。応答はHTTP 2xxかつ `{"ok": true}` のJSONを成功として扱います。別ドメインへ送る場合は、CSPの `connect-src` への追加と、受信側のCORS許可が必要です。

## 認証ロゴの追加

`index.html` の `certification__list` に `<li class="certification__slot">` を追加します。画像は `images/` に置き、alt属性に認証名を記載してください。

## サーバー設定

HTTPSを必須とし、次のレスポンスヘッダーを設定してください(`frame-ancestors` など、metaタグでは指定できない項目があります)。

```nginx
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Content-Security-Policy "frame-ancestors 'none'" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
gzip on;
gzip_types text/css application/javascript image/svg+xml;
```

CSS・JSを長期キャッシュする場合は、更新時に `style.css?v=2` のようにURLを変更してください。`robots.txt` と `sitemap.xml` は仕様のファイル構成にないため含めていません。

## 編集時の注意

- ヘッダーとフッターは4ページに重複しています。変更時は4ファイルすべてを更新してください。
- CSPによりインラインの `<script>`、`style` 属性、外部CDNは動作しません。解析タグなどを追加する際はCSPの変更が必要です。
- フェードインは要素に `data-reveal` を付けると有効になります。JS無効時や「視差効果を減らす」設定時は、常に表示されます。
- 募集職種のリンクに `data-job="職種名"` を付けると、フォームの本文に職種名が入ります。

## 対応ブラウザ

Chrome / Edge / Firefox / Safari の最新版を想定しています。
