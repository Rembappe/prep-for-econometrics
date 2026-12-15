"""配布資料との重なりを調べる：ページの文章のうち、配布資料（PDF から取り出した文章）と
同じ文字の並びが多いブロックを、重なりの割合が高い順に表示する。
問題文・選択肢が上位に出たら、場面・数字・聞き方を変えて書き直す（指示書 2-12）。
公式だけのブロック（β1 = Cov/Var など）が出るのは問題ない。

使い方（リポジトリの一番上で）：
  python3 tools/compare_materials.py econometrics/vol1/index.html materials/econometrics
  （第2引数のフォルダの中の .pdf と .txt をすべて読む。PDF は pdftotext が必要）
"""
import re, sys, os, glob, html, unicodedata, subprocess

def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = s.replace('，', '、').replace(',', '、').replace('．', '。')
    s = re.sub(r'\s', '', s)
    return s.replace('−', '-').replace('–', '-')

def read_materials(d):
    out = []
    for f in sorted(glob.glob(os.path.join(d, '**', '*'), recursive=True)):
        if f.lower().endswith('.pdf'):
            out.append(subprocess.run(['pdftotext', f, '-'], capture_output=True, text=True).stdout)
        elif f.lower().endswith('.txt'):
            out.append(open(f, errors='ignore').read())
    return norm(''.join(out))

def main():
    page, mdir = sys.argv[1], sys.argv[2]
    N, TH = 12, 0.45
    mat = read_materials(mdir)
    sh = set(mat[i:i + N] for i in range(len(mat) - N))
    h = open(page).read()
    h = re.sub(r'<svg.*?</svg>|<script.*?</script>|<style.*?</style>', '', h, flags=re.S)
    h = re.sub(r'</?(p|li|div|td|th|h\d|summary|tr|figcaption)[^>]*>|<span class="(exp|rd)">', '\n', h)
    h = html.unescape(re.sub(r'<[^>]+>', '', h))
    rows = []
    for blk in h.split('\n'):
        b = norm(blk)
        if len(b) < N + 8: continue
        g = [b[i:i + N] for i in range(len(b) - N + 1)]
        r = sum(x in sh for x in g) / len(g)
        if r >= TH: rows.append((r, blk.strip()[:120]))
    for r, t in sorted(rows, reverse=True): print(f'{r:.2f}  {t}')
    print(f'重なり {TH:.0%} 以上のブロック：{len(rows)} 個')

if __name__ == '__main__':
    main()
