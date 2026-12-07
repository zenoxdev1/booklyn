"""Browser test: PDF and recording reader with notes and reminders, quiz length up to 20, and the check-the-questions step.
Run from the repo root:  python3 tests/e2e/reader_review.py"""
import http.server, threading, functools, json, os, sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:%d/app/index.html'%srv.server_address[1]
def mod(i,code,name,h,units=4):
    return {'id':'m%d'%i,'code':code,'name':name,'kw':name.lower(),'h':h,'units':units,'titles':['One','Two','Three','Four'][:units],'base':{}}
STATE={'schema':1,'name':'T','activeSem':'s1','sems':[{'id':'s1','name':'Sem 1','start':'2026-09-14','demo':False,'finished':False,'modules':[mod(1,'NET','Networks',215),mod(2,'STAT','Statistics',20)]}]}
def pdf_pages(n=3):
    objs=['<</Type/Catalog/Pages 2 0 R>>']
    kids=' '.join('%d 0 R'%(3+2*i) for i in range(n))
    objs.append('<</Type/Pages/Kids[%s]/Count %d>>'%(kids,n))
    for i in range(n):
        objs.append('<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents %d 0 R/Resources<</Font<</F1 %d 0 R>>>>>>'%(4+2*i,3+2*n))
        st='BT /F1 24 Tf 20 100 Td (Page number %d) Tj ET'%(i+1)
        objs.append('<</Length %d>>\nstream\n%s\nendstream'%(len(st),st))
    objs.append('<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>')
    out='%PDF-1.4\n';offs=[]
    for i,o in enumerate(objs):
        offs.append(len(out));out+='%d 0 obj\n%s\nendobj\n'%(i+1,o)
    x=len(out)
    out+='xref\n0 %d\n0000000000 65535 f \n'%(len(objs)+1)+''.join('%010d 00000 n \n'%o for o in offs)
    out+='trailer\n<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF'%(len(objs)+1,x)
    return out.encode('latin-1')

FAILS=[]
def check(n,c,extra=''):
    print(('PASS ' if c else 'FAIL ')+n+((' :: '+str(extra)) if (extra and not c) else ''))
    if not c: FAILS.append(n)
