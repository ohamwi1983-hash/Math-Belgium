// Aperçu RAPIDE des figures du chapitre « Géométrie analytique de l'espace » de 6e (4h) (chantier COURS du chapitre 4 ; outil de vérification, non importé) :
// rendu serveur (react-dom/server) de chaque IllustrationSpec, page HTML avec la feuille CSS d'un build, captures.
// Usage : CSS=<fichier css du build> SORTIE=<dossier> node scripts/verif-6e4h/ch4-cours-apercu-figures.mjs
import { createServer } from 'vite'
import { writeFileSync, readFileSync } from 'node:fs'
import { navigateur } from '../verif-projection/commun.mjs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
const SORTIE = process.env.SORTIE
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { Illustration } = await vite.ssrLoadModule('/src/components/illustrations/Illustration.tsx')
const { analytiqueEspace } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/analytique-espace.ts')
const specs = []
const parcourir = (blocs, ou) => blocs.forEach((b) => {
  if (b.kind === 'illustration') specs.push([ou, b.illustration])
  if (b.kind === 'illustrationGroup') b.items.forEach((i) => specs.push([ou, i]))
  if (b.kind === 'exemple' && b.illustration) specs.push([ou, b.illustration])
  if (b.kind === 'application' && b.illustrations) b.illustrations.forEach((i) => specs.push([ou, i]))
  if (b.kind === 'exempleLibre') parcourir(b.blocks, ou)
})
analytiqueEspace.sections.forEach((s) => parcourir(s.blocks, s.id))
const css = readFileSync(process.env.CSS, 'utf8')
const theme = process.env.THEME || 'light'
const html = `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><style>${css}</style><style>body{background:var(--surface);padding:10px} .f{width:${process.env.LARGEUR || 360}px;display:inline-block;vertical-align:top;margin:6px;border:1px solid #ccc}</style></head><body>` +
  specs.map(([ou, s], i) => `<div class="f" id="f${i}"><div style="font:11px monospace">${i} ${ou}</div>${renderToStaticMarkup(React.createElement(Illustration, { spec: s }))}</div>`).join('') + '</body></html>'
writeFileSync(`${SORTIE}/apercu.html`, html)
await vite.close()
const nav = await navigateur()
const page = await nav.newPage({ viewport: { width: 1500, height: 900 } })
await page.goto('file://' + SORTIE + '/apercu.html')
await page.waitForTimeout(500)
await page.screenshot({ path: `${SORTIE}/apercu-${theme}.png`, fullPage: true })
// étiquettes SVG rognées : boîte du texte hors du cadre du svg
const rognees = await page.evaluate(() => {
  const r = []
  document.querySelectorAll('svg').forEach((svg, k) => {
    const c = svg.getBoundingClientRect()
    svg.querySelectorAll('text').forEach((t) => { const b = t.getBoundingClientRect(); if (b.left < c.left - 0.5 || b.right > c.right + 0.5 || b.top < c.top - 0.5 || b.bottom > c.bottom + 0.5) r.push(k + ':' + t.textContent) })
  })
  return r
})
console.log(specs.length, 'figures ; étiquettes rognées :', rognees.length, rognees.slice(0, 10))
for (const i of (process.env.CAPTURES || '').split(',').filter(Boolean)) await (await page.$('#f' + i)).screenshot({ path: `${SORTIE}/fig${i}-${theme}.png` })
await nav.close()
