"""Capture the public site. Requires Playwright Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parents[1] / 'docs/screenshots'
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto('https://guardian-vault-onyx.vercel.app/')
    page.evaluate('document.fonts.ready')
    def snap(name):
        page.mouse.move(0, 0)
        page.wait_for_timeout(350)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out / f'{name}.png')
    snap('home')
    page.locator('#demo').click()
    page.locator('#next').wait_for()
    for i in range(10):
        page.locator('#next:not([aria-disabled])').wait_for()
        snap(i)
        page.locator('#next').click()
    page.locator('#live').click()
    page.locator('#example').click()
    page.wait_for_function("!document.querySelector('#example').disabled")
    assert 'did not respond' not in page.locator('#result').inner_text()
    snap('lookup')
    browser.close()
