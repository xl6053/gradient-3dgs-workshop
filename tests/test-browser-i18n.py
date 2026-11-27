"""Run against the local server: python tests/test-browser-i18n.py (requires Playwright)."""
import os
from playwright.sync_api import sync_playwright

URL = os.environ.get('WORKSHOP_TEST_URL', 'http://127.0.0.1:4173/')
LOCALES = ['en', 'pt-BR', 'zh-CN']

def setrange(page, name, value):
    page.locator('#' + name).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}', str(value))

def assert_localized(page):
    page.wait_for_timeout(40)
    missing = page.evaluate('async()=>[...(await import("./i18n.js")).missingTranslations]')
    assert not missing, missing

def switch_all(page):
    for locale in LOCALES:
        page.locator('#language').select_option(locale)
        assert page.locator('html').get_attribute('lang') == locale
        assert_localized(page)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), locale
    page.locator('#language').select_option('en')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1440,'height':1050})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    assert page.locator('html').get_attribute('lang') == 'en'
    assert 'Gaussian' in page.title()
    switch_all(page)
    page.screenshot(path='/tmp/gradient-multilingual-en.png', full_page=True)
    page.locator('#action').click()
    for tab, control, value in [('q','q-yaw',32),('s','scale-0',1.4),('mu','mu-0',.3),('sh','sh-k',.7),('o','opacity',.8)]:
        page.locator('[data-tab="' + tab + '"]').click()
        setrange(page, control, value)
        page.evaluate('window.savedControl = document.querySelector("#' + control + '")')
        switch_all(page)
        assert page.locator('#' + control).input_value() == str(value)
        assert page.evaluate('window.savedControl === document.querySelector("#' + control + '")')
    assert page.locator('#progress-count').inner_text() == '1 / 5'
    page.locator('#action').click()
    page.wait_for_selector('[data-part="q"]')
    for part in ['μ','SH','o']:
        page.locator('[data-part="' + part + '"]').click()
        page.locator('[data-slot="q"]').click()
        switch_all(page)
    for part in ['q','s']:
        page.locator('[data-part="' + part + '"]').click()
        page.locator('[data-slot="' + part + '"]').click()
    switch_all(page)
    assert page.locator('#progress-count').inner_text() == '2 / 5'
    page.locator('#action').click()
    page.locator('#camera-hint').click()
    switch_all(page)
    assert 'Calibration plate' in page.locator('#cam-status').inner_text()
    for key, value in [('yaw',22),('pitch',-10),('roll',6)]:
        setrange(page,'cam-' + key,value)
        switch_all(page)
        assert page.locator('#cam-' + key).input_value() == str(value)
    assert page.locator('#progress-count').inner_text() == '3 / 5'
    assert page.locator('.axis-gear.aligned').count() == 3
    page.locator('#language').select_option('pt-BR')
    page.screenshot(path='/tmp/gradient-multilingual-pt-camera.png',full_page=True)
    page.locator('#action').click()
    page.locator('#check-jacobian').click()
    switch_all(page)
    for i, answer in enumerate(['fx/z','0','-fx*x/z2','0','fy/z','-fy*y/z2']):
        page.locator('[data-derivative="' + str(i) + '"]').select_option(answer)
    page.locator('#check-jacobian').click()
    setrange(page,'depth',7)
    ellipse_before=page.locator('#projection ellipse').first.get_attribute('rx')
    switch_all(page)
    assert page.locator('#depth').input_value() == '7'
    assert page.locator('#projection ellipse').first.get_attribute('rx') == ellipse_before
    assert page.locator('#progress-count').inner_text() == '4 / 5'
    page.locator('#action').click()
    switch_all(page)
    page.locator('[data-move="2,-1"]').click()
    order_before=page.locator('.drag-item strong').all_text_contents()
    page.locator('#language').select_option('pt-BR')
    assert page.locator('.drag-item strong').all_text_contents() == ['Vermelho-coral','Verde-menta','Azul-lago']
    page.locator('#language').select_option('en')
    assert page.locator('.drag-item strong').all_text_contents() == order_before
    page.locator('[data-move="1,-1"]').click()
    switch_all(page)
    assert page.locator('#progress-count').inner_text() == '5 / 5'
    page.locator('#action').click()
    switch_all(page)
    assert 'System online' in page.locator('#lesson-badge').inner_text()
    page.locator('#manual').click()
    switch_all(page)
    assert page.locator('#blueprint-modal').is_visible()
    page.keyboard.press('Escape')
    page.locator('#language').select_option('pt-BR')
    page.reload(wait_until='networkidle')
    assert page.locator('#language').input_value() == 'pt-BR'
    assert page.locator('html').get_attribute('lang') == 'pt-BR'
    assert page.locator('#progress-count').inner_text() == '5 / 5'
    for width in [390,320,768]:
        page.set_viewport_size({'width':width,'height':844})
        for stage in range(1,6):
            page.locator('[data-stage="' + str(stage) + '"]').click()
            switch_all(page)
        page.locator('#language').select_option('pt-BR')
        page.screenshot(path='/tmp/gradient-multilingual-pt-mobile-' + str(width) + '.png',full_page=True)
    assert not errors, errors
    assert_localized(page)
    browser.close()
    print('PASS: all stages in all three languages, live state preservation, nested labels, hints, handbook, persistence and responsive layouts; no browser errors.')
