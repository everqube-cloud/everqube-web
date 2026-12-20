"""Run against a local preview with Python Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import os, shutil, subprocess
root=os.environ.get('PREVIEW_URL','http://127.0.0.1:8561')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    for width in (360,390,768,1280):
        p=browser.new_page(viewport={'width':width,'height':860})
        p.set_default_timeout(8000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        for slug in ['cod-profit','discount','selling-price','roas','break-even','reorder']:
            p.goto(root+'/tools/'+slug+'/')
            assert p.locator('.planner-link a').count()==2,slug
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),slug
        p.locator('.planner-link a').last.click()
        assert p.locator('#unit').input_value()=='INR'
        assert p.locator('#count').inner_text()=='1 / 3'
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for d,amount in [(15,'1,275.00'),(20,'600.00'),(10,'1,950.00')]:
            p.locator('#choices button').filter(has_text=str(d)+'%').click()
            assert p.locator('#total').inner_text()==amount
            assert p.locator('#options').is_hidden()==(d!=10)
        p.click('#preview')
        assert 'public name' in p.inner_text('#notice')
        p.fill('#names input','Amber jar')
        p.fill('#shop','Summer <Studio>')
        with p.expect_popup() as event:
            p.click('#preview')
        q=event.value
        q.wait_for_load_state()
        assert q.locator('table tbody tr').count()==1
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert q.evaluate('getComputedStyle(document.body).color')=='rgb(20, 56, 50)'
        pdf=subprocess.check_output(['pdftotext','-','-'],input=q.pdf(display_header_footer=False))
        assert b'Amber jar' in pdf and b'450.00' in pdf,pdf
        assert all(x not in pdf.lower() for x in [b'candle',b'tote',b'mug',b'cost',b'margin',b'contribution',b'print /']),pdf
        q.close()
        p.fill('#source','sku,price,cost,fee_percent,minutes\n'+'\n'.join(f'Private{i},500,100,10,10' for i in range(4)))
        p.click('#run')
        assert p.locator('#names input').count()==3 and p.locator('#report').get_attribute('data-bulk')=='yes'
        p.fill('#source','bad')
        assert p.locator('#choices').is_hidden()
        p.click('#reset')
        assert p.locator('#unit').input_value()=='INR'
        p.goto(root+'/sale-planner/')
        assert p.locator('#count').inner_text()=='2 / 5'
        assert not errors,errors
        print(width,'passed')
        p.close()
    browser.close()
