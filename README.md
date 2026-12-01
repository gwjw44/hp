# コーポレートサイト

HTML5 / CSS3 / Vanilla JS のみで構成した静的サイトです。ビルド不要で、そのままWebサーバーに配置できます。

## ファイル構成

```
/
├── index.html      トップページ
├── privacy.html    個人情報保護方針
├── contact-privacy.html  個人情報の取り扱いについて(問合せ時・フォームの同意対象)
├── security.html   情報セキュリティ基本方針
├── css/style.css   全ページ共通スタイル(色・余白は冒頭の :root で管理)
├── js/main.js      全ページ共通スクリプト
├── images/         図版(SVG)、OGP画像、アイコン
└── README.md
```

## 公開前に必ず行うこと

| 項目 | 現状 | 対応 |
| --- | --- | --- |
| ロゴ | 仮(`images/favicon.svg`、`apple-touch-icon.png`) | 正式ロゴに差し替え |
| フォーム送信先 | 未設定 | 「お問い合わせフォーム」参照 |
| 導入事例 | サンプル | 実際の事例に差し替え、「※掲載内容はサンプルです。」を削除 |
| プライバシーマーク | `images/PrivacyMark.png`(登録番号入り) | 更新時に画像、登録番号(`index.html` の2か所)、全4ページのフッター画像のalt属性を更新 |
| 個人情報の取り扱い(問合せ時) | 支給文面を修正済み | 個人情報保護管理者による最終確認 |
| 情報セキュリティ基本方針 | 仕様書の文面 | 制定日などを追記 |

会社情報を変更するときは、会社概要・フッター・JSON-LD(`index.html`)、フッター(`privacy.html`・`security.html`・`contact-privacy.html`)、連絡先(`privacy.html`・`contact-privacy.html`)を更新してください。

## お問い合わせフォーム

送信には受信用サーバー(自社APIまたはフォームサービス)が必要です。送信先が未設定の間は送信せず、受付停止のメッセージを表示します。

1. `index.html` の `<form id="contact-form" data-endpoint="">` に送信先URLを設定します。
2. 別ドメインへ送る場合は、`index.html` のCSP(`connect-src 'self'`)にそのドメインを追加します。受信側ではCORSの許可が必要です。

```html
connect-src 'self' https://form.example.com;
```

- 送信形式は `multipart/form-data` のPOSTです。HTTP 2xxを成功として扱います。
- 項目は `company` / `name` / `email` / `tel` / `message` / `consent` です。
- `website` はスパム判定用です。値が入っていれば受信側で破棄してください。
- ブラウザ側の検証は回避できるため、**受信側でも** 入力検証、同意の確認、送信回数制限、メールヘッダーインジェクション対策を実装してください。

## 認証ロゴの掲載

`index.html` の `certification__slot` の中身を画像に差し替え、`is-empty` クラスを外します(記述例はHTML内コメント)。画像は `images/` に置き、掲載状況に合わせて下の注記を更新してください。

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
