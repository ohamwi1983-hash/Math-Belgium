// Tests PURS de l'écran du générateur figé sous les traits (10/12/2026 : « le générateur projeté et mes annotations dessus
// n'apparaissent pas dans les diapos que je partage »). NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-ecrans-generateur.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
//     --outfile=<tmp>/ecrans.mjs && node <tmp>/ecrans.mjs
import assert from 'node:assert/strict'
import { BUDGET_ECRANS, ecranDepuis, ecransAGarder, estClePageEcran, validerEcrans, type EcranGenerateur } from '../../src/lib/projection/exerciceTableau'
import { attributPermis, balisePermise, TAILLE_MAX_INSTANTANE } from '../../src/lib/projection/instantane'
import { valider, type DonneesAnnotations, type ElementAnnotation, type Trait } from '../../src/lib/projection/annotations'
import { empreinte, encoderAnnotations, TAILLE_MAX_COMPTE } from '../../src/lib/projection/synchroAnnotations'
import { donneesAnnotations, MagasinAnnotations } from '../../src/components/projection/magasinAnnotations'
import type { MessageProjection } from '../../src/components/projection/useProjection'

let n = 0
const test = async (nom: string, f: () => void | Promise<void>) => {
  await f()
  n++
  console.log(`  ✓ ${nom}`)
}

const trait = (id: string): Trait => ({ id, couleur: '#c0392b', gomme: false, points: [[300, 300], [900, 330]] })
const ecran = (t = 1, html = '<div style="position: absolute; left: 10px; top: 20px">f(x) = 2x² − 6x + 8</div>'): EcranGenerateur => ({
  cadre: { x: 0, y: 0, w: 1280, h: 664 },
  inst: { html, w: 984.6, h: 510.8, fond: 'rgb(251, 250, 247)', gen: 'gen7', texte: 'Étudie cette fonction du second degré.' },
  t,
})
const base = (): DonneesAnnotations => ({
  v: 1,
  pages: [
    ['d:etudier:titre', [trait('a')]],
    ['x:xabc', [trait('b')]],
  ],
  blanches: {},
  vues: {},
  fond: 'uni',
  exercices: { 'etudier:55': [{ id: 'xabc', gen: 'gen7', n: 1, essai: 0, etape: 1, total: 8, taille: 2 }] },
  maj: 1,
})

await test('ecranDepuis lit un écran valide (t absent → 0)', () => {
  const e = ecranDepuis({ ...ecran(), t: undefined })
  assert.ok(e)
  assert.equal(e!.t, 0)
  assert.deepEqual(e!.cadre, { x: 0, y: 0, w: 1280, h: 664 })
  assert.equal(e!.inst.gen, 'gen7')
})

await test('ecranDepuis ignore une donnée abîmée (sans cadre, NaN, démesurée, html vide / trop long / pas une chaîne)', () => {
  assert.equal(ecranDepuis(null), null)
  assert.equal(ecranDepuis('x'), null)
  assert.equal(ecranDepuis({ inst: ecran().inst, t: 1 }), null)
  assert.equal(ecranDepuis({ ...ecran(), cadre: { x: NaN, y: 0, w: 10, h: 10 } }), null)
  assert.equal(ecranDepuis({ ...ecran(), cadre: { x: 0, y: 0, w: 1e9, h: 10 } }), null)
  assert.equal(ecranDepuis({ ...ecran(), cadre: { x: 0, y: 0, w: 0, h: 10 } }), null)
  assert.equal(ecranDepuis({ ...ecran(), inst: { ...ecran().inst, html: '' } }), null)
  assert.equal(ecranDepuis({ ...ecran(), inst: { ...ecran().inst, html: 42 } }), null)
  assert.equal(ecranDepuis({ ...ecran(), inst: { ...ecran().inst, html: 'x'.repeat(TAILLE_MAX_INSTANTANE + 1) } }), null)
  // Fond douteux retiré, texte et gen bornés (instantaneDepuis).
  const e = ecranDepuis({ ...ecran(), inst: { ...ecran().inst, fond: 'url(javascript:x)', texte: 'y'.repeat(5000) } })
  assert.ok(e && e.inst.fond === undefined && e.inst.texte.length === 2000)
})

await test('validerEcrans : clés de page d’écran seulement, écrans abîmés ignorés, jamais d’erreur', () => {
  assert.ok(estClePageEcran('x:xabc') && estClePageEcran('x:xabc:e1-3'))
  assert.ok(!estClePageEcran('d:etudier:titre') && !estClePageEcran('b:p1') && !estClePageEcran('x:xabc:2') && !estClePageEcran('x:<img>'))
  assert.deepEqual(validerEcrans(null), {})
  assert.deepEqual(validerEcrans([ecran()]), {})
  assert.deepEqual(validerEcrans('nimporte'), {})
  const v = validerEcrans({ 'x:xabc': ecran(), 'x:xabc:e0-2': { abime: true }, 'd:etudier:titre': ecran(), 'x:xabc:e1-1': ecran(2) })
  assert.deepEqual(Object.keys(v).sort(), ['x:xabc', 'x:xabc:e1-1'])
})

