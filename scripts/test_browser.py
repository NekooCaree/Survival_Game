"""Browser regression checks. Run against npm run dev on port 5173."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'test-results'
OUT.mkdir(exist_ok=True)
QUESTIONS = {q['id']: q for q in json.loads((ROOT / 'src/data/questions.json').read_text(encoding='utf-8'))}
NODES = json.loads((ROOT / 'src/data/nodes.json').read_text(encoding='utf-8'))
URL = 'http://localhost:5173'

def screenshot(page, name):
    page.evaluate('async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))) }')
    page.screenshot(path=str(OUT / f'{name}.png'))

def one_modal(page):
    expect(page.get_by_role('dialog')).to_have_count(1)

def quiz_fits(page, label):
    page.evaluate('async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))) }')
    dimensions = page.locator('.quiz-modal, .quiz-question, .quiz-answers').evaluate_all('(els) => els.map(el => ({name: el.className, height: el.clientHeight, scroll: el.scrollHeight}))')
    if not all(d['scroll'] <= d['height'] + 2 for d in dimensions):
        screenshot(page, 'quiz-overflow')
        raise AssertionError((label, dimensions))
    panel = page.get_by_role('dialog').bounding_box()
    for element in page.locator('.quiz-modal button').all():
        box = element.bounding_box()
        assert box and box['y'] + box['height'] <= panel['y'] + panel['height'] + 2, (label, box, panel)

def answer(page, question_id, correct=True):
    question = QUESTIONS[question_id]
    page.get_by_role('button', name='Cari Perbekalan').click()
    one_modal(page)
    expect(page.locator('.quiz-question h2')).to_have_text(question['question'])
    expect(page.locator('.answer-option')).to_have_count(4)
    quiz_fits(page, question_id + ': unanswered')
    index = question['correctIndex'] if correct else (question['correctIndex'] + 1) % 4
    page.locator('.answer-option').nth(index).click()
    expect(page.get_by_text('Tepat sekali! +100 poin' if correct else 'Belum tepat. Stamina −10', exact=True)).to_be_visible()
    quiz_fits(page, question_id + ': answered')
    assert page.locator('.answer-option:not([disabled])').count() == 0
    page.get_by_role('button', name='Lanjutkan', exact=True).click()

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    page = context.new_page()
    errors, console_errors, failed_responses, audio_requests = [], [], [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)
    page.on('response', lambda response: failed_responses.append(f'{response.status} {response.url}') if response.status >= 400 else None)
    page.on('request', lambda request: audio_requests.append(request.url) if '/audio/' in request.url else None)
    page.goto(URL)
    page.wait_for_load_state('networkidle')
    expect(page).to_have_title('Ekspedisi Rimba: Survival IPA')
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    expect(page.get_by_role('alert')).to_contain_text('2–20')
    page.get_by_label('Nama petualang').fill('Rimba_8A')
    page.get_by_role('button', name='Panduan bermain').click()
    one_modal(page)
    page.keyboard.press('Tab')
    assert page.get_by_role('dialog').evaluate('(el) => el.contains(document.activeElement)')
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_have_count(0)
    page.get_by_role('button', name='Papan peringkat', exact=True).click()
    expect(page.get_by_text('Jejak pertama menantimu.')).to_be_visible()
    page.get_by_role('button', name='Tutup', exact=True).click()
    page.get_by_role('button', name='Bisukan suara').click()
    assert page.evaluate("localStorage.getItem('edugame_muted')") == 'true'
    page.get_by_role('button', name='Aktifkan suara').click()
    screenshot(page, 'final-desktop-start')
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    expect(page.get_by_role('heading', name='Basecamp Pendakian')).to_be_visible()
    expect(page.locator('.player-badge')).to_contain_text('Rimba_8A')
    page.get_by_role('button', name='Tas Survival').click()
    expect(page.get_by_text('Petualangan baru, tas masih kosong.')).to_be_visible()
    page.get_by_role('button', name='Kembali menjelajah').click()
    page.get_by_role('button', name='Periksa ransel tercecer').click()
    one_modal(page)
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_have_count(0)
    page.set_viewport_size({'width': 667, 'height': 375})
    screenshot(page, 'final-small-game')
    for node_index in range(4):
        for question_id in NODES[node_index]['availableQuestionIds']:
            answer(page, question_id)
        expect(page.get_by_role('button', name='Pos Selesai Dipelajari')).to_be_disabled()
        if node_index == 1:
            page.get_by_role('button', name='Tas Survival').click()
            one_modal(page)
            ration = page.locator('.inventory-item').filter(has=page.get_by_role('heading', name='Ransum & Air Mineral'))
            ration.get_by_role('button', name='Pakai', exact=True).click()
            expect(page.get_by_role('dialog').get_by_test_id('stat-stamina')).to_have_text('100%')
            expect(ration).to_have_count(0)
            screenshot(page, 'final-mobile-inventory')
            page.get_by_role('button', name='Tutup', exact=True).click()
        page.get_by_role('button', name='Lanjut ke Pos Berikutnya').click()
        one_modal(page)
        expect(page.get_by_role('dialog')).to_have_attribute('aria-label', 'Tantangan alam')
        screenshot(page, f'final-mobile-event-{node_index}')
        page.get_by_role('button', name='Gunakan').click()
    expect(page.get_by_text('EKSPEDISI BERHASIL', exact=True)).to_be_visible()
    expect(page.locator('.result-facts')).to_contain_text('100%')
    expect(page.locator('.result-facts')).to_contain_text('12/12 benar')
    screenshot(page, 'final-mobile-victory')
    students = page.evaluate("JSON.parse(localStorage.getItem('edugame_students'))")
    assert len(students) == 1 and students[0]['victories'] == 1 and students[0]['expeditions'] == 1, students
    assert students[0]['bestScore'] > 1500
    page.set_viewport_size({'width': 1440, 'height': 900})
    screenshot(page, 'final-desktop-victory')
    page.get_by_role('button', name='Lihat Papan Peringkat').click()
    expect(page.locator('.own-row')).to_contain_text('Rimba_8A')
    screenshot(page, 'final-leaderboard')
    page.get_by_role('button', name='Tutup', exact=True).click()
    page.get_by_role('button', name='Main Lagi').click()
    expect(page.get_by_test_id('score')).to_have_text('0')
    expect(page.get_by_test_id('stat-hp')).to_have_text('100%')
    page.reload()
    expect(page.get_by_text('Selamat datang kembali, Rimba_8A!')).to_be_visible()
    expect(page.get_by_text('1 ekspedisi selesai', exact=True)).to_be_visible()
    page.set_viewport_size({'width': 667, 'height': 375})
    screenshot(page, 'final-mobile-returning')
    page.get_by_role('button', name='Ganti Akun', exact=True).click()
    expect(page.get_by_label('Nama petualang')).to_have_value('')
    page.get_by_label('Nama petualang').fill('rimba_8a')
    expect(page.get_by_text('Selamat datang kembali, Rimba_8A!')).to_be_visible()
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    expect(page.locator('.welcome-toast')).to_contain_text('Skor tertinggi')
    assert len(page.evaluate("JSON.parse(localStorage.getItem('edugame_students'))")) == 1
    page.reload()
    page.get_by_role('button', name='Ganti Akun', exact=True).click()
    page.get_by_label('Nama petualang').fill('Rimba_7B')
    page.get_by_role('button', name='Kelas 7', exact=True).click()
    page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    for node_index in range(2):
        for question_id in NODES[node_index]['availableQuestionIds']:
            answer(page, question_id, correct=False)
        page.get_by_role('button', name='Lanjut ke Pos Berikutnya').click()
        if node_index == 0:
            expect(page.get_by_role('button', name='Bertahan Tanpa Alat')).to_be_visible()
            page.get_by_role('button', name='Bertahan Tanpa Alat').click()
    expect(page.get_by_text('PERJALANAN ADALAH PELAJARAN', exact=True)).to_be_visible()
    expect(page.locator('.result-facts')).to_contain_text('0%')
    screenshot(page, 'final-mobile-gameover')
    students = page.evaluate("JSON.parse(localStorage.getItem('edugame_students'))")
    assert len(students) == 2
    loser = next(student for student in students if student['username'] == 'Rimba_7B')
    assert loser['grade'] == 7 and loser['expeditions'] == 1 and loser['victories'] == 0
    page.get_by_role('button', name='Lihat Papan Peringkat').click()
    expect(page.locator('tbody tr')).to_have_count(1)
    page.get_by_role('button', name='Semua kelas').click()
    expect(page.locator('tbody tr')).to_have_count(2)
    expect(page.locator('tbody tr').first).to_contain_text('Rimba_8A')
    page.get_by_role('button', name='Tutup', exact=True).click()
    page.get_by_role('button', name='Ke Basecamp').click()
    for width, height, name in [(390, 844, 'final-portrait'), (768, 1024, 'final-tablet-portrait')]:
        page.set_viewport_size({'width': width, 'height': height})
        expect(page.get_by_text('Putar HP kamu ke posisi mendatar (Landscape) untuk memulai ekspedisi')).to_be_visible()
        screenshot(page, name)
    page.get_by_role('button', name='Cara memutar layar').click()
    expect(page.get_by_text('Aktifkan Rotasi Otomatis', exact=False)).to_be_visible()
    assert not errors, errors
    assert not console_errors, console_errors
    assert not failed_responses, failed_responses
    assert not audio_requests, audio_requests
    print('PASS: victory, gameover, 18 quiz answers, equipment, consumables, account switch, persistence, sorting, mute, focus and orientation.')

    # Intentional asset failures must leave useful fallbacks instead of broken images.
    fallback = browser.new_context(viewport={'width': 844, 'height': 390})
    fallback.route('**/assets/backgrounds/*', lambda route: route.abort())
    fallback.route('**/assets/characters/*', lambda route: route.abort())
    fallback.route('**/assets/icons/*', lambda route: route.abort())
    fallback_page = fallback.new_page()
    fallback_errors = []
    fallback_page.on('pageerror', lambda error: fallback_errors.append(str(error)))
    fallback_page.goto(URL)
    fallback_page.get_by_label('Nama petualang').fill('Fallback_9')
    fallback_page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
    fallback_page.wait_for_load_state('networkidle')
    expect(fallback_page.locator('.scene > .image-fallback')).to_be_visible()
    expect(fallback_page.locator('.character-motion > .image-fallback')).to_be_visible()
    for question_id in NODES[0]['availableQuestionIds']:
        answer(fallback_page, question_id)
    fallback_page.get_by_role('button', name='Tas Survival').click()
    fallback_page.wait_for_load_state('networkidle')
    assert fallback_page.locator('img').evaluate_all('(images) => images.every(img => img.complete && img.naturalWidth > 0)')
    screenshot(fallback_page, 'final-fallback-inventory')
    assert not fallback_errors, fallback_errors
    print('PASS: missing background, character and item images recover without JavaScript errors.')

    # Corrupt and blocked browser storage should not prevent play.
    for mode in ['corrupt', 'blocked']:
        recovery = browser.new_context(viewport={'width': 1440, 'height': 900})
        if mode == 'corrupt':
            recovery.add_init_script("localStorage.setItem('edugame_students', '{invalid json')")
        else:
            recovery.add_init_script("Storage.prototype.getItem = () => { throw new Error('Storage blocked') }; Storage.prototype.setItem = () => { throw new Error('Storage blocked') }; Storage.prototype.removeItem = () => { throw new Error('Storage blocked') }")
        recovery_page = recovery.new_page()
        recovery_page.goto(URL)
        recovery_page.get_by_label('Nama petualang').fill('Recovery_8')
        recovery_page.get_by_role('button', name='Masuk & Mulai Ekspedisi').click()
        expect(recovery_page.get_by_role('heading', name='Basecamp Pendakian')).to_be_visible()
        recovery.close()
    print('PASS: corrupt and unavailable localStorage recover safely.')
    context.close()
    fallback.close()
    browser.close()
