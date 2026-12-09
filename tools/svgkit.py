"""図の部品（模式図用の SVG を作る小さな道具）

使い方：
  python3 tools/svgkit.py            … 下の example() の SVG を表示
  自分の図は、この部品を import して関数を書き、出てきた <svg>…</svg> を
  <figure class="fig" id="fv-名前"> の中に貼る。

ルール
- 色は CSS の変数だけ（INK 濃い / INK2 本文 / INK3 薄い / LINE 罫線 / P2 面）。黒の単色で、強弱は濃淡で。
- viewBox は横 720 が基準。文字は 12〜15。
- 正確なグラフでなくてよい。見てほしい所（記号が指す部分）に名前を書き込むことを優先する。
- 例題・演習と同じ数字で描く。
- 下付き文字は SUB('X1') を使う（μ+SUB('X1') → μ_X1 の見た目）。
"""
import math
INK='var(--ink)';INK2='var(--ink2)';INK3='var(--ink3)';LINE='var(--line)';P2='var(--panel2)';BG='var(--bg)'
def T(x,y,s,size=14,fill=INK2,anchor='start',w=None):
    fw=f' font-weight="{w}"' if w else ''
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{fw}>{s}</text>'
def L(x1,y1,x2,y2,c=INK,w=1.5,dash=None,mk=None):
    d=f' stroke-dasharray="{dash}"' if dash else ''
    m=f' marker-end="url(#{mk})"' if mk else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"{d}{m}/>'
def C(x,y,r=5,fill=BG,c=INK): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke="{c}" stroke-width="1.5"/>'
def DM(x,y): return f'<rect x="{x-7:.1f}" y="{y-7:.1f}" width="14" height="14" transform="rotate(45 {x:.1f} {y:.1f})" fill="{P2}" stroke="{INK}" stroke-width="1.5"/>'
def defs(mid):
    return f'<defs><marker id="{mid}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{INK}"/></marker></defs>'
def svg(w,h,label,body): return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">'+''.join(body)+'</svg>'


def SUB(s): return f'<tspan dy="4" font-size="10">{s}</tspan><tspan dy="-4"> </tspan>'

def arrow_marker_id(name): return 'ar-'+name   # 図ごとに別の id にする（同じページで重ならないように）

def example():
    """2本の平行線と、その間隔に名前を付けた図の例"""
    mid=arrow_marker_id('ex')
    X=lambda x:70+x*62; Y=lambda y:280-(y-10)*3.0
    b=[defs(mid), L(70,280,690,280,INK3,1), L(70,20,70,280,INK3,1), T(380,308,'x',13,anchor='middle')]
    b.append(L(X(0),Y(22),X(9),Y(58),INK3,2)); b.append(L(X(0),Y(66),X(6),Y(90),INK,2))
    b.append(L(X(4),Y(38),X(4),Y(82)-6,INK,3,None,mid))
    b.append(T(X(4)+10,Y(60),'β'+SUB('2')+' = 同じ x での2本の差',14,INK,w='600'))
    return svg(720,320,'2本の平行線の間隔が β2 であることを示す図',b)

if __name__=='__main__':
    print(example())
