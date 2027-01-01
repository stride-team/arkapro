"""End-to-end review using a temporary Chrome profile. No WhatsApp navigation."""
from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit, parse_qs
import sys, json

source = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8139"
offline = source == "offline"
url = Path(environ.get("STANDALONE_FILE","ARKA-PRO.html")).resolve().as_uri()+"#" if offline else source.rstrip("/")
out = Path("review/results")/("offline" if offline else urlsplit(source).hostname)
out.mkdir(parents=True,exist_ok=True)
routes = json.loads(Path("src/routes.json").read_text(encoding="utf-8"))
constructor_url = "https://qr-code-zz.vercel.app/hangar/"
errors=[]
summary=[]
def capture(label):
    page.screenshot(path=out/(label+'.png'),animations="disabled")
def load(path):
    resp=page.goto(url+path,wait_until="load")
    if not offline:
        assert resp.status==200,(path,resp.status)
    else:
        page.wait_for_url(url+path)
    root=page.frame_locator("iframe") if offline else page
    expect(root.locator('html')).to_have_attribute('lang','ky' if path.startswith('/ky/') else 'ru')
    root.locator("body").first.wait_for()
    return root
def ready(root,id):
    expect(root.locator("body")).to_have_attribute("data-route",id)
    expect(root.locator("h1")).to_have_count(1)
    root.locator('h1').evaluate("h => h.ownerDocument.fonts.ready.then(()=>true)")
def draft(root):
    root.locator('button.sz-submit').click()
    msg=root.locator(".sz-draft")
    expect(msg).to_be_visible()
    text=msg.inner_text()
    dst=urlsplit(root.locator(".sz-send").get_attribute('href'))
    assert dst.scheme=='https' and dst.netloc=='wa.me' and dst.path=='/996503040685'
    assert parse_qs(dst.query)['text']==[text]
    return text
def check_event(r):
    if r.url.startswith('http') and (offline or urlsplit(r.url).netloc!=urlsplit(source).netloc):
        if offline or r.url != constructor_url or not r.is_navigation_request():
            errors.append('outbound '+r.url.split('?')[0])
    if r.method!='GET': errors.append('method '+r.method)
def check_title(root,width):
    for text in root.locator(".hero h1 b").all():
        box=text.bounding_box()
        assert 0<=box["x"] and box["x"]+box["width"]<=width,(width,box)
    expect(root.locator('.hero h1 b')).to_have_count(2)
