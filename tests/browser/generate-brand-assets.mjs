import {chromium} from '@playwright/test'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const assetDir = path.join(repo, 'cookbook/static/assets/modern-ui')
const previewDir = process.env.BRAND_PREVIEW_DIR ?? '/tmp/recipes-goal03b-branding-review'
const fontPath = path.join(repo, 'cookbook/static/fonts/Inter-4.1-Variable.woff2')
const geometryPath = path.join(assetDir, 'tandoor-mark-source.svg')

await mkdir(assetDir, {recursive: true})
await mkdir(previewDir, {recursive: true})

const source = await readFile(geometryPath, 'utf8')
const geometry = Object.fromEntries([...source.matchAll(/<path id="(lid|vessel)" d="([^"]+)"\/>/g)]
  .map(([, id, pathData]) => [id, pathData]))
for (const part of ['lid', 'vessel']) {
  if (!geometry[part]) throw new Error(`Missing canonical ${part} geometry in ${geometryPath}`)
}

const pathMarkup = ({lid, vessel}) => `<path d="${lid}"/><path d="${vessel}"/>`
const makeMark = (title, color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title"><title id="title">${title}</title><g fill="${color}">${pathMarkup(geometry)}</g></svg>\n`
const makeWordmark = (title, markColor, textColor) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 240" role="img" aria-labelledby="title"><title id="title">${title}</title><g transform="translate(24 0) scale(.44)" fill="${markColor}">${pathMarkup(geometry)}</g><text x="285" y="174" fill="${textColor}" font-family="Inter, ui-sans-serif, sans-serif" font-size="148" font-weight="650" letter-spacing="-8">tandoor</text></svg>\n`
const lightMark = makeMark('Tandoor cooking pot mark', '#41694E')
const darkMark = makeMark('Tandoor cooking pot mark', '#A4CDA9')
const monoMark = makeMark('Tandoor cooking pot mark', '#222B24')
const maskableMark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title"><title id="title">Tandoor maskable cooking pot mark</title><rect width="512" height="512" fill="#41694E"/><g transform="translate(92 92) scale(.64)" fill="#fff">${pathMarkup(geometry)}</g></svg>\n`
const lightWordmark = makeWordmark('tandoor', '#41694E', '#222B24')
const darkWordmark = makeWordmark('tandoor', '#A4CDA9', '#F1F4F1')

const outputs = {
  'tandoor-mark-light.svg': lightMark,
  'tandoor-mark-dark.svg': darkMark,
  'tandoor-mark-mono.svg': monoMark,
  'tandoor-mark-maskable.svg': maskableMark,
  'tandoor-wordmark-light.svg': lightWordmark,
  'tandoor-wordmark-dark.svg': darkWordmark,
}
for (const [name, contents] of Object.entries(outputs)) {
  await writeFile(path.join(assetDir, name), contents)
}

const browser = await chromium.launch({headless: true})
try {
  const page = await browser.newPage({deviceScaleFactor: 1})
  const loadSvg = async (svg, width, height) => {
    await page.setViewportSize({width, height})
    await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;background:transparent}img{display:block;width:100%;height:100%;object-fit:contain}</style><img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}">`)
    await page.locator('img').evaluate(img => img.decode())
  }

  for (const size of [32, 128, 144, 180, 192, 512]) {
    await loadSvg(lightMark, size, size)
    await page.screenshot({path: path.join(assetDir, `tandoor-icon-${size}.png`), animations: 'disabled', omitBackground: true})
  }
  await loadSvg(maskableMark, 512, 512)
  await page.screenshot({path: path.join(assetDir, 'tandoor-icon-maskable-512.png'), animations: 'disabled', omitBackground: true})

  const font = (await readFile(fontPath)).toString('base64')
  const pngData = async name => `data:image/png;base64,${(await readFile(path.join(assetDir, name))).toString('base64')}`
  const maskablePng = await pngData('tandoor-icon-maskable-512.png')
  const icon512 = await pngData('tandoor-icon-512.png')
  await page.setViewportSize({width: 1600, height: 1280})
  await page.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
    *{box-sizing:border-box}body{margin:0;padding:40px;background:#F7F8F5;color:#222B24;font:16px Inter,Arial,sans-serif}
    h1{font-size:26px;margin:0 0 26px}h2{font-size:14px;font-weight:650;margin:0 0 18px;color:#606D63}
    .wordmarks{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
    .card{min-width:0;background:#fff;border:1px solid #E0E6DF;border-radius:16px;padding:22px}
    .dark{background:#1D221E;color:#F1F4F1;border-color:#343D36}.gold{background:#DDBF86;color:#222B24;border-color:#C8A966}
    .lockup{height:126px;display:flex;align-items:center;justify-content:center;gap:18px;white-space:nowrap}
    .lockup img{width:82px;height:82px;object-fit:contain}.lockup span{font-size:52px;font-weight:650;letter-spacing:-.055em;line-height:1}
    .marks{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:18px}
    .mark-box{height:178px;display:flex;align-items:center;justify-content:center}
    .mark-box img{width:128px;height:128px;object-fit:contain}.mark-box .mask{width:136px;height:136px;object-fit:contain}
    .sizes{display:grid;grid-template-columns:repeat(6,1fr);gap:18px;margin-top:18px}
    .size{text-align:center;min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;color:#606D63;font-size:13px}
    .size img{object-fit:contain;image-rendering:auto;max-width:128px;max-height:128px}
    .size .size16{width:16px;height:16px}.size .size24{width:24px;height:24px}.size .size32{width:32px;height:32px}.size .size48{width:48px;height:48px}.size .size128{width:128px;height:128px}.size .size512{width:128px;height:128px}
  </style></head><body>
    <h1>Tandoor Modern — corrected cooking pot mark review</h1>
    <section class="wordmarks">
      <article class="card"><h2>LIGHT WORDMARK — WHITE</h2><div class="lockup"><img src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt=""><span>tandoor</span></div></article>
      <article class="card dark"><h2>DARK WORDMARK — DARK SURFACE</h2><div class="lockup"><img src="data:image/svg+xml,${encodeURIComponent(darkMark)}" alt=""><span>tandoor</span></div></article>
      <article class="card gold"><h2>WORDMARK — EXISTING GOLD NAVIGATION</h2><div class="lockup"><img src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt=""><span>tandoor</span></div></article>
    </section>
    <section class="marks">
      <article class="card"><h2>STANDALONE LIGHT MARK</h2><div class="mark-box"><img src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt=""></div></article>
      <article class="card dark"><h2>STANDALONE DARK MARK</h2><div class="mark-box"><img src="data:image/svg+xml,${encodeURIComponent(darkMark)}" alt=""></div></article>
      <article class="card"><h2>MONOCHROME MARK</h2><div class="mark-box"><img src="data:image/svg+xml,${encodeURIComponent(monoMark)}" alt=""></div></article>
      <article class="card"><h2>MASKABLE PWA ICON — 512 × 512</h2><div class="mark-box"><img class="mask" src="${maskablePng}" alt=""></div></article>
    </section>
    <section class="card" style="margin-top:18px"><h2>SMALL-SIZE RASTERIZATION</h2><div class="sizes">
      <div class="size"><img class="size16" src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt="">16 px</div>
      <div class="size"><img class="size24" src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt="">24 px</div>
      <div class="size"><img class="size32" src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt="">32 px</div>
      <div class="size"><img class="size48" src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt="">48 px</div>
      <div class="size"><img class="size128" src="data:image/svg+xml,${encodeURIComponent(lightMark)}" alt="">128 px</div>
      <div class="size"><img class="size512" src="${icon512}" alt="">512 px PWA icon</div>
    </div></section>
  </body></html>`)
  await page.screenshot({path: path.join(previewDir, 'branding-review-sheet.png'), fullPage: true, animations: 'disabled'})
} finally {
  await browser.close()
}

console.log(`Generated canonical SVG variants, icon sizes, and review sheet in ${assetDir} and ${previewDir}`)
