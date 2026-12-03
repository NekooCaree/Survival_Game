"""Check full-body rendering and visible post-quiz reactions in Chromium."""
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'test-results'
OUT.mkdir(exist_ok=True)

for mood in ['normal', 'happy', 'hurt', 'cold']:
    with Image.open(ROOT / f'public/assets/characters/char_{mood}_full.png') as image:
        assert image.mode == 'RGBA'
        assert image.size == (1024, 1536)
        alpha = image.getchannel('A')
        assert alpha.getpixel((0, 0)) == 0
        assert alpha.getpixel((image.width - 1, image.height - 1)) == 0
        histogram = alpha.histogram()
        assert histogram[0] > image.width * image.height * 0.4
        assert sum(histogram[240:]) > image.width * image.height * 0.15
        # Ignore near-transparent antialiasing pixels when checking silhouette margins.
        bounds = alpha.point(lambda value: 255 if value >= 240 else 0).getbbox()
        assert bounds[1] > 0 and bounds[3] < image.height, (mood, bounds)
print('PASS: all four PNG assets contain real alpha transparency and head/feet margins.')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    page.get_by_label('Nama petualang').fill('Karakter_8A')
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    page.wait_for_load_state('networkidle')
    character = page.get_by_test_id('explorer-character')
    expect(character).to_have_attribute('data-expression', 'normal')
    expect(page.locator('.portrait-frame')).to_have_count(0)
    assert page.locator('.character-sprite').evaluate("el => getComputedStyle(el).objectFit") == 'contain'
    assert page.locator('.character-sprite').evaluate("el => getComputedStyle(el).backgroundColor") == 'rgba(0, 0, 0, 0)'
    page.screenshot(path=str(OUT / 'character-desktop-normal.png'))

    page.get_by_role('button', name='Cari Perbekalan').click()
    page.locator('.answer-option').nth(0).click()
    page.wait_for_timeout(5200)  # Reading feedback must not consume the reaction timer.
    expect(character).to_have_attribute('data-reaction', 'idle')
    page.get_by_role('button', name='Lanjutkan', exact=True).click()
    expect(character).to_have_attribute('data-expression', 'happy')
    expect(character).to_have_attribute('data-reaction', 'correct')
    assert page.locator('.character-motion').evaluate('el => getComputedStyle(el).animationName') == 'explorer-celebrate'
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / 'character-desktop-correct.png'))
    expect(character).to_have_attribute('data-reaction', 'idle', timeout=6000)
    expect(character).to_have_attribute('data-expression', 'normal')

    page.set_viewport_size({'width': 667, 'height': 375})
    page.get_by_role('button', name='Cari Perbekalan').click()
    page.locator('.answer-option').nth(3).click()
    page.get_by_role('button', name='Lanjutkan', exact=True).click()
    expect(character).to_have_attribute('data-reaction', 'correct')
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / 'character-mobile-correct.png'))
    motion = page.locator('.character-motion').bounding_box()
    actions = page.locator('.action-panel').bounding_box()
    assert motion['y'] > 0
    assert motion['y'] + motion['height'] <= actions['y'] + 2, (motion, actions)

    page.get_by_role('button', name='Cari Perbekalan').click()
    page.locator('.answer-option').nth(3).click()
    page.get_by_role('button', name='Lanjutkan', exact=True).click()
    expect(character).to_have_attribute('data-expression', 'hurt')
    expect(character).to_have_attribute('data-reaction', 'wrong')
    assert page.locator('.character-motion').evaluate('el => getComputedStyle(el).animationName') == 'explorer-recover'
    page.wait_for_timeout(300)
    page.screenshot(path=str(OUT / 'character-mobile-wrong.png'))
    page.emulate_media(reduced_motion='reduce')
    assert page.locator('.character-motion').evaluate('el => getComputedStyle(el).animationName') == 'none'
    assert not errors, errors
    browser.close()
print('PASS: correct/wrong reactions, delayed feedback, repeat answers, expiry, mobile full-body fit and reduced motion.')
