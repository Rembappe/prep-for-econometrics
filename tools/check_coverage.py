"""講義スライドの「見出し」と「赤字（強調）の語句」が、教材ページに載っているかを照合する。

使い方:
    pip install pdfplumber   # 未インストールのとき
    python3 tools/check_coverage.py <ページのHTML> <スライドのPDF> [<PDF> ...]

出力: スライドのページ番号ごとに、ページの本文に見つからなかった見出し・赤字の語句。
注意:
- 機械的な文字列照合なので、言い回しや表記が違うだけ（「長期国債」が表の中で「超長期 ＞ 長期」と書かれている等）でも
  「見つからない」と出る。出たものは必ず1つずつ本文を開いて確かめ、本当に抜けているものだけ足す。
- 黒字の本文だけで説明されている内容や、画像の中の文字は照合できない。スライドを1枚ずつ目で見る作業の代わりにはならない。
"""
import html
import re
import sys
import unicodedata

import pdfplumber

# PDF でよく出る「部首」の文字を通常の漢字に直す（NFKC で直らないもの）
RADICALS = str.maketrans({'⻑': '長', '⺠': '民', '⻄': '西', '⻘': '青', '⻝': '食', '⻤': '鬼', '⻩': '黄', '⻭': '歯'})


def norm(x):
    x = unicodedata.normalize('NFKC', x).translate(RADICALS)
    return re.sub(r'[\s・()（）「」、。,.:：]', '', x)


def is_red(c):
    return isinstance(c, (list, tuple)) and len(c) == 3 and c[0] > 0.6 and c[1] < 0.35 and c[2] < 0.35


def main():
    page_path, pdfs = sys.argv[1], sys.argv[2:]
    page = open(page_path, encoding='utf-8').read()
    page = re.sub(r'<svg.*?</svg>', ' ', page, flags=re.S)
    text = norm(html.unescape(re.sub(r'<[^>]+>', '', page)))
    total = 0
    for f in pdfs:
        print(f'===== {f}')
        with pdfplumber.open(f) as pdf:
            for pn, p in enumerate(pdf.pages, 1):
                words = p.extract_words(extra_attrs=['size'])
                if not words:
                    continue
                mx = max(w['size'] for w in words)
                title = norm(''.join(w['text'] for w in words if w['size'] >= mx - 0.5))
                reds, cur = [], ''
                for ch in p.chars:
                    if is_red(ch.get('non_stroking_color')):
                        cur += ch['text']
                    elif cur:
                        reds.append(cur); cur = ''
                if cur:
                    reds.append(cur)
                # 数式用の英字（数学用イタリック）だけの語句は飛ばす
                reds = [norm(r) for r in reds if len(norm(r)) >= 2 and not re.search('[\U0001D400-\U0001D7FF]', r)]
                miss = sorted({r for r in reds if r not in text})
                t_ok = (title[:5] in text) or (title[-5:] in text) or len(title) < 3
                if miss or not t_ok:
                    total += 1
                    tm = '' if t_ok else '  [見出しが見つからない]'
                    print(f'p.{pn} {title[:30]}{tm}' + (f'  赤字：{"、".join(miss)}' if miss else ''))
    print(f'確かめる候補：{total} ページ（1つずつ本文を開いて、本当に抜けているかを見る）')


if __name__ == '__main__':
    main()
