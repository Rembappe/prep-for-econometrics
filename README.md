# Prep For Tests

大学の授業の復習資料をまとめたサイト。Vercel でこのリポジトリをそのまま公開している（ビルドなし）。

## 構成

```
index.html                 トップ（科目の一覧）
assets/style.css           トップと科目ページの共通デザイン
econometrics/index.html    計量経済学I の巻の一覧
econometrics/vol1/         vol.1（第5〜9回）
```

## 巻を足すとき

1. `econometrics/vol2/index.html` を作る（巻のページは1ファイルで完結）
2. `econometrics/index.html` の巻一覧で vol.2 を「公開中」に書き換える
3. トップの `index.html` の本棚（`.spine`）を更新する

## 科目を足すとき

1. 科目のフォルダ（例：`microeconomics/`）を作り、`econometrics/index.html` をまねて一覧ページを置く
2. トップの `index.html` で `<a class="subject">` を1つコピーして書き換える

## 公開ルール

- 講義資料や小テストの問題文は載せない。解説と自作の問題だけにする
- 問題番号や選択肢の正誤が分かる書き方をしない
