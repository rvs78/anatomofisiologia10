# Prova: carregar una partida des de la ruta, la barra inferior i el menú (escriptori i mòbil) i descarregar el PDF.
# Ús: python3 tests/pdf_load.py URL fitxer_partida.json carpeta_sortida
import asyncio, sys, os
from playwright.async_api import async_playwright
URL, GAME, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
errors = []

async def login(p, email):
    await p.fill('[name=name]', 'Prova Nova'); await p.fill('[name=email]', email); await p.fill('[name=password]', 'alumnesfar')
    await p.click('#login button[type=submit]'); await p.wait_for_timeout(700)
    if await p.locator('.modal').count(): await p.click('.modal [data-close]')

async def load_via(p, selector):
    async with p.expect_file_chooser() as fc: await p.click(selector)
    f = await fc.value; await f.set_files(GAME); await p.wait_for_timeout(900)

async def run(mobile):
    tag = 'mobil' if mobile else 'escriptori'
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 860}, is_mobile=mobile, has_touch=mobile, accept_downloads=True)
        p = await ctx.new_page()
        p.on('pageerror', lambda e: (errors.append(f'{tag} pageerror: {e}'), print('   !! pageerror', e, (e.stack or '')[:300])))
        p.on('console', lambda m: m.type == 'error' and errors.append(f'{tag} console: {m.text}'))
        p.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await p.goto(URL); await p.wait_for_timeout(1200)
        await login(p, 'altre.alumne@isvh.cat')
        await p.screenshot(path=f'{OUT}/{tag}-1-ruta-abans.png')
        # 1) des de la ruta
        await load_via(p, '[data-loadgame]')
        name = await p.text_content('.hello p'); pts = await p.text_content('.hellostats')
        print(tag, 'ruta →', name.strip(), '|', ' '.join(pts.split()))
        await p.screenshot(path=f'{OUT}/{tag}-2-ruta-carregada.png')
        # 2) des de la barra inferior
        await load_via(p, '#savebar [data-load]'); print(tag, 'barra inferior → ok', await p.text_content('.hello p'))
        # 3) des del menú de la capçalera
        if mobile: await p.click('[data-t="menu"]'); await p.wait_for_timeout(200)
        await p.screenshot(path=f'{OUT}/{tag}-3-menu.png')
        await load_via(p, '[data-t="load"]'); print(tag, 'menú → ok', await p.text_content('.hello p'))
        # informe i PDF
        await p.click('[data-s="report"]'); await p.wait_for_timeout(900)
        async with p.expect_download(timeout=90000) as dl: await p.click('[data-pdf]')
        d = await dl.value; path = f'{OUT}/{tag}-{d.suggested_filename}'; await d.save_as(path)
        await p.wait_for_timeout(500)
        print(tag, 'PDF →', d.suggested_filename, os.path.getsize(path), 'bytes |', (await p.text_content('[data-pdfmsg]')).strip()[:90])
        await p.screenshot(path=f'{OUT}/{tag}-4-informe.png')
        await b.close()

async def main():
    await run(False); await run(True)
    print('ERRORS:', errors or 'cap')
asyncio.run(main())
