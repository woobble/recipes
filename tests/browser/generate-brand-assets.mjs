import {chromium} from '@playwright/test'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const assetDir = path.join(repo, 'cookbook/static/assets/modern-ui')
const previewDir = process.env.BRAND_PREVIEW_DIR ?? '/tmp/recipes-goal03-branding-preview'
const fontPath = path.join(repo, 'cookbook/static/fonts/Inter-4.1-Variable.woff2')

await mkdir(assetDir, {recursive: true})
await mkdir(previewDir, {recursive: true})

const browser = await chromium.launch({headless: true})
try {
  const page = await browser.newPage({deviceScaleFactor: 1})
  const loadSvg = async (name, width, height) => {
    const svg = await readFile(path.join(assetDir, name), 'utf8')
    await page.setViewportSize({width, height})
    await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;background:transparent}img{display:block;width:100%;height:100%;object-fit:contain}</style><img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}">`)
    await page.locator('img').evaluate(img => img.decode())
  }

  for (const size of [32, 128, 144, 180, 192, 512]) {
    await loadSvg('tandoor-mark-light.svg', size, size)
    await page.screenshot({path: path.join(assetDir, `tandoor-icon-${size}.png`), animations: 'disabled', omitBackground: true})
  }
  await loadSvg('tandoor-mark-maskable.svg', 512, 512)
  await page.screenshot({path: path.join(assetDir, 'tandoor-icon-maskable-512.png'), animations: 'disabled', omitBackground: true})

  const light = await readFile(path.join(assetDir, 'tandoor-mark-light.svg'), 'utf8')
  const dark = await readFile(path.join(assetDir, 'tandoor-mark-dark.svg'), 'utf8')
  const mono = await readFile(path.join(assetDir, 'tandoor-mark-mono.svg'), 'utf8')
  const lightWord = await readFile(path.join(assetDir, 'tandoor-wordmark-light.svg'), 'utf8')
  const darkWord = await readFile(path.join(assetDir, 'tandoor-wordmark-dark.svg'), 'utf8')
  const font = (await readFile(fontPath)).toString('base64')
  const svgData = svg => `data:image/svg+xml,${encodeURIComponent(svg)}`
  await page.setViewportSize({width: 1320, height: 760})
  await page.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
    *{box-sizing:border-box}body{margin:0;padding:40px;background:#F7F8F5;color:#222B24;font:16px Inter,Arial,sans-serif}
    h1{font-size:20px;margin:0 0 24px}h2{font-size:13px;font-weight:600;margin:0 0 14px;color:#606D63}
    .row{display:flex;align-items:center;gap:24px}.tile{background:#fff;border:1px solid #E0E6DF;border-radius:16px;padding:24px}
    .sizes{display:flex;align-items:end;gap:28px;min-height:180px}.size{text-align:center;color:#606D63;font-size:12px}.size img{display:block;margin:0 auto 8px}
    .word{height:110px;display:flex;align-items:center}.word img{width:410px;height:110px}.dark{background:#1D221E;color:#F1F4F1}.dark .tile{background:#272E29;border-color:#343D36}
    .variants{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:22px}.tile .caption{margin-top:12px;font-size:12px;color:#606D63}
  </style></head><body>
    <h1>Original Tandoor Modern brand mark</h1>
    <div class="row">
      <section class="tile" style="width:430px"><h2>PRIMARY MARK — LIGHT</h2><div class="sizes">
        <div class="size"><img src="${svgData(light)}" width="32" height="32">32 px</div>
        <div class="size"><img src="${svgData(light)}" width="64" height="64">64 px</div>
        <div class="size"><img src="${svgData(light)}" width="128" height="128">128 px</div>
        <div class="size"><img src="${svgData(mono)}" width="48" height="48" alt="">MONO</div>
      </div></section>
      <section class="tile dark" style="width:430px"><h2>PRIMARY MARK — DARK</h2><div class="sizes" style="align-items:center"><img src="${svgData(dark)}" width="128" height="128"></div></section>
    </div>
    <div class="variants">
      <section class="tile"><h2>HORIZONTAL WORDMARK — LIGHT</h2><div class="word"><img src="${svgData(lightWord)}"></div></section>
      <section class="tile dark"><h2>HORIZONTAL WORDMARK — DARK</h2><div class="word"><img src="${svgData(darkWord)}"></div></section>
    </div>
  </body></html>`)
  await page.screenshot({path: path.join(previewDir, 'branding-overview.png'), fullPage: true, animations: 'disabled'})
} finally {
  await browser.close()
}

console.log(`Generated icon sizes and preview in ${assetDir} and ${previewDir}`)
