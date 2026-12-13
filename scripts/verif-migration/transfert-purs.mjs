/*
 * Tests PURS du transfert des données locales (13/12/2026, migration de Vercel vers math-belgium.com) — NON importé par
 * l'application. Usage : node scripts/verif-migration/transfert-purs.mjs
 *
 * Exécute les VRAIS scripts (pas une copie) dans un bac à sable Node (`vm`) avec un faux navigateur minimal :
 * - l'envoi : dernier <script> de `transfert-vercel/index.html` (ancienne adresse) ;
 * - la réception : le <script> en ligne d'`index.html` qui lit `#mb-transfert=`.
 * Couvre : encodage → décodage (gzip `g.` et JSON `j.`), plafond (les plus grosses clés retirées d'abord), filtre des
 * sessions (`sb-…`, `math-belgium-auth…`) et des marqueurs, fusion sans écrasement, contrôle de la page précédente
 * (referrer, y compris une origine qui RESSEMBLE à l'ancienne), fragment d'origine rendu (et refusé s'il est douteux),
 * données illisibles, marqueur « déjà envoyé » (et renvoi dans la minute), contrôle de l'adresse au build.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import vm from 'node:vm'
import { ADRESSE_SITE, ANCIENNE_ADRESSE } from '../adresse-site.mjs'

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const html = (f) => readFileSync(join(RACINE, f), 'utf8')
const scripts = (texte) => [...texte.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
const SCRIPT_ENVOI = scripts(html('transfert-vercel/index.html')).at(-1)
const SCRIPT_RECEPTION = scripts(html('index.html')).find((s) => s.includes('#mb-transfert='))
assert.ok(SCRIPT_ENVOI && SCRIPT_ENVOI.includes('#mb-transfert='), 'script d’envoi trouvé')
assert.ok(SCRIPT_RECEPTION, 'script de réception trouvé')

class Stockage {
  constructor(init = {}) {
    this.m = new Map(Object.entries(init))
  }
  get length() {
    return this.m.size
  }
  key(i) {
    return [...this.m.keys()][i] ?? null
  }
  getItem(k) {
    return this.m.has(k) ? this.m.get(k) : null
  }
  setItem(k, v) {
    this.m.set(k, String(v))
  }
  removeItem(k) {
    this.m.delete(k)
  }
  objet() {
    return Object.fromEntries(this.m)
  }
}

const attendre = (ms = 0) => new Promise((r) => setTimeout(r, ms))

/** Ancienne adresse : fait tourner l'envoi, rend l'adresse de départ (`location.replace`). */
async function envoyer({ donnees = {}, chemin = '/', recherche = '', fragment = '', compression = true, installee = false, avertissements = [] } = {}) {
  const ls = new Stockage(donnees)
  let depart = null
  const elements = {}
  const element = (id) => (elements[id] ??= { id, href: '', textContent: '', hidden: true, ecouteurs: {}, addEventListener(t, f) { this.ecouteurs[t] = f } })
  const bac = {
    location: { pathname: chemin, search: recherche, hash: fragment, replace: (u) => { depart = u } },
    localStorage: ls,
    document: { getElementById: element },
    navigator: {},
    matchMedia: (q) => ({ matches: installee && q.includes('standalone') }),
    console: { warn: (...a) => avertissements.push(a), log() {}, error() {} },
    setTimeout,
    TextEncoder, Response, Blob, btoa, Uint8Array, Date, Promise, String, Object, Math, JSON, isNaN,
  }
  if (compression) bac.CompressionStream = CompressionStream
  bac.window = bac
  vm.runInNewContext(SCRIPT_ENVOI, bac)
  for (let i = 0; i < 400 && depart === null && !(installee && elements.installee && !elements.installee.hidden); i++) await attendre(5)
  return { depart, ls, elements, departFinal: () => depart }
}