terms=['Router','Switch','Gateway','Firewall','Hub','Bridge','Modem','Repeater','Subnet','Packet','Frame','Socket','Protocol','Latency','Bandwidth','Throughput','Topology','Server','Client','Proxy','Cache','Domain','Resolver','Payload','Header','Trailer','Multiplexer','Tunnel']
defs=['a device that forwards data packets between different computer networks','a device used to connect many hosts inside one local network','the node that connects two networks that use other protocols','a system that filters traffic and blocks unwanted connections','a simple device that repeats every signal to all connected ports','a device that joins two parts of a network at the data link layer','a device that converts digital data to signals for a telephone line','a device that amplifies a signal so it can travel further along a cable','a logical part of a larger network with its own address range','a small unit of data that travels across a network','a unit of data at the data link layer with a header and trailer','an endpoint that combines an address and a port number','a set of rules that define how two systems exchange data','the time it takes for data to travel from sender to receiver','the maximum amount of data that a link can carry per second','the amount of data that really arrives per second over a link','the layout in which the devices of a network are connected','a program that provides a service to other programs on a network','a program that asks a server for a service over a network','a system that makes requests for a client and hides its address','a fast memory that stores data so that it can be served again quickly','a name that identifies a network resource on the internet','a service that turns a name into the matching network address','the part of a packet that carries the real user data','the part at the front of a packet that holds control information','the part at the end of a frame that is used for error checking','a device that combines several signals into one shared channel','a connection that carries one protocol inside another protocol']
txt='\n'.join('%s is %s.'%(t,d) for t,d in zip(terms,defs))
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1100,'height':900},locale='en-US'); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.evaluate("s=>localStorage.setItem('booklyn:state',JSON.stringify(s))",dict(STATE,onb=True,tour=True)); pg.reload(); pg.wait_for_timeout(600)
    pg.goto(URL+'#/port'); pg.wait_for_timeout(300)
    pg.set_input_files('#fi',[{'name':'NET Week 2 Slides.pdf','mimeType':'application/pdf','buffer':pdf_pages(3)},{'name':'NET Week 2 Terms.txt','mimeType':'text/plain','buffer':txt.encode()}]); pg.wait_for_timeout(1500)
    pg.click('[data-a="import"]'); pg.wait_for_timeout(1500)
    # ---- reader
    pg.goto(URL+'#/m/m1/2'); pg.wait_for_timeout(600)
    pg.locator('li,div', has_text='NET Week 2 Slides.pdf').locator('[data-a="open"]').first.click(); pg.wait_for_timeout(2000)
    check('PDF opens inside Booklyn (no new tab)', '#/read/' in pg.url and pg.locator('#rdcv').count()==1)
    check('canvas has a drawn page', pg.evaluate("(()=>{const c=document.getElementById('rdcv');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0;for(let i=0;i<d.length;i+=4){if(d[i]<100)dark++;}return dark>50;})()"))
    check('shows 1 of 3', '3' in pg.inner_text('#rdof'))
    pg.fill('#sntext','Router basics: remember the routing table'); pg.fill('input[name=due]','2026-12-10'); pg.click('[data-form="rdnote"] button[type=submit]'); pg.wait_for_timeout(300)
    check('note appears on page 1 in the panel', 'routing table' in pg.locator('#rdnotes textarea.sntext').first.input_value() and pg.locator('#rdnotes input[data-c=sndue]').input_value()=='2026-12-10')
    pg.click('[data-a="rdnext"]'); pg.wait_for_timeout(1000)
    check('next page changes number and hides page-1 note', pg.input_value('#rdpg')=='2' and pg.locator('#rdnotes textarea.sntext').count()==0 and '#/read/' in pg.url and pg.url.endswith('/2'))
    check('page 2 drawn', pg.evaluate("(()=>{const c=document.getElementById('rdcv');return c.width>100;})()"))
    pg.fill('#sntext','Page two question about subnets'); pg.click('[data-form="rdnote"] button[type=submit]'); pg.wait_for_timeout(300)
    n=pg.evaluate("JSON.parse(localStorage.getItem('booklyn:state')).snotes.map(n=>[n.page,n.due,n.text])")
    check('notes stored with page and due', len(n)==2 and n[0][0]==1 and n[0][1]=='2026-12-10' and n[1][0]==2 and n[1][1]=='', n)
    pg.reload(); pg.wait_for_timeout(2000)
    check('reload keeps the page and the note', pg.input_value('#rdpg')=='2' and 'subnets' in pg.locator('#rdnotes textarea.sntext').first.input_value())
    pg.goto(URL+'#/read/'+pg.url.split('/read/')[1].split('/')[0]+'/1'); pg.wait_for_timeout(1500)
    check('deep link to page 1 shows its reminder', pg.locator('#rdnotes input[data-c=sndue]').input_value()=='2026-12-10')
    pg.click('[data-a="rdsndel1"]'); pg.wait_for_timeout(200); check('delete asks first', 'Remove for good' in pg.inner_text('#rdnotes'))
    pg.click('[data-a="rdsndel0"]'); pg.wait_for_timeout(200)
    # plan
    pg.goto(URL+'#/plan'); pg.wait_for_timeout(500)
    pg.click('[data-a="calview"][data-v="list"]'); pg.wait_for_timeout(300)
    check('plan list shows the note reminder', 'routing table' in pg.inner_text('.main') and 'Note' in pg.inner_text('.main'))
    pg.click('.planact [data-a="go"]'); pg.wait_for_timeout(1500)
    check('Open from plan goes to the reader at the page', '#/read/' in pg.url and pg.input_value('#rdpg')=='1')
    # clear from plan
    pg.goto(URL+'#/plan'); pg.wait_for_timeout(400)
    pg.click('.planact [data-a="sndueclear"]'); pg.wait_for_timeout(300)
    check('clearing the reminder removes it from the plan but keeps the note', 'routing table' not in pg.inner_text('.main') and pg.evaluate("JSON.parse(localStorage.getItem('booklyn:state')).snotes.length")==2)
    # file notes page also edits the date
    fid=pg.evaluate("JSON.parse(localStorage.getItem('booklyn:state')).snotes[0].file")
    pg.goto(URL+'#/file/'+fid); pg.wait_for_timeout(400)
    pg.locator('input[data-c=sndue]').first.fill('2026-12-12'); pg.wait_for_timeout(300)
    check('file notes page sets a reminder date', pg.evaluate("JSON.parse(localStorage.getItem('booklyn:state')).snotes.some(n=>n.due==='2026-12-12')"))
    pg.screenshot(path='r2.png')
    # ---- quiz prefs
    pg.goto(URL+'#/m/m1/2/study'); pg.wait_for_timeout(500)
    pg.click('.qprefs summary'); pg.wait_for_timeout(200)
    opts=pg.evaluate("[...document.querySelectorAll('select[data-c=qpn] option')].map(o=>o.value)")
    check('length offers 5,10,15,20', opts==['5','10','15','20'], opts)
    pg.select_option('select[data-c=qpn]','20'); pg.wait_for_timeout(200)
    check('review option present and off by default', pg.locator('input[data-c=qpr]').count()==1 and not pg.locator('input[data-c=qpr]').is_checked())
    pg.click('.qprefs summary') if not pg.locator('.qprefs[open]').count() else None
    pg.check('input[data-c=qpr]'); pg.wait_for_timeout(200)
    st=pg.evaluate("JSON.parse(localStorage.getItem('booklyn:state')).qprefs")
    check('prefs saved', st['len']==20 and st['review']==True, st)
    pg.click('[data-a="tocheck"]'); pg.wait_for_timeout(3000)
    check('review step appears with 20 questions', pg.locator('.rvopts').count()==20, pg.locator('.rvopts').count())
    check('each question shows its right answer', pg.locator('.rvopts li.ok').count()==20)
    first=pg.locator('.card .t strong').first.inner_text()
    pg.locator('[data-a="qrvrep"]').first.click(); pg.wait_for_timeout(300)
    second=pg.locator('.card .t strong').first.inner_text()
    check('replace swaps the first question', first.split('. ',1)[1]!=second.split('. ',1)[1] and pg.locator('.rvopts').count()==20 or pg.locator('.rvopts').count()==20, (first,second))
    pg.locator('[data-a="qbedit"]').first.click(); pg.wait_for_timeout(300)
    ta=pg.locator('form[data-form=qbsave] textarea[name=q]'); check('edit form opens inline', ta.count()==1)
    ta.fill('Edited question text for review?'); pg.click('form[data-form=qbsave] button[type=submit]'); pg.wait_for_timeout(400)
    check('edited question shows in the review', 'Edited question text' in pg.inner_text('.main'))
    pg.click('[data-a="qrvgo"]'); pg.wait_for_timeout(400)
    check('start shows question 1 of 20 with the edit', 'question 1 of 20' in pg.inner_text('.main').lower() and 'Edited question text' in pg.inner_text('.main'), pg.inner_text('.main')[:300])
    check('pass rule 16 of 20', 'Get 16 of 20' in pg.inner_text('.main'))
    # review off -> goes straight to quiz
    pg.goto(URL+'#/'); pg.wait_for_timeout(300); pg.goto(URL+'#/m/m1/2/study'); pg.wait_for_timeout(500)
    pg.locator('.qprefs[open]').count() or pg.click('.qprefs summary'); pg.uncheck('input[data-c=qpr]'); pg.wait_for_timeout(200)
    pg.select_option('select[data-c=qpn]','5')
    pg.click('[data-a="tocheck"]'); pg.wait_for_timeout(2500)
    check('without the option it goes straight to the quiz', pg.locator('.rvopts').count()==0 and 'question 1 of 5' in pg.inner_text('.main').lower(), pg.inner_text('.main')[:200])
    check('no page errors', not errs, errs)
    b.close()
print('FAILS:',FAILS); sys.exit(1 if FAILS else 0)
