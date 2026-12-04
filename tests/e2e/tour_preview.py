"""Browser tests: modules in search, file preview before import/discard, welcome tour.
Run from the repo root:  python3 tests/e2e/tour_preview.py"""
import http.server, threading, functools, json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/app/index.html' % srv.server_address[1]
FAILS = []
def check(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(extra)) if (extra and not cond) else ''))
    if not cond: FAILS.append(name)

def mod(i, code, name, h):
    return {'id': 'm%d' % i, 'code': code, 'name': name, 'kw': name.lower(), 'h': h, 'units': 4, 'titles': ['One', 'Two', 'Three', 'Four'], 'base': {}}
STATE = {'schema': 1, 'name': 'T', 'activeSem': 's1', 'sems': [{'id': 's1', 'name': 'Sem 1', 'start': '2026-09-14', 'demo': False, 'finished': False,
  'modules': [mod(1, 'NET', 'Networks', 215), mod(2, 'STAT', 'Statistics', 20)]}]}

def pdf_bytes():
    objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count=1>>'.replace('Count=1', 'Count 1'),
            '<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', None, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']
    stream = 'BT /F1 24 Tf 20 100 Td (Hello preview) Tj ET'
    objs[3] = '<</Length %d>>\nstream\n%s\nendstream' % (len(stream), stream)
    out = '%PDF-1.4\n'; offs = []
    for i, o in enumerate(objs):
        offs.append(len(out)); out += '%d 0 obj\n%s\nendobj\n' % (i + 1, o)
    x = len(out)
    out += 'xref\n0 %d\n0000000000 65535 f \n' % (len(objs) + 1) + ''.join('%010d 00000 n \n' % o for o in offs)
    out += 'trailer\n<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF' % (len(objs) + 1, x)
    return out.encode('latin-1')

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1100, 'height': 900}, locale='en-US')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.evaluate("s=>{localStorage.setItem('booklyn:state',JSON.stringify(s));}", dict(STATE, onb=True, tour=True)); pg.reload(); pg.wait_for_timeout(600)

    # 1. campus no longer shows the module grid; search lists modules
    check('campus has no module grid', pg.locator('.modwrap').count() == 0)
    check('campus: no module dropdown', pg.locator('#quickmod').count() == 0)
    pg.goto(URL + '#/search'); pg.wait_for_timeout(500)
    check('search browse lists both modules', pg.locator('.modwrap').count() == 2)
    check('module card has a building and its hue', pg.locator('.modwrap .mbld svg').count() == 2 and pg.locator('.modwrap[style*="--h:20"]').count() == 1)
    pg.fill('#sq', 'stat'); pg.wait_for_timeout(300)
    check('typing finds the module as a card', pg.locator('.modwrap').count() == 1 and 'Statistics' in pg.inner_text('.modwrap'))
    pg.click('.modwrap .modcard'); pg.wait_for_timeout(400)
    check('card opens the module', '#/m/m2' in pg.url)
    # quick bar search from campus goes to search with the word
    pg.goto(URL + '#/'); pg.wait_for_timeout(400)
    pg.fill('#qs', 'net'); pg.press('#qs', 'Enter'); pg.wait_for_timeout(400)
    check('campus search shows module result', pg.locator('.modwrap').count() == 1 and '#/search' in pg.url)

    # 2. preview a pending file, then import it
    pg.goto(URL + '#/port'); pg.wait_for_timeout(300)
    pg.set_input_files('#fi', [{'name': 'NET Week 1 Notes.txt', 'mimeType': 'text/plain', 'buffer': b'Hello router world. The packet travels.'},
                               {'name': 'NET Week 2 Slides.pdf', 'mimeType': 'application/pdf', 'buffer': pdf_bytes()},
                               {'name': 'Other Week 3 Misc.txt', 'mimeType': 'text/plain', 'buffer': b'Spare file to discard.'}]); pg.wait_for_timeout(1500)
    check('rows have a Preview button', pg.locator('[data-a="prev"]').count() >= 1, pg.locator('[data-a="prev"]').count())
    pass
    pg.wait_for_timeout(300)
    row = pg.locator('.pfile', has_text='NET Week 1 Notes.txt').first
    row.locator('[data-a="prev"]').click(); pg.wait_for_timeout(700)
    check('preview dialog opens with text', pg.locator('.pv').count() == 1 and 'Hello router world' in pg.inner_text('.pv'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    check('Escape closes the preview and nothing was imported', pg.locator('.pv').count() == 0 and pg.evaluate("document.querySelectorAll('.pfile').length") >= 3)
    row = pg.locator('.pfile', has_text='NET Week 2 Slides.pdf').first
    row.locator('[data-a="prev"]').click(); pg.wait_for_timeout(2500)
    check('PDF preview renders a page image', pg.locator('.pv .pvimgs img').count() == 1)
    pg.click('[data-a="previmp"]'); pg.wait_for_timeout(1500)
    check('import from preview imports only that file', pg.locator('.pv').count() == 0 and pg.locator('.pfile', has_text='NET Week 2 Slides.pdf').count() == 0 and pg.locator('.pfile', has_text='NET Week 1 Notes.txt').count() == 1)
    # 3. discard from preview needs a confirmation
    pg.locator('.pfile', has_text='Other Week 3 Misc.txt').first.locator('[data-a="prev"]').click(); pg.wait_for_timeout(600)
    pg.click('[data-a="prevdisc"]'); pg.wait_for_timeout(200)
    check('discard asks first', 'cannot be undone' in pg.inner_text('.pv'))
    pg.click('[data-a="prevdiscno"]'); pg.wait_for_timeout(200)
    check('cancel keeps the file', pg.locator('.pv').count() == 1)
    pg.click('[data-a="prevdisc"]'); pg.click('[data-a="prevdiscyes"]'); pg.wait_for_timeout(1200)
    check('discard removes the file', pg.locator('.pfile', has_text='Other Week 3 Misc.txt').count() == 0 and pg.locator('.pv').count() == 0)

    # 4. welcome tour on a brand new account
    ctx2 = b.new_context(viewport={'width': 1100, 'height': 900}, locale='en-US'); pg2 = ctx2.new_page()
    pg2.on('pageerror', lambda e: errs.append(str(e)))
    pg2.goto(URL); pg2.evaluate("s=>localStorage.setItem('booklyn:state',JSON.stringify(s))", STATE); pg2.reload(); pg2.wait_for_timeout(700)
    check('tour starts by itself for a new account', pg2.locator('.tour').count() == 1 and 'Your city' in pg2.inner_text('.tour'))
    pg2.click('.tour [data-a="tournext"]'); pg2.wait_for_timeout(200)
    check('step 2 highlights the Port button', pg2.locator('.navbtn.tourhl').count() >= 1 and 'Port' in pg2.inner_text('.tour'))
    for _ in range(5):
        pg2.click('.tour [data-a="tournext"]'); pg2.wait_for_timeout(100)
    check('tour finishes and stays gone', pg2.locator('.tour').count() == 0)
    pg2.wait_for_timeout(500); pg2.reload(); pg2.wait_for_timeout(500)
    check('tour does not come back', pg2.locator('.tour').count() == 0)
    pg2.goto(URL + '#/settings'); pg2.wait_for_timeout(400)
    pg2.click('[data-a="tourstart"]'); pg2.wait_for_timeout(400)
    check('tour can be repeated from settings', pg2.locator('.tour').count() == 1)
    pg2.keyboard.press('Escape'); pg2.wait_for_timeout(200)
    check('Escape closes the tour', pg2.locator('.tour').count() == 0)
    check('no page errors', not errs, errs)
    b.close()
print('FAILS:', FAILS); sys.exit(1 if FAILS else 0)
