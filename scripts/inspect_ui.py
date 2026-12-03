from pathlib import Path
from playwright.sync_api import sync_playwright

output = Path('test-results')
output.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    page.screenshot(path=str(output / 'desktop-start.png'))
    print('Initial buttons:', page.get_by_role('button').all_text_contents())
    for width, height, name in [(844, 390, 'mobile-start'), (667, 375, 'small-start'), (390, 844, 'portrait'), (768, 1024, 'tablet-portrait')]:
        page.set_viewport_size({'width': width, 'height': height})
        page.screenshot(path=str(output / f'{name}.png'))
    page.set_viewport_size({'width': 1440, 'height': 900})
    page.get_by_label('Nama petualang').fill('Rimba_8A')
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    page.wait_for_timeout(550)
    page.screenshot(path=str(output / 'desktop-game.png'))
    page.get_by_role('button', name='Cari Perbekalan').click()
    page.screenshot(path=str(output / 'desktop-quiz.png'))
    page.set_viewport_size({'width': 844, 'height': 390})
    page.screenshot(path=str(output / 'mobile-quiz.png'))
    page.locator('.answer-option').first.click()
    page.screenshot(path=str(output / 'mobile-quiz-answer.png'))
    print('Dialog dimensions:', page.locator('[role=dialog]').evaluate('(el) => ({client: el.clientHeight, scroll: el.scrollHeight, width: el.clientWidth})'))
    print('Errors:', errors)
    browser.close()
