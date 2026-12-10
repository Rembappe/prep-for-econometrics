"""表示の確認：ページをスマホ幅（390px）とPC幅（1200px）で開き、
- ページのエラー
- 横にはみ出している要素
- タップ辞書に載っていない記号（<i> のうち点線が付かなかったもの）
を一覧にし、指定した図・要素のスクリーンショットを tools/shots/ に保存する。

使い方（リポジトリの一番上で）：
  pip install playwright --break-system-packages && python3 -m playwright install chromium   # 初回だけ
  python3 tools/check.py econometrics/vol1/ fv-beta2 d9-1
"""
import asyncio, sys, os, subprocess, time
from playwright.async_api import async_playwright

PAGE = sys.argv[1] if len(sys.argv) > 1 else ''
IDS = sys.argv[2:]
PORT = 8765

async def main():
    os.makedirs('tools/shots', exist_ok=True)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get('PFT_CHROMIUM') or None)
            for w in (390, 1200):
                pg = await b.new_page(viewport={'width': w, 'height': 900})
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto(f'http://localhost:{PORT}/{PAGE}')
                await pg.wait_for_timeout(1000)
                over = await pg.evaluate("""() => [...document.querySelectorAll('main *')]
                  .filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !e.closest('.scroll, .eq, .toc, svg'); })
                  .slice(0, 10).map(e => e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 30))""")
                miss = await pg.evaluate("""() => [...new Set([...document.querySelectorAll('main i')]
                  .filter(e => !e.closest('.gl, summary, h2, h3, h4, .toc, label, button, .nogl'))
                  .map(e => e.textContent.trim() + (e.nextSibling && e.nextSibling.tagName === 'SUB' ? '_' + e.nextSibling.textContent : '')))]""")
                print(f'--- 幅 {w}px')
                print('ページのエラー:', errs or 'なし')
                print('はみ出し:', over or 'なし')
                if w == 390:
                    print('辞書に無い記号:', ' '.join(miss) if miss else 'なし')
                for i in IDS:
                    loc = pg.locator('#' + i)
                    if await loc.count():
                        await pg.evaluate(f"document.querySelectorAll('#{i} details').forEach(d => d.open = true)")
                        await loc.screenshot(path=f'tools/shots/{i}_{w}.png')
                        print('保存:', f'tools/shots/{i}_{w}.png')
                    else:
                        print('見つからない id:', i)
            await b.close()
    finally:
        srv.terminate()

asyncio.run(main())