await test('valider : une séance d’avant (sans écrans) est relue À L’IDENTIQUE (aucune clé ecrans ajoutée)', () => {
  const d = base()
  const v = valider(JSON.parse(JSON.stringify(d)))
  assert.ok(v)
  assert.equal('ecrans' in v!, false)
  assert.deepEqual(v, d)
})

await test('valider : écrans gardés pour les pages écrites seulement ; abîmés ignorés', () => {
  const d = { ...base(), ecrans: { 'x:xabc': ecran(), 'x:xvide': ecran(), 'x:xabc:e0-2': { cadre: 'non' } } }
  const v = valider(JSON.parse(JSON.stringify(d)))!
  assert.deepEqual(Object.keys(v.ecrans ?? {}), ['x:xabc'])
  // Écrans tous inutilisables : pas de clé du tout.
  const w = valider(JSON.parse(JSON.stringify({ ...base(), ecrans: { 'x:xvide': ecran() } })))!
  assert.equal('ecrans' in w, false)
})

await test('ecransAGarder : pages écrites, plus récents d’abord, dans le budget', () => {
  const pages = new Map<string, unknown[]>([
    ['x:a', [1]],
    ['x:b', [1]],
    ['x:c', [1]],
    ['x:d', []],
  ])
  const gros = 'z'.repeat(400)
  const r = ecransAGarder(
    [
      ['x:a', ecran(1, gros)],
      ['x:b', ecran(3, gros)],
      ['x:c', ecran(2, gros)],
      ['x:d', ecran(4, gros)],
    ],
    pages,
    900,
  )
  assert.deepEqual(Object.keys(r).sort(), ['x:b', 'x:c'])
  assert.ok(BUDGET_ECRANS >= 1_000_000)
})

await test('empreinte : inchangée sans écrans (séance sans générateur), changée par un écran figé', () => {
  const d = base()
  const e0 = empreinte(d)
  assert.equal(empreinte({ ...d, ecrans: {} }), e0)
  assert.notEqual(empreinte({ ...d, ecrans: { 'x:xabc': ecran() } }), e0)
  assert.notEqual(empreinte({ ...d, ecrans: { 'x:xabc': ecran(2, '<p>autre</p>') } }), empreinte({ ...d, ecrans: { 'x:xabc': ecran() } }))
})

await test('magasin : poserEcran diffusé à l’autre fenêtre par son propre message, abonnés prévenus « écran »', () => {
  const a = new MagasinAnnotations([['x:xabc', [trait('b') as ElementAnnotation]]])
  const b = new MagasinAnnotations([['x:xabc', [trait('b') as ElementAnnotation]]])
  const messages: MessageProjection[] = []
  a.relier((m) => {
    messages.push(m)
    b.recevoir(m)
  }, 'A')
  const avis: [string | null, boolean, boolean | undefined][] = []
  a.abonner((p, s, e) => avis.push([p, s, e]))
  a.poserEcran('x:xabc', ecran(5))
  assert.equal(messages.length, 1)
  assert.equal(messages[0].type, 'ecran')
  assert.deepEqual(avis, [['x:xabc', false, true]])
  assert.equal(b.ecrans.get('x:xabc')?.t, 5)
  // Message abîmé : ignoré.
  b.recevoir({ type: 'ecran', de: 'Z', page: 'x:xabc:e0-2', ecran: { pas: 'un écran' } })
  assert.equal(b.ecrans.has('x:xabc:e0-2'), false)
})

await test('magasin : effacer la page retire son écran ; « Nouvelle séance » efface tout, ici et dans l’autre fenêtre', () => {
  const a = new MagasinAnnotations([['x:xabc', [trait('b')]], ['x:xdef', [trait('c')]]], { 'x:xabc': ecran(1), 'x:xdef': ecran(2) })
  const b = new MagasinAnnotations()
  a.relier((m) => b.recevoir(m), 'A')
  a.effacer('x:xabc')
  assert.equal(a.ecrans.has('x:xabc'), false)
  a.toutEffacer()
  assert.equal(a.ecrans.size, 0)
  assert.equal(b.ecrans.size, 0)
})

await test('magasin : réponse à une fenêtre qui s’ouvre = pages + écrans gardés (pages écrites)', () => {
  const a = new MagasinAnnotations([['x:xabc', [trait('b')]]], { 'x:xabc': ecran(1), 'x:xvide': ecran(2) })
  const b = new MagasinAnnotations()
  a.relier((m) => b.recevoir(m), 'A')
  a.recevoir({ type: 'demande', de: 'B' })
  assert.deepEqual([...b.ecrans.keys()], ['x:xabc'])
  assert.equal(b.pages.get('x:xabc')?.length, 1)
})