/** Nouvelle adresse : fait tourner la réception sur `url`, rend le stockage, l'adresse finale et ce qui s'est passé. */
async function recevoir(url, { referrer = ANCIENNE_ADRESSE + '/', existant = {}, decompression = true } = {}) {
  const u = new URL(url)
  const ls = new Stockage(existant)
  const etat = { recharge: false, adresse: u.pathname + u.search + u.hash }
  const bac = {
    location: { pathname: u.pathname, search: u.search, hash: u.hash, reload: () => { etat.recharge = true } },
    history: { state: null, replaceState: (_s, _t, a) => { etat.adresse = a } },
    document: { referrer },
    localStorage: ls,
    atob, TextDecoder, Response, Blob, Uint8Array, Date, Promise, Object, JSON,
  }
  if (decompression) bac.DecompressionStream = DecompressionStream
  bac.window = bac
  vm.runInNewContext(SCRIPT_RECEPTION, bac)
  etat.transfert = bac.__mbTransfert === true
  for (let i = 0; i < 400 && etat.transfert && !etat.recharge; i++) await attendre(5)
  return { ls, etat }
}

let n = 0
async function test(nom, f) {
  await f()
  console.log(`ok ${++n} — ${nom}`)
}

const DONNEES = {
  'lecture:reglages': JSON.stringify({ theme: 'sombre', taille: '3' }),
  'accueil:annee': '4e',
  'suivi:essais:v1': JSON.stringify({ v: 1, g: { gen3: [{ t: 1, e: 'oa' }] } }),
  'classe:code': 'ABCD-1234',
  'note é ✓ « »': 'accents, signes « − » et emoji 🎯',
  'sb-qklnpxofjsxyubdyyrgl-auth-token': '{"access_token":"secret"}',
  'math-belgium-auth': '{"refresh_token":"secret"}',
  'math-belgium-auth-code-verifier': 'secret',
  'transfert:envoye': '',
}

await test('aller-retour gzip : chemin, recherche et #fragment gardés, sessions et marqueurs filtrés', async () => {
  const { depart, ls } = await envoyer({ donnees: DONNEES, chemin: '/4e/calcul-vectoriel', recherche: '?x=1', fragment: '#section-2' })
  assert.ok(depart.startsWith(`${ADRESSE_SITE}/4e/calcul-vectoriel?x=1#mb-transfert=g.`), depart.slice(0, 90))
  assert.ok(!depart.includes('secret'), 'aucune session en clair')
  assert.ok(ls.getItem('transfert:envoye'), 'marqueur posé sur l’ancienne adresse')
  const { ls: ici, etat } = await recevoir(depart)
  assert.equal(etat.transfert, true)
  assert.equal(etat.recharge, true)
  assert.equal(etat.adresse, '/4e/calcul-vectoriel?x=1#section-2')
  const o = ici.objet()
  for (const k of ['lecture:reglages', 'accueil:annee', 'suivi:essais:v1', 'classe:code', 'note é ✓ « »']) assert.equal(o[k], DONNEES[k], k)
  assert.ok(!Object.keys(o).some((k) => k.startsWith('sb-') || k.startsWith('math-belgium-auth')), 'aucune session reçue')
  assert.ok(!('transfert:envoye' in o), 'marqueur de l’ancienne adresse non recopié')
  assert.ok(!Number.isNaN(Date.parse(o['transfert:recu'])), 'transfert:recu = date ISO')
})

await test('sans CompressionStream : format « j. » (JSON), lu pareil', async () => {
  const { depart } = await envoyer({ donnees: DONNEES, compression: false })
  assert.ok(depart.includes('#mb-transfert=j.'))
  const { ls } = await recevoir(depart, { decompression: false })
  assert.equal(ls.getItem('classe:code'), 'ABCD-1234')
})

await test('fusion : une clé déjà présente sur la nouvelle adresse n’est jamais écrasée', async () => {
  const { depart } = await envoyer({ donnees: DONNEES })
  const { ls } = await recevoir(depart, { existant: { 'accueil:annee': '6e-6h', 'lecture:reglages': '{"theme":"creme"}' } })
  assert.equal(ls.getItem('accueil:annee'), '6e-6h')
  assert.equal(ls.getItem('lecture:reglages'), '{"theme":"creme"}')
  assert.equal(ls.getItem('classe:code'), 'ABCD-1234', 'les clés absentes arrivent quand même')
})

