# Prep For Tests

大学の授業の復習資料をまとめたサイト。Cloudflare Workers でこのリポジトリをそのまま公開している（ビルドなし。設定は `wrangler.jsonc`、公開しないファイルは `.assetsignore`）。前の URL（prep-for-econometrics.flick-tasks.workers.dev）は `redirect/` の小さな Worker で、古い Vercel の URL（prep-for-econometrics.vercel.app）は `vercel.json` で、新しい URL に転送している。

## 構成

```
index.html                 トップ（科目の一覧）
assets/style.css           トップと科目ページの共通デザイン
econometrics/index.html    計量経済学I の巻の一覧
econometrics/vol2/         vol.2（第5〜9回）
```

## 新しい教材を作るとき

`docs/教材づくり指示書.md` に手順とルールをまとめてある（Claude Code は `CLAUDE.md` 経由で自動で読む）。
ひな形：`templates/volume.html`・`templates/glossary-data.js`。共通の見た目と動き：`assets/volume.css`・`assets/volume.js`。
図の部品：`tools/svgkit.py`。表示の確認：`tools/check.py`。

## 巻を足すとき

1. `econometrics/vol2/index.html` を作る（巻のページは1ファイルで完結）
2. `econometrics/index.html` の巻一覧で vol.2 を「公開中」に書き換える
3. トップの `index.html` の本棚（`.spine`）を更新する

## 科目を足すとき

1. 科目のフォルダ（例：`microeconomics/`）を作り、`econometrics/index.html` をまねて一覧ページを置く
2. トップの `index.html` で `<a class="subject">` を1つコピーして書き換える

## 記号の辞書

- `assets/glossary.js` に、数式の記号の読み方・意味・説明へのリンクをまとめている
- 巻のページで `<script src="../../assets/glossary.js"></script>` を読み込むと、`<i>` で書いた記号が自動でタップできるようになる
- 新しい記号を使ったら `G` に1行足す。初めて出る場所では、本文でも意味を一言書く

## 公開ルール

- 各ページの冒頭に免責の注意書き（私的な教材を参考として公開／出題範囲・傾向・難易度は保証しない／結果に責任を負わない）を入れる

- 配布された演習問題を載せるときは、出典（授業名・回・担当教員作成）を明記する
- 講義スライドそのものは載せない
- 担当教員から求められたら、該当部分をすぐ削除する

## 掲示板

- 全体の掲示板：`board/index.html`（板の名前 `general`）
- 各巻の掲示板：各巻ページの末尾（vol.1 は `econometrics-vol1`）
- 画面：`assets/board.js` と `assets/board.css`
- サーバー側：`api/posts.js`（一覧・投稿）、`api/report.js`（通報）
- データベース：Supabase。テーブルは `supabase/setup.sql` で作る
- 環境変数（Cloudflare の Settings → Variables and Secrets。移行中は Vercel にも）：`PFT_DB_URL`（Supabase の Project URL）、`PFT_DB_KEY`（Supabase の secret の鍵）、`PFT_IP_SALT`（適当な長い文字列）

巻を足したら、`api/posts.js` の `BOARDS` に板の名前を1行足し、巻ページの末尾に
`<section class="board" data-board="板の名前"></section>` と board.js / board.css を置く。

投稿を消すとき：Supabase の Table Editor → `posts` → その行の `hidden` を `true` にする（または行を削除）。
