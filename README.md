# コーポレートサイト

HTML5 / CSS3 / Vanilla JS のみで構成した静的サイトです。ビルド不要で、そのままWebサーバーに配置できます。

## ファイル構成

```
/
├── index.html      トップページ
├── privacy.html    個人情報保護方針
├── security.html   情報セキュリティ基本方針
├── css/style.css   全ページ共通スタイル(色・余白は冒頭の :root で管理)
├── js/main.js      全ページ共通スクリプト
├── images/         図版(SVG)、OGP画像、アイコン
└── README.md
```

## 公開前に必ず行うこと

仕様書に記載がない情報は仮の値です。

| 項目 | 仮の値 | 対応 |
| --- | --- | --- |
| 会社名 | `株式会社サンプル` | 下記コマンドで一括置換 |
| ドメイン | `www.example.co.jp` | 下記コマンドで一括置換(canonical・OGP・JSON-LD) |
| ロゴ | `images/favicon.svg` ほか | 正式ロゴに差し替え |
| OGP画像 | `images/ogp.png`(1200×630、仮社名入り) | 正式社名で作り直して差し替え |
| フォーム送信先 | 未設定 | 「お問い合わせフォーム」参照 |
| 導入事例 | サンプル | 実際の事例に差し替え、「※掲載内容はサンプルです。」を削除 |
| 認証の注記 | 「現在、取得済みの認証はありません」 | 実態に合わせて修正 |
| 方針ページ | 仕様書の文面 | 事業者の名称・住所・代表者、開示請求等の手続き、制定日などを追記し、法務確認 |

```sh
# GNU sed(Linux / WSL)
sed -i 's/株式会社サンプル/正式な会社名/g; s/www\.example\.co\.jp/正式なドメイン/g' index.html privacy.html security.html
```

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

- ヘッダーとフッターは3ページに重複しています。変更時は3ファイルすべてを更新してください。
- CSPによりインラインの `<script>`、`style` 属性、外部CDNは動作しません。解析タグなどを追加する際はCSPの変更が必要です。
- フェードインは要素に `data-reveal` を付けると有効になります。JS無効時や「視差効果を減らす」設定時は、常に表示されます。
- 募集職種のリンクに `data-job="職種名"` を付けると、フォームの本文に職種名が入ります。

## 対応ブラウザ

Chrome / Edge / Firefox / Safari の最新版を想定しています。
