# BSJ LAB #002 FVC | File Version Check — Which One Is Final?

**公開サイト：https://fvc.meryds.com/**

「で、どれが最新版？」は、選んだファイルの中身と更新日時を端末内で比較する静的なPWAです。日本語・英語・簡体字に切り替えられます。

## ローカルで使う

このディレクトリで以下を実行し、同じ端末のブラウザで http://127.0.0.1:8733/index.html を開きます。

```sh
python3 -m http.server 8733 --bind 127.0.0.1
```

ファイルをまとめてドロップするか、選択ボタンを使います。毎回の選択で比較対象を入れ替えます。10件・1件20 MB・合計100 MBまで（1 MB = 1,000,000バイト）。超過時は読み込み前に選び直しを案内します。

## 比較結果の読み方

ファイルを順に読み、サイズとWeb CryptoのSHA-256が一致した候補をバイト単位で照合します。内容ごとにグループを表示し、読み込み・照合に失敗したものは未判定に分けます。照合できたファイルのうち、端末から得た有効な更新日時が最大のものすべてに候補表示が付きます。不明な日時は不明と表示します。端末が日時を補う場合やコピー時に日時が変わる場合があります。承認済み最終版、安全性、文書の意味や変更箇所は判定できません。

## データの扱い

アカウントは不要です。選んだファイルの本体・名前・サイズ・日時・ハッシュは、通信、ログ出力、永続保存をしません。ファイル名はテキストとして表示します。クリアすると結果を消し、処理中なら進行中の読み込み・digestが終わっても結果を反映しません。フォルダ走査、内容の実行・描画、元ファイルの書き換えは行いません。

HTMLの meta CSP（`default-src 'self'`、`connect-src 'none'`）は、ページからの fetch・XHR・WebSocket などの接続を禁止します。外部スクリプト、フォント、解析タグはありません。アプリのコードは、ブラウザへの保存 API（localStorage・IndexedDB など）と外部通信 API を、選んだファイルのデータには使いません。一方、Service Worker（`sw.js`）は、アプリの静的資産6点だけを Cache Storage に保存し、キャッシュにない同一オリジンの要求だけを `fetch` します。初回表示でこの資産を取得し、以後はオフラインでも開けます。ページと資産の取得は通常の HTTP アクセスなので、配信元のアクセスログに残ることがあります。

## 検証

Node.js 22以降で `node --test tests/*.mjs` を実行します。比較結果のローカルChrome撮影は [390px](screenshots/390.png) と [1365px](screenshots/1365.png) にあります（画面に写るファイル名は架空です）。

2026-11-28、macOS の Chrome で、このリポジトリの内容を localhost から配信して確認しました：Service Worker の有効化と6資産のキャッシュ、比較結果（同一内容の別名ファイルが1グループ、更新日時が新しい候補の表示）、比較操作中に配信元へのリクエストが0件で、ページのリソース取得も増えないこと、配信元を止めた状態での再読み込み（Service Worker のキャッシュから表示）、旧版キャッシュだけの削除。先行して、公開サイトで同時刻の候補・言語切替・クリア・上限案内も確認しています。

## 動作確認の範囲

macOS の Chrome のみ確認しています。Edge・Firefox・Safari・スマホ実機のホーム画面追加・スクリーンリーダーは未確認です。自動テストは比較処理（`compare.mjs`）の単体テストのみで、画面操作は対象外です。比較中は、内容が異なるファイルのバイト列を照合の完了までメモリに保持します（最大で選択合計の100 MB程度）。低メモリの端末での挙動は計測していません。

## ホスティングする場合

次のレスポンスヘッダーを推奨します。

- 全ファイル：`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`X-Frame-Options: DENY`
- HTML（`/` と `index.html`）のみ：`Content-Security-Policy`（`index.html` の meta と同じ内容に `frame-ancestors 'none'` を追加）。meta の CSP では `frame-ancestors` は効きません。**`sw.js` にはこの CSP を付けないでください。** Service Worker のスクリプトに付いた `connect-src 'none'` は、その Service Worker 自身の通信（`cache.addAll`・`fetch`）を止めます。

公開サイト（https://fvc.meryds.com/）との違いは `index.html` と `manifest.webmanifest` だけです（公開サイトには OGP メタ情報・OGP 画像・ホーム画面用アイコン・`404.html`・`_headers` が追加されています）。`sw.js`・`app.mjs`・`compare.mjs`・`style.css`・`icon.svg` は同一です。

## フォークして公開する場合

- コードは MIT です。「BSJ LAB」「MERYDS」「FVC」の名称・ロゴ・アイコン・スクリーンショットはコードのライセンスの対象外です（[ASSETS.md](ASSETS.md)）。公式版と区別できるよう、表示名・アイコン・スクリーンショットを差し替えてください。
- アプリの資産（`app.mjs`・`compare.mjs`・`style.css` など）を変更したら、`sw.js` の `cacheName` も更新してください。更新しないと既存の利用者に旧版が配信され続けます。新しい `cacheName` が有効になると、古い `bsj-fvc-shell-` のキャッシュは自動で削除されます。
- この削除は、同じオリジンにある `bsj-fvc-shell-` で始まる**他のキャッシュ**も消します。同じオリジンの別パスに複数のコピーを置くときは、`cacheName` の接頭辞（`sw.js` の2か所）をコピーごとに変えてください。
- ローカルで試すとき（例：`127.0.0.1:8733`）は Service Worker が登録され、編集した資産が古いキャッシュで返ることがあります。開発者ツールの Application → Service Workers で登録を解除し、Storage でキャッシュを消してください。

## 不具合・脆弱性の連絡

不具合は GitHub の Issue へ。脆弱性は公開の Issue に書かず、[SECURITY.md](SECURITY.md) の手順に従ってください。寄稿は [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。

## ライセンス

[MIT License](LICENSE)。照合処理はブラウザの標準APIで実装しており、他のOSSのコードや依存パッケージは含みません（[ASSETS.md](ASSETS.md)）。名称「BSJ LAB」「MERYDS」「FVC」とロゴ・アイコン・スクリーンショットの使用許諾は、コードのライセンスとは別で、商標権の許諾は含みません。
