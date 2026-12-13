# Partida completa amb Playwright: entrada → fonaments → 3 fases (amb errors i pistes) → consulta → informe (PDF).
# Ús: python3 tests/e2e.py [URL] [carpeta de captures]   ·   MOBILE=1 per a mòbil   ·   LANG=es per a castellà
import asyncio, os, sys, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8777/'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'shots'
MOBILE = os.environ.get('MOBILE') == '1'
LANG = os.environ.get('LANG_APP', 'ca')
os.makedirs(OUT, exist_ok=True)
errors = []

async def shot(p, name, full=False):
    await p.wait_for_timeout(350)
    await p.screenshot(path=f'{OUT}/{name}.png', full_page=full)

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844} if MOBILE else {'width': 1366, 'height': 860}, device_scale_factor=2 if MOBILE else 1, is_mobile=MOBILE, has_touch=MOBILE, accept_downloads=True)
        p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
        p.on('console', lambda m: m.type == 'error' and errors.append(f'console: {m.text}'))
        await p.goto(URL + f'?lang={LANG}')
        await p.wait_for_timeout(1800)
        await shot(p, '01-login')
        await p.click('[data-a11y]'); await shot(p, '01b-accessibilitat'); await p.click('.modal [data-close]')
        await p.fill('[name=name]', 'Laia Prova Garcia'); await p.fill('[name=email]', 'laia.prova@isvh.cat'); await p.fill('[name=password]', 'malament')
        await p.click('#login button[type=submit]'); await shot(p, '02-login-error')
        await p.fill('[name=password]', 'alumnesfar'); await p.click('#login button[type=submit]')
        await p.wait_for_timeout(600); await shot(p, '03-instruccions')
        for _ in range(5): await p.click('.modal [data-next]')
        await shot(p, '04-instruccions-6'); await p.click('.modal [data-next]')
        await shot(p, '05-ruta')
        await p.click('[data-s=basics]'); await p.wait_for_timeout(500)
        await p.click('.demoword'); await shot(p, '06-fonaments', True)
        await p.click('[data-go]')
        data = await p.evaluate("import('./data/content.js').then(m => JSON.parse(JSON.stringify(m.PHASES)))")
        for ph in data:
            await p.wait_for_timeout(400)
            # fitxa: intentar continuar sense girar → avís; girar les 5
            await p.click('[data-next]')
            for k in range(5):
                await p.click(f'.flip[data-k="{k}"] .front')
                await p.wait_for_timeout(150)
            if ph['id'] == 'sufixos': await shot(p, '07-fitxa', True)
            await p.click('.flip[data-k="0"] [data-unflip]')
            await p.click('[data-next]'); await p.wait_for_timeout(300)
            if ph['id'] == 'sufixos': await shot(p, '08-truc', True)
            await p.click('[data-next]')
            for n, it in enumerate(ph['items']):
                await p.wait_for_timeout(250)
                lang = LANG
                tag = f"{ph['id']}-{n+1:02d}-{it['type']}"
                wrong_first = n in (1, 4, 9)
                if n == 2: await p.click('[data-hint]')
                t = it['type']
                if t == 'mcq':
                    if wrong_first:
                        await p.click('.opt:not([data-i="0"])'); await p.wait_for_timeout(200)
                        if ph['id'] == 'sufixos': await shot(p, f'ex-{tag}-error')
                    await p.click('.opt[data-i="0"]')
                elif t == 'tf':
                    if wrong_first:
                        for r, row in enumerate(it['rows']): await p.click(f'.tfrow[data-r="{r}"] .tfb[data-v="{0 if row[1] else 1}"]')
                        await p.click('[data-check]'); await p.wait_for_timeout(300)
                        if ph['id'] == 'sufixos': await shot(p, f'ex-{tag}-error')
                    for r, row in enumerate(it['rows']):
                        if await p.locator(f'.tfrow[data-r="{r}"].locked').count() == 0:
                            await p.click(f'.tfrow[data-r="{r}"] .tfb[data-v="{1 if row[1] else 0}"]')
                    await p.click('[data-check]')
                elif t == 'match':
                    for i in range(len(it['pairs'])):
                        await p.click(f'[data-l="{i}"]'); await p.click(f'[data-r="{i}"]')
                    if ph['id'] == 'sufixos': await shot(p, f'ex-{tag}-pairs')
                    await p.click('[data-check]')
                elif t == 'bins':
                    for i, (c, bi) in enumerate(it['chips']):
                        await p.click(f'.chip[data-c="{i}"]'); await p.click(f'.bin[data-b="{bi}"]')
                    if ph['id'] == 'sufixos': await shot(p, f'ex-{tag}-placed')
                    await p.click('[data-check]')
                elif t == 'build':
                    parts = it.get('partsEs') if lang == 'es' and it.get('partsEs') else it['parts']
                    if wrong_first:
                        await p.click('.tiles .tile[data-id="x0"]'); await p.click('.tiles .tile[data-id="t1"]'); await p.click('[data-check]'); await p.wait_for_timeout(1100)
                    for i in range(len(parts)): await p.click(f'.tiles .tile[data-id="t{i}"]')
                    if ph['id'] == 'sufixos': await shot(p, f'ex-{tag}-built')
                    await p.click('[data-check]')
                elif t == 'type':
                    if wrong_first:
                        await p.fill('.typefield input', 'no ho sé'); await p.click('[data-check]'); await p.wait_for_timeout(200)
                    await p.fill('.typefield input', it['accept'][lang][0]); await p.click('[data-check]')
                await p.wait_for_timeout(250)
                if ph['id'] == 'sufixos' or n in (7,): await shot(p, f'ex-{tag}')
                await p.click('[data-next]')
            await p.wait_for_timeout(600); await shot(p, f"09-resum-{ph['id']}", True)
            await p.click('[data-next]')
        # consulta
        cases = await p.evaluate("import('./data/cases.js').then(m => JSON.parse(JSON.stringify(m.CASES)))")
        for i, c in enumerate(cases):
            await p.wait_for_timeout(500)
            if i == 0: await shot(p, '10-consulta-arriba')
            await p.click('[data-panel] [data-n]'); await p.wait_for_timeout(1500)
            if i == 0: await shot(p, '11-consulta-full', True)
            if i in (0, 2):
                await p.fill('.notif textarea', 'és una cosa del cos que fa mal' if i == 0 else 'tens el coll inflamat i vermell'); await p.click('[data-send]'); await p.wait_for_timeout(1800)
                await shot(p, f'12-consulta-{c["id"]}-revisa')
                await p.click('[data-help]'); await p.wait_for_timeout(200)
            await p.fill('.notif textarea', c['model'][LANG]); await p.click('[data-send]'); await p.wait_for_timeout(2600)
            if i == 0: await shot(p, '13-consulta-entes')
            await p.click('[data-go]'); await p.wait_for_timeout(1500)
            if i == 0: await shot(p, '14-recepta')
            await p.click('[data-panel] [data-n]'); await p.wait_for_timeout(400)
            if i == 1:
                wrong = [m for m in c['shelf'] if m != c['rx']['med']][0]
                await p.click(f'.shelfbtn[data-m="{wrong}"]'); await p.wait_for_timeout(300)
            if i == 0: await shot(p, '15-prestatge')
            await p.click(f'.shelfbtn[data-m="{c["rx"]["med"]}"]'); await p.wait_for_timeout(1800)
            await shot(p, f'16-lliura-{c["id"]}')
            await p.click('[data-panel] [data-n]')
        await p.wait_for_timeout(500); await shot(p, '17-final')
        await p.click('[data-rep]'); await p.wait_for_timeout(800)
        await shot(p, '18-informe', True)
        # desa/descarrega la partida
        async with p.expect_download() as dl: await p.click('#savebar [data-export]')
        d = await dl.value; await d.save_as(f'{OUT}/partida.json')
        await p.emulate_media(media='print')
        await p.pdf(path=f'{OUT}/informe.pdf', format='A4', print_background=True)
        await p.emulate_media(media='screen')
        # recàrrega: la sessió continua
        await p.reload(); await p.wait_for_timeout(1200); await shot(p, '19-recarrega')
        await p.go_back(); await p.wait_for_timeout(600); await shot(p, '20-enrere')
        st = await p.evaluate("JSON.parse(localStorage.getItem('desxifra-v1:laia.prova@isvh.cat'))")
        print('punts', st['game'], 'fases', {k: v.get('done') for k, v in st['phases'].items()}, 'consulta', st['consult']['done'])
        await b.close()
    print('ERRORS:', errors if errors else 'cap')

asyncio.run(main())