await test('réception : une clé sb-… ou math-belgium-auth… glissée dans le paquet est refusée', async () => {
  const paquet = { v: 1, d: { 'sb-x-auth-token': 'piege', 'math-belgium-auth': 'piege', 'transfert:recu': 'piege', ok: 'oui', nombre: 3 }, h: '' }
  const frag = 'j.' + Buffer.from(JSON.stringify(paquet)).toString('base64url')
  const { ls } = await recevoir(`${ADRESSE_SITE}/#mb-transfert=${frag}`)
  const o = ls.objet()
  assert.equal(o.ok, 'oui')
  assert.ok(!('sb-x-auth-token' in o) && !('math-belgium-auth' in o) && !('nombre' in o), 'sessions et valeurs non textuelles refusées')
  assert.notEqual(o['transfert:recu'], 'piege')
})

await test('lien piégé : sans la bonne page précédente, rien n’est importé et l’application démarre', async () => {
  const { depart } = await envoyer({ donnees: DONNEES, chemin: '/suivi' })
  for (const referrer of ['', 'https://exemple.org/', 'https://math-belgium.vercel.app.piege.org/', 'http://math-belgium.vercel.app/', ADRESSE_SITE + '/']) {
    const { ls, etat } = await recevoir(depart, { referrer })
    assert.equal(ls.length, 0, `rien importé (referrer « ${referrer} »)`)
    assert.equal(etat.transfert, false, 'application non bloquée')
    assert.equal(etat.recharge, false)
    assert.equal(etat.adresse, '/suivi', 'fragment retiré')
  }
})

await test('données illisibles : rien importé, fragment retiré, page rechargée', async () => {
  for (const frag of ['g.@@@', 'x.abc', 'j.' + Buffer.from('pas du json').toString('base64url'), 'j.' + Buffer.from('{"v":2,"d":{"a":"b"}}').toString('base64url')]) {
    const { ls, etat } = await recevoir(`${ADRESSE_SITE}/4e/calcul-vectoriel#mb-transfert=${frag}`)
    assert.equal(ls.length, 0, frag)
    assert.equal(etat.recharge, true)
    assert.equal(etat.adresse, '/4e/calcul-vectoriel')
  }
})

await test('« g. » sans DecompressionStream : rien importé, page rechargée sans le fragment', async () => {
  const { depart } = await envoyer({ donnees: DONNEES })
  const { ls, etat } = await recevoir(depart, { decompression: false })
  assert.equal(ls.length, 0)
  assert.equal(etat.recharge, true)
})

await test('fragment d’origine douteux (pas un « # », ou un autre transfert) : écarté', async () => {
  for (const h of ['javascript:alert(1)', '//piege.org', '#mb-transfert=j.e30']) {
    const frag = 'j.' + Buffer.from(JSON.stringify({ v: 1, d: { a: 'b' }, h })).toString('base64url')
    const { etat } = await recevoir(`${ADRESSE_SITE}/x?y=1#mb-transfert=${frag}`)
    assert.equal(etat.adresse, '/x?y=1', h)
  }
})

await test('plafond : ≈ 3 Mo de données → fragment ≤ 1,5 Mo, les plus grosses clés retirées d’abord, les petites gardées', async () => {
  const grosses = {}
  let graine = 7
  const hasard = () => (graine = (graine * 1103515245 + 12345) % 2 ** 31)
  for (let i = 0; i < 30; i++) grosses[`grosse:${String(i).padStart(2, '0')}`] = Buffer.from(Array.from({ length: 75000 + i * 100 }, () => (hasard() >> 16) % 256)).toString('base64')
  const avertissements = []
  const { depart } = await envoyer({ donnees: { ...grosses, ...DONNEES }, avertissements })
  const fragment = depart.slice(depart.indexOf('#mb-transfert=') + '#mb-transfert='.length)
  assert.ok(fragment.length <= 1500000, `fragment ${fragment.length}`)
  assert.ok(fragment.length > 1000000, `le plafond est bien rempli (pas tout retiré) : ${fragment.length}`)
  const { ls } = await recevoir(depart)
  for (const k of ['lecture:reglages', 'accueil:annee', 'classe:code']) assert.equal(ls.getItem(k), DONNEES[k], k)
  const recues = Object.keys(grosses).filter((k) => ls.getItem(k) !== null)
  const retirees = Object.keys(grosses).filter((k) => ls.getItem(k) === null)
  assert.ok(retirees.length > 0 && recues.length > 0)
  assert.ok(Math.min(...retirees.map((k) => grosses[k].length)) >= Math.max(...recues.map((k) => grosses[k].length)), 'les plus grosses d’abord')
  assert.ok(avertissements.some((a) => String(a[0]).includes('trop grosse')), 'clés retirées listées en console')
  console.log(`   (${(Object.values(grosses).join('').length / 1e6).toFixed(2)} Mo → fragment de ${(fragment.length / 1e6).toFixed(2)} Mo, ${retirees.length} clé(s) retirée(s) sur 30)`)
})

