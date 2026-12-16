import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1024,'height':1024})
        for src,out,size,omit in [('icon.svg','../icon.png',1024,False),('adaptive-foreground.svg','../adaptive-icon.png',1024,True),('splash-mark.svg','../splash-icon.png',1024,True),('icon.svg','../favicon.png',96,False),('host-placeholder.svg','../shrimpy.png',768,False)]:
            await pg.set_viewport_size({'width':size,'height':size})
            svg=open(src).read().replace("width='1024' height='1024'",f"width='{size}' height='{size}'")
            await pg.set_content(f"<html><body style='margin:0;background:transparent'>{svg}</body></html>")
            await pg.screenshot(path=out, omit_background=omit)
        await b.close()
asyncio.run(main())
