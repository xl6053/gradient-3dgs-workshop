"""Verify the actual double-click file:// experience, with networking disabled."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

file = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2] / 'gradient-3dgs-workshop-offline.html'

def setrange(page, name, value):
    page.locator('#' + name).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}', str(value))

def languages(page):
    for locale in ['pt-BR', 'zh-CN', 'en']:
        page.locator('#language').select_option(locale)
        assert page.locator('html').get_attribute('lang') == locale

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
    context = browser.new_context(offline=True,viewport={'width':1440,'height':1050})
    page = context.new_page()
    errors, requests = [], []
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('request',lambda request:requests.append(request.url) if request.url.startswith(('http:','https:')) else None)
    page.goto(file.resolve().as_uri(),wait_until='load')
    assert page.locator('#controls h2').count() == 1
    assert not page.locator('#webgl-error').is_visible()
    languages(page)
    page.locator('#manual').click()
    assert page.locator('#blueprint-modal').is_visible()
    page.locator('#close-manual').click()
    page.locator('#action').click()
    assert page.locator('[data-tab="q"]').is_visible()
    for tab,control,value in [('q','q-yaw',32),('s','scale-0',1.4),('mu','mu-0',.3),('sh','sh-k',.7),('o','opacity',.8)]:
        page.locator('[data-tab="' + tab + '"]').click()
        setrange(page,control,value)
        languages(page)
    assert page.locator('#action').is_enabled()
    page.locator('#action').click()
    page.wait_for_selector('[data-part="q"]')
    for part in ['q','s']:
        page.locator('[data-part="' + part + '"]').click()
        page.locator('[data-slot="' + part + '"]').click()
    page.locator('#action').click()
    languages(page)
    page.locator('#camera-hint').click()
    for key,value in [('yaw',22),('pitch',-10),('roll',6)]:setrange(page,'cam-'+key,value)
    assert page.locator('.axis-gear.aligned').count() == 3
    page.locator('#action').click()
    for i,answer in enumerate(['fx/z','0','-fx*x/z2','0','fy/z','-fy*y/z2']):
        page.locator('[data-derivative="' + str(i) + '"]').select_option(answer)
    page.locator('#check-jacobian').click()
    languages(page)
    page.locator('#action').click()
    page.locator('[data-move="2,-1"]').click()
    page.locator('[data-move="1,-1"]').click()
    languages(page)
    assert page.locator('#progress-count').inner_text() == '5 / 5'
    page.locator('#action').click()
    assert 'System online' in page.locator('#lesson-badge').inner_text()
    page.locator('#language').select_option('zh-CN')
    page.screenshot(path='/tmp/gradient-offline-file-finish.png',full_page=True)
    page.reload(wait_until='load')
    assert page.locator('#progress-count').inner_text() == '5 / 5'
    assert page.locator('html').get_attribute('lang') == 'zh-CN'
    page.locator('#action').click()
    page.locator('#reset').click()
    assert page.locator('#controls h2').count() == 1
    assert not requests,requests
    assert not errors,errors
    browser.close()
    print('PASS: file:// with no network, WebGL, all buttons and five stages, three languages, handbook, saved progress and reload; no script errors.')