await test('donneesAnnotations : sans écran, exactement les données d’avant ; avec, seulement les pages écrites', () => {
  const etat = { blanches: {}, vues: {}, fond: 'uni' as const, exercices: base().exercices! }
  const sans = donneesAnnotations(new MagasinAnnotations(base().pages), etat)
  assert.equal('ecrans' in sans, false)
  const m = new MagasinAnnotations(base().pages, { 'x:xabc': ecran(1), 'x:xvide': ecran(2) })
  const avec = donneesAnnotations(m, etat)
  assert.deepEqual(Object.keys(avec.ecrans ?? {}), ['x:xabc'])
  // Relu (conservation, compte, publication) sans perte.
  assert.deepEqual(valider(JSON.parse(JSON.stringify(avec)))!.ecrans, avec.ecrans)
})

await test('taille : 30 écrans de 27 ko (gen7 mesuré) tiennent dans 2 Mo compressés ; le budget borne le pire cas', async () => {
  // HTML proche d'un vrai instantané (styles en ligne répétitifs, texte et KaTeX variés).
  const bloc = (i: number) =>
    `<div style="position: absolute; left: ${i % 900}px; top: ${(i * 7) % 500}px; margin: 0px; box-sizing: border-box; width: ${200 + (i % 300)}px; height: 24px; color: rgb(24, 36, 48); font-family: &quot;Work Sans&quot;, system-ui, sans-serif; font-size: 16px"><span class="katex"><span class="katex-html" aria-hidden="true"><span class="base"><span class="mord mathnormal">f</span><span class="mopen">(</span><span class="mord">${i}</span></span></span></span> Étudie ${i * 13}</div>`
  let html = ''
  for (let i = 0; html.length < 27_000; i++) html += bloc(i)
  const ecrans: Record<string, EcranGenerateur> = {}
  const pages: [string, ElementAnnotation[]][] = []
  for (let k = 0; k < 30; k++) {
    ecrans[`x:x${k}`] = ecran(k, html.replace(/Étudie (\d+)/g, (_, v) => `Étudie ${Number(v) + k}`))
    pages.push([`x:x${k}`, [trait(`t${k}`)]])
  }
  const d: DonneesAnnotations = { v: 1, pages, blanches: {}, vues: {}, fond: 'uni', ecrans, maj: 1 }
  const enc = await encoderAnnotations(d)
  console.log(`    30 écrans × ${(html.length / 1000).toFixed(1)} ko → ${(enc.taille / 1000).toFixed(0)} ko encodés (${enc.format})`)
  assert.ok(enc.taille < TAILLE_MAX_COMPTE)
  // Budget plein (écrans de 60 ko jusqu'à BUDGET_ECRANS) : gardés par ecransAGarder, encodés bien sous 2 Mo (place pour les traits).
  const gros: Record<string, EcranGenerateur> = {}
  const pagesGros = new Map<string, unknown[]>()
  let html2 = ''
  for (let i = 0; html2.length < 60_000; i++) html2 += bloc(i)
  for (let k = 0; k < 80; k++) {
    gros[`x:y${k}`] = ecran(k, html2.replace(/Étudie (\d+)/g, (_, v) => `Étudie ${Number(v) * (k + 3)}`))
    pagesGros.set(`x:y${k}`, [1])
  }
  const gardes = ecransAGarder(Object.entries(gros), pagesGros)
  const total = Object.values(gardes).reduce((s, e) => s + e.inst.html.length, 0)
  assert.ok(total <= BUDGET_ECRANS && Object.keys(gardes).length < 80)
  const enc2 = await encoderAnnotations({ v: 1, pages: [...pagesGros.keys()].map((k) => [k, [trait(k)]]), blanches: {}, vues: {}, fond: 'uni', ecrans: gardes, maj: 1 })
  console.log(`    budget plein : ${Object.keys(gardes).length} écrans, ${(total / 1e6).toFixed(2)} Mo de HTML → ${(enc2.taille / 1000).toFixed(0)} ko encodés`)
  assert.ok(enc2.taille < TAILLE_MAX_COMPTE * 0.75)
})

await test('nettoyage : balises et attributs dangereux refusés (liste blanche partagée avec « Copier »)', () => {
  for (const b of ['script', 'iframe', 'a', 'object', 'embed', 'style', 'link', 'form']) assert.equal(balisePermise(b, false), false, b)
  assert.equal(attributPermis('div', 'onclick', 'x()'), false)
  assert.equal(attributPermis('img', 'onerror', 'x()'), false)
  assert.equal(attributPermis('img', 'src', 'https://exemple.invalid/x.png'), false)
  assert.equal(attributPermis('use', 'href', 'https://exemple.invalid/#a'), false)
  assert.equal(attributPermis('div', 'style', 'background: url(javascript:x)'), false)
  assert.equal(attributPermis('input', 'type', 'submit'), false)
  assert.equal(attributPermis('input', 'value', 'a = 2'), true)
})

console.log(`\n${n} tests réussis.`)