def swipe(page,start,end,y):
    session=page.context.new_cdp_session(page)
    for t,x in [('touchStart',start),('touchMove',end),('touchEnd',end)]:
        session.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":[] if t=='touchEnd' else [{"x":x,"y":y}]})
    session.detach()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,channel='chrome')
    ctx=browser.new_context(offline=offline,has_touch=True, reduced_motion='reduce', locale='ru-RU')
    if not offline:
        ctx.route(constructor_url, lambda route: route.fulfill(content_type='text/html', body='<html lang="ru"><title>Конструктор</title></html>'))
    page=ctx.new_page()
    page.set_default_timeout(6500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('request',check_event)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    for width,height in ([(390,844)] if offline else [(320,640),(1440,900)]):
        page.set_viewport_size(dict(width=width,height=height))
        for name,meta in routes.items():
            path='/' if name=='home' else '/'+name+'/'
            root=load(path)
            ready(root,meta['id'])
            for lang in ['ru','ky']:
                expect(root.locator("html")).to_have_attribute('lang',lang)
                ready(root,meta['id'])
                assert root.locator("title").text_content()==meta[lang]['title']
                expect(root.locator('footer a[href^="tel:"]')).to_have_count(2)
                expect(root.locator('footer')).to_contain_text("Портфолио")
                expect(root.locator('header .brand img')).to_have_attribute('alt','ARKA PRO')
                assert root.locator('body').evaluate('b=>b.ownerDocument.documentElement.scrollWidth')<=width+1,(name,lang,width)
                if name=='home': check_title(root,width)
                if name in ['home','sklady','tehnologiya','galereya','razmery'] and lang=='ru':
                    page.wait_for_timeout(120)
                    capture(f"{width}-{lang}-{name}")
                    if name=='home':
                        root.locator("footer").scroll_into_view_if_needed()
                        capture(f"{width}-{lang}-footer")
                summary.append((width,lang,name))
                if lang=='ru':
                    root.locator('a.language').click()
            print('OK',width,path,'ru + ky',flush=True)
    page.set_viewport_size(dict(width=390,height=844))
    for name,usage in [('sport','sport'),('proizvodstvo','factory'),('sklady','warehouse'),('selhoztehnika','farm')]:
        root=load('/'+name+'/')
        ready(root,usage)
        root.locator('.subhero .btn').click()
        ready(root,'size')
        expect(root.locator('[data-sz-use="'+usage+'"]')).to_have_attribute('aria-pressed','true')
        root.locator('input[name=width]').fill('20,5')
        root.locator('input[name=length]').fill('30')
        root.locator('[name=city]').fill('Ош')
        root.locator('textarea').fill('Ворота & свет')
        expect(root.locator('output')).to_contain_text('615')
        actual=draft(root)
        assert '615 м²' in actual and '20,5 × 30' in actual and root.locator('.sz-model-name').inner_text() in actual
        page.keyboard.press("Escape")
        expect(root.locator("button.sz-submit")).to_be_focused()
        root.locator('a.language').click()
        expect(root.locator('html')).to_have_attribute('lang','ky')
        expect(root.locator('output')).to_contain_text('615')
        expect(root.locator('[data-sz-use="'+usage+'"]')).to_have_attribute('aria-pressed','true')
        actual=draft(root)
        assert 'Ош' in actual and 'Ворота & свет' in actual and '615 м²' in actual and 'Саламат' in actual
        root.locator('.sz-edit').click()
        root.locator('[data-sz-size="20,40"]').click()
        expect(root.locator("output")).to_contain_text("800")
        assert '800 м²' in draft(root)
        page.keyboard.press('Escape')
        root.locator('input[name=unknown]').check()
        root.locator('a.language').click()
        expect(root.locator('html')).to_have_attribute('lang','ru')
        expect(root.locator('[name=width]')).to_be_disabled()
        actual=draft(root)
        assert 'пока не определены' in actual and 'м²' not in actual and '800' not in actual
        page.keyboard.press("Escape")
        root.locator('input[name=unknown]').uncheck()
        for bad in ['0','-1','1,234','10000.01','abc']:
            root.locator('[name=width]').fill(bad)
            root.locator('button.sz-submit').click()
            expect(root.locator('.sz-error')).to_be_visible()
            expect(root.locator('.sz-dialog')).not_to_be_visible()
        print('OK draft',name,flush=True)
    root=load('/')
    ready(root,'home')
    page.wait_for_load_state('networkidle')
    root.locator('.hamb').click()
    expect(root.locator('#panel')).to_be_visible()
    expect(root.locator('#panel')).to_contain_text("Портфолио")
    page.keyboard.press('Escape')
    expect(root.locator('.hamb')).to_be_focused()
    root.locator('.reveal').click()
    expect(root.locator('.reveal')).to_have_attribute('aria-pressed','true')
    root.locator('.reveal').press('Escape')
    expect(root.locator('.reveal')).to_have_attribute('aria-pressed','false')
    root.locator('.reveal').click()
    root.locator('.next').click()
    expect(root.locator('#num')).to_have_text('02')
    expect(root.locator('.reveal')).to_be_hidden()
    expect(root.locator('.scene-link:visible')).to_have_attribute('href','/sport/')
    expect(root.locator('.main-action')).to_have_attribute('href','/razmery/?type=sport')
    root.locator('.next').press('ArrowRight')
    expect(root.locator('#num')).to_have_text('03')
    swipe(page,300,50,500)
    expect(root.locator('#num')).to_have_text('04')
    expect(root.locator('.scene-link:visible')).to_have_attribute('href','/selhoztehnika/')
    root.locator('.next').click()
    expect(root.locator('.reveal')).to_be_visible()
    expect(root.locator('.reveal')).to_have_attribute('aria-pressed','false')
    root.locator('.how').click()
    expect(root.locator('canvas')).to_be_in_viewport()
    expect(root.locator('[data-rotate]')).to_be_hidden()
    root.locator('[data-phase="2"]').click()
    expect(root.locator('[data-arch-wrap]')).to_have_attribute('data-current','2')
    page.emulate_media(reduced_motion="no-preference")
    expect(root.locator('[data-rotate]')).to_be_visible()
    root.locator('[data-rotate]').click()
    expect(root.locator('[data-rotate]')).to_have_attribute('aria-pressed','false')
    root.locator('canvas').press('ArrowRight')
    root.locator('[data-turn="-1"]').click()
    root.locator('canvas').scroll_into_view_if_needed()
    page.wait_for_timeout(360)
    capture("model")
    root.locator("a[href*='razmery/?w=20']").click()
    expect(root.locator('output')).to_contain_text('800')
    root=load('/galereya/')
    ready(root,'gallery')
    for kind in ['in','out','all']:
        root.locator('[data-filter="'+kind+'"]').click()
        expect(root.locator('.shot:visible')).to_have_count(6 if kind=='all' else 3)
    first=root.locator('.shot').first
    first.click()
    expect(root.locator('.lightbox')).to_be_visible()
    img=root.locator('.lightbox img')
    before=img.get_attribute('src')
    page.keyboard.press("ArrowRight")
    assert img.get_attribute('src')!=before
    swipe(page,45,300,450)
    expect(img).to_have_attribute('src',before)
    page.keyboard.press("Escape")
    expect(first).to_be_focused()
    if errors:print(errors[:6])
    assert not errors
    (out/'results.json').write_text(json.dumps({'pages':summary,'errors':errors,'types':4,'area':[615,800],'unknown':True,'model':True,'swipes':True,'gallery':True},ensure_ascii=False,indent=2),encoding='utf8')
    print('OK',source,len(summary),'page checks + interactive tests')
    browser.close()
