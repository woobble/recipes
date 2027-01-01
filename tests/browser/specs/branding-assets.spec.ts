import {expect, test} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const assets = path.join(repo, 'cookbook/static/assets/modern-ui')

test('mark and wordmark variants derive from the same original pot geometry', async () => {
  const source = await readFile(path.join(assets, 'tandoor-mark-source.svg'), 'utf8')
  const sourcePaths = [...source.matchAll(/<path id="(lid|vessel)" d="([^"]+)"\/>/g)]
  expect(sourcePaths.map(([, id]) => id)).toEqual(['lid', 'vessel'])
  const canonical = sourcePaths.map(([, , d]) => d)

  for (const name of [
    'tandoor-mark-light.svg',
    'tandoor-mark-dark.svg',
    'tandoor-mark-mono.svg',
    'tandoor-mark-maskable.svg',
    'tandoor-wordmark-light.svg',
    'tandoor-wordmark-dark.svg',
  ]) {
    const svg = await readFile(path.join(assets, name), 'utf8')
    const paths = [...svg.matchAll(/<path d="([^"]+)"\/>/g)].map(([, d]) => d)
    expect(paths, name).toEqual(canonical)
    expect(svg, name).not.toContain('recipe page')
    expect(svg, name).not.toContain('M214 34h94')
  }

  for (const name of ['tandoor-wordmark-light.svg', 'tandoor-wordmark-dark.svg']) {
    const svg = await readFile(path.join(assets, name), 'utf8')
    expect(svg).toContain('font-family="Inter, ui-sans-serif, sans-serif"')
    expect(svg).toContain('>tandoor</text>')
  }
})

test('favicon and PWA raster files have their declared sizes and backgrounds', async ({page}) => {
  await page.goto('/account/login')
  const registeredIcons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll(links =>
    links.map(link => ({rel: (link as HTMLLinkElement).rel, href: (link as HTMLLinkElement).href, sizes: (link as HTMLLinkElement).sizes.value})),
  )
  expect(registeredIcons.some(icon => icon.href.endsWith('/assets/modern-ui/tandoor-mark-light.svg'))).toBe(true)
  for (const size of [32, 128, 192]) {
    expect(registeredIcons.some(icon => icon.sizes === `${size}x${size}` && icon.href.endsWith(`/assets/modern-ui/tandoor-icon-${size}.png`))).toBe(true)
  }
  expect(registeredIcons.some(icon => icon.rel === 'apple-touch-icon' && icon.sizes === '180x180' && icon.href.endsWith('/assets/modern-ui/tandoor-icon-180.png'))).toBe(true)

  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(manifestHref).toBeTruthy()
  const manifest = await page.evaluate(async href => (await fetch(href!)).json(), manifestHref)
  expect(manifest.icons.some((icon: {src: string}) => icon.src.endsWith('/assets/modern-ui/tandoor-icon-512.png'))).toBe(true)
  expect(manifest.icons.some((icon: {purpose?: string}) => icon.purpose?.includes('maskable'))).toBe(true)

  const samples = await page.evaluate(async () => {
    async function sample(path: string) {
      const image = new Image()
      image.src = path
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const alphaAt = (x: number, y: number) => context.getImageData(x, y, 1, 1).data[3]
      let maskBounds: {left: number, top: number, right: number, bottom: number} | null = null
      if (path.includes('maskable')) {
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            const offset = (y * canvas.width + x) * 4
            if (pixels[offset] > 245 && pixels[offset + 1] > 245 && pixels[offset + 2] > 245) {
              if (!maskBounds) maskBounds = {left: x, top: y, right: x, bottom: y}
              else {
                maskBounds.left = Math.min(maskBounds.left, x)
                maskBounds.top = Math.min(maskBounds.top, y)
                maskBounds.right = Math.max(maskBounds.right, x)
                maskBounds.bottom = Math.max(maskBounds.bottom, y)
              }
            }
          }
        }
      }
      return {width: image.naturalWidth, height: image.naturalHeight, cornerAlpha: alphaAt(0, 0), maskBounds}
    }
    const sizes = [32, 128, 144, 180, 192, 512]
    const icons = await Promise.all(sizes.map(async size => [size, await sample(`/static/assets/modern-ui/tandoor-icon-${size}.png`)] as const))
    return {
      icons: Object.fromEntries(icons),
      maskable: await sample('/static/assets/modern-ui/tandoor-icon-maskable-512.png'),
    }
  })

  for (const size of [32, 128, 144, 180, 192, 512]) {
    expect(samples.icons[size]).toMatchObject({width: size, height: size, cornerAlpha: 0})
  }
  expect(samples.maskable).toMatchObject({width: 512, height: 512, cornerAlpha: 255})
  expect(samples.maskable.maskBounds).not.toBeNull()
  expect(samples.maskable.maskBounds!.left).toBeGreaterThanOrEqual(51)
  expect(samples.maskable.maskBounds!.top).toBeGreaterThanOrEqual(51)
  expect(samples.maskable.maskBounds!.right).toBeLessThan(461)
  expect(samples.maskable.maskBounds!.bottom).toBeLessThan(461)
})