await test('déjà envoyé (marqueur de plus d’une minute) ou rien à emporter : redirection simple', async () => {
  const vieux = new Date(Date.now() - 5 * 60 * 1000).toISOString()
  const a = await envoyer({ donnees: { ...DONNEES, 'transfert:envoye': vieux }, chemin: '/5e-4h/suites', recherche: '?a=b', fragment: '#reviser' })
  assert.equal(a.depart, `${ADRESSE_SITE}/5e-4h/suites?a=b#reviser`)
  const b = await envoyer({ donnees: { 'sb-x-auth-token': 'secret' }, chemin: '/carnet' })
  assert.equal(b.depart, `${ADRESSE_SITE}/carnet`)
  assert.equal(b.ls.getItem('transfert:envoye'), null, 'pas de marqueur sans envoi')
})

await test('marqueur de moins d’une minute : données renvoyées (premier départ peut-être interrompu)', async () => {
  const { depart } = await envoyer({ donnees: { ...DONNEES, 'transfert:envoye': new Date(Date.now() - 5000).toISOString() } })
  assert.ok(depart.includes('#mb-transfert='))
})

await test('application installée : message montré, pas de départ immédiat, départ avec les données au bouton', async () => {
  const r = await envoyer({ donnees: DONNEES, installee: true })
  assert.equal(r.depart, null, 'pas de départ immédiat')
  assert.equal(r.elements.installee.hidden, false)
  assert.equal(r.elements.continuer.textContent, 'Continuer')
  r.elements.continuer.ecouteurs.click({ preventDefault() {} })
  assert.ok(r.departFinal().includes('#mb-transfert=g.'), 'départ avec les données')
  assert.ok(r.ls.getItem('transfert:envoye'), 'marqueur posé au départ')
})

await test('lien touché avant que les données soient prêtes : on part avec elles, pas sans', async () => {
  const ls = new Stockage(DONNEES)
  let depart = null
  const el = {}
  const element = (id) => (el[id] ??= { href: '', textContent: '', hidden: true, ecouteurs: {}, addEventListener(t, f) { this.ecouteurs[t] = f } })
  const bac = { location: { pathname: '/', search: '', hash: '', replace: (u) => { depart = u } }, localStorage: ls, document: { getElementById: element }, navigator: {}, matchMedia: () => ({ matches: false }), console: { warn() {} }, setTimeout, TextEncoder, Response, Blob, btoa, Uint8Array, Date, Promise, String, Object, Math, JSON, isNaN, CompressionStream }
  bac.window = bac
  vm.runInNewContext(SCRIPT_ENVOI, bac)
  el.continuer.ecouteurs.click({ preventDefault() {} })
  assert.equal(depart, null, 'pas de départ sans les données')
  for (let i = 0; i < 400 && depart === null; i++) await attendre(5)
  assert.ok(depart && depart.includes('#mb-transfert='))
})

await test('adresse du site : une seule source, aucune ancienne adresse dans src/ (scripts/verifier-adresse-site.mjs)', async () => {
  const sortie = execFileSync(process.execPath, [join(RACINE, 'scripts/verifier-adresse-site.mjs')], { encoding: 'utf8' })
  assert.match(sortie, /une seule source/)
})

console.log(`\n${n} tests réussis.`)
