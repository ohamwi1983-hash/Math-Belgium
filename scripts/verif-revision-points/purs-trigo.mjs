// Vérification du redécoupage du 5e (4h) « Trigonométrie » (19/12/2026 : 8 points → 18 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un
// chapitre : correspondance des anciens points »). Quatrième redécoupage d'un chapitre de 5e (4h). Quatre anciens points
// éclatés : `arcs-secteurs` (→ encadrer-nombre-pi, radian, arc-secteur (principal)), `parametres` (→ cercle-trigonometrique,
// valeurs-exactes, fonction-sinus, fonction-cosinus, fonction-tangente, parametres-sinusoide (principal)), `equations`
// (→ equations-de-base (principal), equation-argument, equations-a-transformer) et `modeliser` (→ modeliser-sinusoide
// (principal), inequations-sinusoidales). Les 4 autres points gardent leur id et leurs blocs aux mêmes rangs.
//
//   node scripts/verif-revision-points/purs-trigo.mjs [commit-de-reference]   (défaut : dd2ba21f, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet (points et sous-parties), ordre des points, plans d'évaluation, corrections du cours,
//     signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'dd2ba21f'
const SLUG = 'trigonometrie'
const NIVEAU = '5e-4h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const AS = 'arcs-secteurs'
const PA = 'parametres'
const EQ = 'equations'
const MO = 'modeliser'
const ANCIENS = {
  [AS]: { principal: 'arc-secteur', heritiers: ['encadrer-nombre-pi', 'radian', 'arc-secteur'] },
  [PA]: { principal: 'parametres-sinusoide', heritiers: ['cercle-trigonometrique', 'valeurs-exactes', 'fonction-sinus', 'fonction-cosinus', 'fonction-tangente', 'parametres-sinusoide'] },
  [EQ]: { principal: 'equations-de-base', heritiers: ['equations-de-base', 'equation-argument', 'equations-a-transformer'] },
  [MO]: { principal: 'modeliser-sinusoide', heritiers: ['modeliser-sinusoide', 'inequations-sinusoidales'] },
}
const P1 = 'Arcs, secteurs et aires'
const P2 = 'Le cercle trigonométrique'
const P3 = 'Les fonctions sinusoïdales'
const P4 = 'Équations et modélisation'
const GARDES = {
  polygones: { partie: P1, ajout: 0, cartes: 0 },
  'geometrie-cercle': { partie: P1, ajout: 1, cartes: 0 },
  'lecture-graphique': { partie: P3, ajout: 0, cartes: 0 },
  extremums: { partie: P3, ajout: 0, cartes: 0 },
}
const POINTS_APRES = ['encadrer-nombre-pi', 'radian', 'arc-secteur', 'polygones', 'geometrie-cercle', 'cercle-trigonometrique', 'valeurs-exactes', 'fonction-sinus', 'fonction-cosinus', 'fonction-tangente', 'parametres-sinusoide', 'lecture-graphique', 'extremums', 'equations-de-base', 'equation-argument', 'equations-a-transformer', 'modeliser-sinusoide', 'inequations-sinusoidales']
const PARTIES = [P1, P2, P3, P4]
const CHAMPS_CHANGES = new Set()
const versAvantComp = (u) => u

// Textes retouchés à dessein (formules identiques) : renvois `[[#…]]` vers les nouveaux points.
const RETOUCHES = new Map([
  [`${EQ}:1`, 'tableau « quelle méthode ? » : les exemples de trig(ax + b) = c sont au point [[#equation-argument]]'],
  [`${EQ}:3`, 'paragraphe : le tableau des valeurs exactes est au point [[#valeurs-exactes]] (et non plus [[#parametres]])'],
  [`${EQ}:13`, 'cas général : « (point [[#equations-de-base]]) » au lieu de « (ci-dessus) »'],
  [`${MO}:18`, 'inéquation : « (points [[#equations-de-base,#equation-argument]]) » au lieu de « (point précédent) »'],
  [`${MO}:20`, 'exemple « un arc » : la grande roue de l\'exemple résolu du point [[#modeliser-sinusoide]]'],
])
// Défauts visuels corrigés après coup (19/12/2026), sur des blocs d'avant : propriétés des figures (étiquettes déplacées,
// cadre, branches de tan bornées) et formules longues coupées en plusieurs `$…$` (même texte, mêmes formules mises bout à
// bout). Comparés sans exiger l'identité : même sorte de bloc, formules identiques une fois recollées.
const RETOUCHES_VISUELLES = new Map([
  [`${AS}:4`, 'figure d\'Archimède : cadre élargi à droite, étiquettes A, B, H, F, AB=2r sinα, DE=2r tanα déplacées'],
  ['geometrie-cercle:3', 'segment circulaire : secteur tourné vers le haut (le rayon [OB] barrait « O ») ; aire du triangle et corde AB coupées'],
  [`${PA}:15`, 'courbe de sin : graduations kπ posées au-dessus de l\'axe'],
  [`${PA}:16`, 'courbe de cos : graduations π⁄2 + kπ au-dessus de l\'axe, « x » sous l\'axe'],
  [`${PA}:17`, 'courbe de tan : branches bornées à |tan x| ≤ 10, graduations kπ à droite'],
  [`${PA}:31`, 'construction complète : étiquettes de la figure, résultat et étape 1 coupés en plusieurs formules'],
  ['lecture-graphique:3', 'lecture complète : xMax 7,5, « x₀ » à droite du point'],
  ['extremums:6', 'extremums réunis : « −1 » à droite de l\'axe'],
  [`${MO}:4`, 'grande roue : formule de la phase coupée'],
  [`${MO}:5`, 'grande roue : figure (« t=0 », « t (min) ») déplacées'],
  [`${MO}:6`, 'deux candidats pour φ : vérification hauteur(4⁄3) coupée ; condition initiale coupée à ⟺ (19/12)'],
  [`${MO}:12`, 'deux points de la courbe : 4 sin(3ω + φ) + 10 = 12 coupée'],
  [`${MO}:19`, 'méthode de l\'inéquation : sin(u) ≥ m ⟺ … et « + 2kπ » coupés'],
  [`${MO}:21`, 'figure de l\'inéquation : « 8/3 », « 16/3 », « t (min) »'],
  // Finitions du 19/12/2026 : toutes les formules qui défilaient de plus de 2 px à 390 ⁄ 1 280 px, coupées aux signes.
  [`${AS}:18`, 'r = 2A⁄s : coupée à ⟺ et au dernier ='],
  ['polygones:6', 'astuce de l\'aire totale : coupée aux = et ≈'],
  ['geometrie-cercle:2', 'rappel du segment circulaire : coupée au second ='],
  ['geometrie-cercle:6', 'méthode de l\'angle au centre : c² = … coupée au second ='],
  ['geometrie-cercle:8', 'essuie-glace : aire coupée aux = et ≈'],
  ['geometrie-cercle:9', 'angle au centre à partir de la corde : cos θ coupée aux ='],
  ['geometrie-cercle:10', 'lentille : cos θ₂ et segment du petit cercle coupés'],
  ['extremums:4', 'retour à x (ω x + φ = π⁄2 + kπ) : coupée à ⟺'],
  [`${EQ}:15`, 'deux familles de solutions : x coupée à ⟹ ; ensemble S en \\frac (voir FORMULES_REECRITES)'],
  [`${EQ}:20`, 'tangente, une seule famille : 2x = … coupée à = et ⟹'],
  [`${EQ}:23`, 'produit nul : second facteur coupé à ⟺ et ⟹'],
  [`${EQ}:29`, 'une racine à rejeter : coupée à ⟺'],
  [`${EQ}:36`, 'convertir, puis égaler les arguments : familles coupées à ⟺'],
  [`${MO}:16`, 'atelier de la durée du jour : cos H₀ coupée au ='],
])
// Blocs retouchés à dessein (RETOUCHES) ET dont une formule est coupée : formules comparées recollées.
const RETOUCHES_COUPEES = new Set([`${EQ}:1`])
// Formule réécrite (pas seulement coupée), le 19/12/2026 : l'ensemble des six solutions défilait de 16 px à 390 px ;
// ses fractions passent de \dfrac à \frac (même lecture en mots). Appliqué au bloc d'avant avant de comparer.
const FORMULES_REECRITES = new Map([
  [`${EQ}:15`, [['S = \\left\\{\\dfrac{7\\pi}{36}\\,;\\dfrac{23\\pi}{36}\\,;\\dfrac{31\\pi}{36}\\,;\\dfrac{47\\pi}{36}\\,;\\dfrac{55\\pi}{36}\\,;\\dfrac{71\\pi}{36}\\right\\}', 'S = \\left\\{\\frac{7\\pi}{36}\\,;\\frac{23\\pi}{36}\\,;\\frac{31\\pi}{36}\\,;\\frac{47\\pi}{36}\\,;\\frac{55\\pi}{36}\\,;\\frac{71\\pi}{36}\\right\\}']]],
])
const reecrire = (cle, b) => {
  let t = JSON.stringify(b)
  for (const [a, n] of FORMULES_REECRITES.get(cle) ?? []) {
    const [aj, nj] = [a, n].map((x) => JSON.stringify(x).slice(1, -1))
    verifier(t.split(aj).length === 2, `${cle} : formule à réécrire trouvée une fois`)
    t = t.replace(aj, () => nj)
  }
  return JSON.parse(t)
}
// Cartes « Teste-toi » dont une formule est coupée (19/12/2026) : mêmes champs, formules recollées identiques.
const CARTES_COUPEES = new Set([`${MO}:3`])
const formulesRecollees = (x) => [...JSON.stringify(x).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]).join('').replace(/\s+/g, '')
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'encadrer-nombre-pi:10', 'encadrer-nombre-pi:11', 'radian:4', 'radian:5', 'arc-secteur:0', 'arc-secteur:1', 'geometrie-cercle:16',
  'cercle-trigonometrique:5', 'cercle-trigonometrique:6', 'cercle-trigonometrique:7', 'valeurs-exactes:2', 'valeurs-exactes:3',
  'fonction-sinus:6', 'fonction-sinus:7', 'fonction-sinus:9', 'fonction-sinus:10',
  'fonction-cosinus:0', 'fonction-cosinus:2', 'fonction-cosinus:3', 'fonction-cosinus:4',
  'fonction-tangente:0', 'fonction-tangente:2', 'fonction-tangente:3', 'parametres-sinusoide:14', 'parametres-sinusoide:15',
  'equations-de-base:10', 'equations-a-transformer:18',
  'modeliser-sinusoide:9', 'modeliser-sinusoide:10', 'modeliser-sinusoide:11', 'modeliser-sinusoide:20', 'modeliser-sinusoide:22',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 7
// Aucune question « Formule » nouvelle.
const FORMULES_NOUVELLES = []

const copies = []
const copier = (chemin, contenu) => {
  writeFileSync(chemin, contenu)
  copies.push(chemin)
}
const git = (chemin) => execFileSync('git', ['show', `${REF}:${chemin}`], { encoding: 'utf8', maxBuffer: 64 << 20 })

let ok = 0
let echecs = 0
const verifier = (cond, message) => {
  if (cond) ok++
  else {
    echecs++
    console.error(`✗ ${message}`)
  }
}
const egal = (a, b, message) => verifier(JSON.stringify(a) === JSON.stringify(b), `${message}\n    attendu ${JSON.stringify(b)}\n    obtenu  ${JSON.stringify(a)}`)
const formules = (x) => [...JSON.stringify(x).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]).sort()
const somme = (l) => l.reduce((n, x) => n + x, 0)

const stockage = () => {
  const m = new Map()
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size } }
}
globalThis.localStorage = stockage()
globalThis.sessionStorage = stockage()
globalThis.window = globalThis
globalThis.addEventListener ??= () => {}
globalThis.dispatchEvent ??= () => true

copier(`src/content/chapters/${NIVEAU}/__ancien__${SLUG}.ts`, git(CHEMIN))
copier('src/lib/questionsFormules/__ancien__niveau5e.ts', git('src/lib/questionsFormules/niveau5e.ts'))
copier('src/lib/__ancien__evaluationPayload.ts', git('src/lib/evaluationPayload.ts') + '\nexport { ENONCES_DEMONSTRATION as __ENONCES, QUESTIONS_COMPREHENSION as __COMPREHENSION }\n')

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
try {
  const charger = (m) => vite.ssrLoadModule(m)
  const ancienModule = await charger(`/src/content/chapters/${NIVEAU}/__ancien__${SLUG}.ts`)
  const avant = Object.values(ancienModule).find((v) => v && v.slug === SLUG)
  const { findChapter, LEVELS_BRUTS } = await charger('/src/content/chaptersIndex.ts')
  const apres = findChapter(NIVEAU, SLUG)
  const apresBrut = LEVELS_BRUTS.flatMap((l) => l.chapters).find((c) => c.levelSlug === NIVEAU && c.slug === SLUG)
  const cp = await charger('/src/lib/correspondancePoints.ts')
  const payload = await charger('/src/lib/evaluationPayload.ts')
  const formulesModule = await charger('/src/lib/questionsFormules/__ancien__niveau5e.ts')
  const formulesAvant = Object.values(formulesModule).find((v) => v && v[SLUG])
  const payloadAvant = await charger('/src/lib/__ancien__evaluationPayload.ts')
  const anciensPoints = avant.sections
  const sectionAvant = (id) => anciensPoints.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, [AS, 'polygones', 'geometrie-cercle', PA, 'lecture-graphique', 'extremums', EQ, MO], 'points d\'avant (8)')
  egal(apres.intro, undefined, 'le chapitre n\'a pas d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (18)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 18')
  egal([...new Set(apres.sections.map((s) => s.partie))], PARTIES, 'quatre parties, dans l\'ordre')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  const retouchesVisuelles = []
  for (const s of anciensPoints) {
    s.blocks.forEach((b, i) => {
      const place = cp.blocActuel(apres, s.id, i)
      verifier(place !== null, `bloc ${s.id}:${i} introuvable`)
      if (!place) return
      const nouveau = sectionBrute(place.section).blocks[place.rang]
      blocsCompares++
      const cle = `${s.id}:${i}`
      if (JSON.stringify(nouveau) === JSON.stringify(b)) {
        identiques++
        verifier(!RETOUCHES.has(cle), `${cle} : retouche annoncée mais bloc identique`)
        verifier(!RETOUCHES_VISUELLES.has(cle), `${cle} : retouche visuelle annoncée mais bloc identique`)
      } else if (RETOUCHES_VISUELLES.has(cle)) {
        egal(formulesRecollees(nouveau), formulesRecollees(reecrire(cle, b)), `${cle} : mêmes formules, une fois recollées`)
        egal(nouveau.kind, b.kind, `${cle} : même sorte de bloc`)
        retouchesVisuelles.push(cle)
      } else {
        verifier(RETOUCHES.has(cle), `${cle} → ${place.section}:${place.rang} : bloc changé sans raison annoncée\n    avant ${JSON.stringify(b).slice(0, 400)}\n    après ${JSON.stringify(nouveau).slice(0, 400)}`)
        if (RETOUCHES_COUPEES.has(cle)) egal(formulesRecollees(nouveau), formulesRecollees(b), `${cle} : mêmes formules, une fois recollées`)
        else egal(formules(nouveau), formules(b), `${cle} : mêmes formules`)
        egal(nouveau.kind, b.kind, `${cle} : même sorte de bloc`)
        retouches.push(`${cle} → ${place.section}:${place.rang} (${RETOUCHES.get(cle)})`)
      }
    })
    ;(s.cartes ?? []).forEach((c, i) => {
      const cle = cp.carteActuelle(apres, `${s.id}:${i}`)
      verifier(cle !== null, `carte ${s.id}:${i} introuvable`)
      if (!cle) return
      const [sec, n] = [cle.slice(0, cle.lastIndexOf(':')), Number(cle.slice(cle.lastIndexOf(':') + 1))]
      const carte = sectionBrute(sec).cartes[n]
      if (CARTES_COUPEES.has(`${s.id}:${i}`)) {
        verifier(JSON.stringify(carte) !== JSON.stringify(c), `carte ${s.id}:${i} : coupée à dessein`)
        egal(Object.keys(carte), Object.keys(c), `carte ${s.id}:${i} → ${cle} : mêmes champs`)
        egal(formulesRecollees(carte), formulesRecollees(c), `carte ${s.id}:${i} → ${cle} : mêmes formules, une fois recollées`)
        egal(carte.question, c.question, `carte ${s.id}:${i} → ${cle} : même question`)
      } else egal(carte, c, `carte ${s.id}:${i} → ${cle}`)
    })
    if (!ANCIENS[s.id]) {
      const { ajout, partie, cartes: nCartes } = GARDES[s.id]
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) {
        if (CHAMPS_CHANGES.has(`${s.id}:${champ}`)) {
          verifier(JSON.stringify(sectionBrute(s.id)[champ]) !== JSON.stringify(s[champ]), `${s.id} : « ${champ} » changé à dessein`)
          continue
        }
        const apresChamp = champ === 'utilise' ? versAvantComp(sectionBrute(s.id)[champ]) : sectionBrute(s.id)[champ]
        egal(apresChamp ?? null, s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      }
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
  egal(RETOUCHES_VISUELLES.size, retouchesVisuelles.length, 'toutes les retouches visuelles annoncées sont faites')
  {
    const tout = JSON.stringify(apresBrut.sections)
    verifier(!/\[\[#(arcs-secteurs|parametres|equations|modeliser)\]\]/.test(tout), 'plus aucun renvoi interne vers un ancien id')
    verifier(!/point précédent/.test(tout), 'plus de « (point précédent) » : renvoi calculé')
  }
  const places = new Set()
  for (const s of anciensPoints)
    s.blocks.forEach((_, i) => {
      const p = cp.blocActuel(apres, s.id, i)
      if (p) {
        verifier(!places.has(`${p.section}:${p.rang}`), `deux anciens blocs à la même place ${p.section}:${p.rang}`)
        places.add(`${p.section}:${p.rang}`)
      }
    })
  const ajoutes = []
  for (const s of apres.sections) s.blocks.forEach((b, i) => !places.has(`${s.id}:${i}`) && ajoutes.push(`${s.id}:${i}`))
  egal(ajoutes, NOUVEAUX, 'blocs nouveaux : exactement ceux annoncés')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    egal(cp.ancienPoint(apres, a)?.length, sectionAvant(a).blocks.length, `ancien point « ${a} » reconstitué (${sectionAvant(a).blocks.length} blocs)`)
    egal(cp.pointsActuels(apres, a), heritiers, `« ${a} » → ses héritiers`)
    egal(cp.pointActuel(apres, a), ANCIENS[a].principal, `« ${a} » → héritier principal`)
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      verifier(rangs.length > 0, `${h} : reprend au moins un bloc de « ${a} »`)
      egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
    }
  }
  // Les héritiers reprennent les phrases de « L'essentiel » d'avant mot pour mot (les principaux à leur rang).
  egal(sectionBrute('arc-secteur').essentiel[2], sectionAvant(AS).essentiel[2], 'arcs et secteurs : phrase 3 de « L\'essentiel », à son rang')
  egal(sectionBrute('encadrer-nombre-pi').essentiel[0], sectionAvant(AS).essentiel[0], 'encadrer π : phrase 1 de « L\'essentiel » des arcs reprise')
  egal(sectionBrute('radian').essentiel[0], sectionAvant(AS).essentiel[1], 'radian : phrase 2 de « L\'essentiel » des arcs reprise')
  egal(sectionBrute('parametres-sinusoide').essentiel.slice(1), sectionAvant(PA).essentiel.slice(1), 'paramètres : phrases 2 et 3 de « L\'essentiel », à leur rang')
  egal(sectionBrute('parametres-sinusoide').enTroisPhrases, sectionAvant(PA).enTroisPhrases, 'paramètres : « En trois phrases » gardé')
  egal(sectionBrute('equations-de-base').essentiel[0], sectionAvant(EQ).essentiel[0], 'équations de base : phrase 1 de « L\'essentiel », à son rang')
  egal(sectionBrute('equations-a-transformer').essentiel[0], sectionAvant(EQ).essentiel[2], 'équations à transformer : phrase 3 de « L\'essentiel » reprise')
  egal(sectionBrute('modeliser-sinusoide').essentiel.slice(0, 2), sectionAvant(MO).essentiel.slice(0, 2), 'modéliser : phrases 1 et 2 de « L\'essentiel », à leur rang')
  egal(sectionBrute('modeliser-sinusoide').enTroisPhrases, sectionAvant(MO).enTroisPhrases, 'modéliser : « En trois phrases » gardé')
  egal(sectionBrute('inequations-sinusoidales').essentiel[0], sectionAvant(MO).essentiel[2], 'inéquations : phrase 3 de « L\'essentiel » de modéliser reprise')
  for (const [a, p] of [[PA, 'parametres-sinusoide'], [MO, 'modeliser-sinusoide']]) for (const champ of ['title', 'titreCourt']) egal(sectionBrute(p)[champ], sectionAvant(a)[champ], `${p} : « ${champ} » d'avant`)
  egal(sectionBrute('arc-secteur').titreCourt, sectionAvant(AS).titreCourt, 'arc-secteur : titre court d\'avant')

  // Questions « Formule », démonstrations, compréhension : toutes retrouvées dans un héritier.
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    const ids = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    verifier(ids.length > 0, `questions « Formule » de « ${a} » lues`)
    for (const id of ids) {
      const trouve = heritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => q.id === id))
      verifier(trouve.length === 1, `question « Formule » ${id} : dans ${trouve.length} héritier(s)`)
    }
    const avantApp = payloadAvant.apparierEnoncesDemonstration(SLUG, sectionAvant(a))
    const exemples = sectionAvant(a).blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'exemple' || b.kind === 'exempleLibre')
    verifier(exemples.length > 0, `exemples de « ${a} » lus`)
    exemples.forEach(({ i }, k) => {
      const p = cp.blocActuel(apres, a, i)
      const sec = sectionApres(p.section)
      const app = payload.apparierEnoncesDemonstration(SLUG, sec)
      const rang = sec.blocks.filter((b) => b.kind === 'exemple' || b.kind === 'exempleLibre').indexOf(sec.blocks[p.rang])
      egal(app.enonces[rang], avantApp.enonces[k], `énoncé soigné de ${a}:${i} retrouvé dans ${p.section}`)
    })
  }
  {
    const tousHeritiers = [...new Set(Object.values(ANCIENS).flatMap((x) => x.heritiers))]
    const formulesEnPlus = tousHeritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => !Object.keys(ANCIENS).some((a) => (formulesAvant[SLUG]?.[a] ?? []).some((x) => x.id === q.id))))
    egal(formulesEnPlus, FORMULES_NOUVELLES, 'aucune question « Formule » nouvelle')
    const comp = (pl, sec) => pl.deriveQuestionsComprehension(SLUG, sec).map((q) => JSON.stringify(q))
    const compAvant = Object.keys(ANCIENS).flatMap((a) => comp(payloadAvant, a))
    const compApres = tousHeritiers.flatMap((h) => comp(payload, h))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const g of Object.keys(GARDES)) {
      egal(comp(payload, g), comp(payloadAvant, g), `compréhension du point gardé « ${g} » inchangée`)
      egal(QUESTIONS_FORMULES[SLUG][g] ?? null, formulesAvant[SLUG][g] ?? null, `« Formule » du point gardé « ${g} » inchangée`)
    }
  }
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')
  {
    const exemplesNouveaux = apres.sections.flatMap((s) => s.blocks.filter((b, i) => (b.kind === 'exemple' || b.kind === 'exempleLibre') && ajoutes.includes(`${s.id}:${i}`)))
    egal(exemplesNouveaux.length, EXEMPLES_NOUVEAUX, `${EXEMPLES_NOUVEAUX} exemples nouveaux, chacun avec son énoncé soigné`)
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  for (const g of Object.keys(GARDES)) egal(cp.pointActuel(apres, g), g, `point gardé « ${g} »`)
  egal(cp.blocActuel(apres, AS, 0), { section: 'encadrer-nombre-pi', rang: 0 }, 'vidéo d\'Archimède → encadrer π')
  egal(cp.blocActuel(apres, AS, 11), { section: 'encadrer-nombre-pi', rang: 12 }, 'carte 5gen56 → encadrer π, après le tableau des doublements')
  egal(cp.blocActuel(apres, AS, 1), { section: 'radian', rang: 0 }, 'vidéo du radian → le radian')
  egal(cp.blocActuel(apres, AS, 19), { section: 'radian', rang: 6 }, 'atelier « radian enroulé » → le radian')
  egal(cp.blocActuel(apres, AS, 15), { section: 'arc-secteur', rang: 2 }, 'démonstration s = rθ → arcs et secteurs')
  egal(cp.blocActuel(apres, AS, 21), { section: 'arc-secteur', rang: 6 }, 'carte 5gen6 → arcs et secteurs')
  egal(cp.blocActuel(apres, AS, 22), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, PA, 0), { section: 'cercle-trigonometrique', rang: 0 }, 'vidéo du cercle trigonométrique → son point')
  egal(cp.blocActuel(apres, PA, 8), { section: 'valeurs-exactes', rang: 1 }, 'tableau des valeurs exactes → valeurs exactes')
  egal(cp.blocActuel(apres, PA, 9), { section: 'valeurs-exactes', rang: 4 }, 'carte 5gen51 → valeurs exactes')
  egal(cp.blocActuel(apres, PA, 18), { section: 'fonction-sinus', rang: 8 }, 'atelier « cercle relié au graphique » → fonction sinus')
  egal(cp.blocActuel(apres, PA, 16), { section: 'fonction-cosinus', rang: 1 }, 'courbe de cos → fonction cosinus')
  egal(cp.blocActuel(apres, PA, 17), { section: 'fonction-tangente', rang: 1 }, 'courbe de tan → fonction tangente')
  egal(cp.blocActuel(apres, PA, 26), { section: 'parametres-sinusoide', rang: 8 }, 'exemple « identifier les paramètres » → paramètres')
  egal(cp.blocActuel(apres, PA, 32), { section: 'parametres-sinusoide', rang: 16 }, 'carte 5gen8 → paramètres, après le récapitulatif')
  egal(cp.blocActuel(apres, EQ, 0), { section: 'equation-argument', rang: 0 }, 'vidéo trig(ax + b) = c → cas général')
  egal(cp.blocActuel(apres, EQ, 1), { section: 'equations-a-transformer', rang: 0 }, 'tableau « quelle méthode ? » → équations à transformer')
  egal(cp.blocActuel(apres, EQ, 7), { section: 'equations-de-base', rang: 5 }, 'démonstration sin x = c → équations de base')
  egal(cp.blocActuel(apres, EQ, 15), { section: 'equation-argument', rang: 4 }, 'exemple « deux familles » → cas général')
  egal(cp.blocActuel(apres, EQ, 36), { section: 'equations-a-transformer', rang: 16 }, 'exemple « convertir, puis égaler » → à transformer')
  egal(cp.blocActuel(apres, EQ, 40), { section: 'equations-a-transformer', rang: 21 }, 'carte 5gen10 → à transformer (toutes les sortes d\'équations)')
  egal(cp.blocActuel(apres, MO, 4), { section: 'modeliser-sinusoide', rang: 4 }, 'grande roue → modéliser, même rang')
  egal(cp.blocActuel(apres, MO, 14), { section: 'modeliser-sinusoide', rang: 17 }, 'carte 5gen54 → modéliser')
  egal(cp.blocActuel(apres, MO, 20), { section: 'inequations-sinusoidales', rang: 3 }, 'exemple « un arc » → inéquations')
  egal(cp.blocActuel(apres, MO, 28), { section: 'inequations-sinusoidales', rang: 8 }, 'détective 5gen50 → fin du chapitre')
  egal(cp.blocActuel(apres, MO, 29), { section: 'modeliser-sinusoide', rang: 25 }, 'carte 5gen57 → modéliser')
  egal(cp.blocActuel(apres, 'extremums', 6), { section: 'extremums', rang: 6 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${AS}:titre`), 'arc-secteur:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${PA}:essentiel`), 'parametres-sinusoide:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${EQ}:15~2`), 'equation-argument:4~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${EQ}:carte1`), 'equation-argument:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'lecture-graphique:3'), 'lecture-graphique:3', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [AS, 'extremums'], derniere: PA }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[AS].heritiers, 'extremums'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'parametres-sinusoide', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${AS}:0`]: 'su', [`${PA}:3`]: 'revoir', [`${EQ}:1`]: 'su', [`${MO}:3`]: 'revoir', 'extremums:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['radian:0'], cartes['fonction-sinus:0'], cartes['equation-argument:0'], cartes['inequations-sinusoidales:0'], cartes['extremums:1']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['encadrer-nombre-pi:0'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: EQ, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'equations-de-base', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(PA)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 8, k: kind(PA, 8) }, { i: 26, k: kind(PA, 26) }] } }, s: [cleDe(PA)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, PA, 8)
  const pB = cp.blocActuel(apres, PA, 26)
  egal([pA.section, pB.section], ['valeurs-exactes', 'parametres-sinusoide'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 8 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 26 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[PA].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[PA].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: EQ, reponse: 'exemple', bloc: 23, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['equations-a-transformer', 3], 'signalement (exemple du produit nul) → équations à transformer, rang 3')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: MO, reponse: 'mot', bloc: null }).section, 'modeliser-sinusoide', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#extremums`, `${SLUG}#${MO}`]), ['extremums', ...ANCIENS[MO].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${EQ}`]), ANCIENS[EQ].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [AS], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[AS].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${PA}:26`, [{ t: 1 }]], [`d:${AS}:titre`, [{ t: 2 }]], ['d:extremums:6', [{ t: 3 }]], [`d:${EQ}:15`, [{ t: 4 }]]], blanches: { [`${PA}:26`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['parametres-sinusoide:8'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:parametres-sinusoide:8', 'd:arc-secteur:titre', 'd:extremums:6', 'd:equation-argument:4'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [EQ, 'extremums'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[EQ].heritiers, 'extremums'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties (chaque sous-titre d'avant suit son bloc).
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PA, 'extremums']), [...ANCIENS[PA].heritiers, 'extremums'], 'carnet : point entier → héritiers')
  const structAvant = carnet.structureChapitre(avant, null)
  const structApres = carnet.structureChapitre(apres, null)
  const attendus = {
    [AS]: ['encadrer-nombre-pi'],
    [PA]: ['cercle-trigonometrique', 'fonction-sinus', 'parametres-sinusoide'],
    [EQ]: ['equations-de-base', 'equation-argument', 'equations-a-transformer', 'equations-a-transformer', 'equations-a-transformer'],
    [MO]: ['modeliser-sinusoide', 'inequations-sinusoidales'],
  }
  egal(Object.keys(ANCIENS).flatMap((a) => structAvant.find((x) => x.id === a).sousParties.map((sp) => sp.id)).length, 11, 'carnet : 11 sous-parties dans les anciens points')
  for (const a of Object.keys(ANCIENS)) {
    const sps = structAvant.find((x) => x.id === a).sousParties
    egal(sps.length, attendus[a].length, `carnet : ${attendus[a].length} sous-partie(s) dans « ${a} »`)
    sps.forEach((sp, k) => {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      egal(t.length, 1, `carnet : sous-partie « ${sp.titre} » traduite en une seule`)
      verifier(t[0] === attendus[a][k] || t[0].startsWith(`${attendus[a][k]}/`), `carnet : « ${sp.titre} » → ${attendus[a][k]} (obtenu ${t[0]})`)
      const existe = structApres.some((x) => x.sousParties.some((q) => q.id === t[0]) || x.id === t[0])
      verifier(existe, `carnet : « ${t[0]} » existe dans le chapitre d'après`)
    })
  }
  {
    const sp = structAvant.find((x) => x.id === 'geometrie-cercle').sousParties[0].id
    egal(carnet.traduireParties(NIVEAU, SLUG, [sp]), [sp], 'carnet : sous-partie d\'un point gardé intacte')
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['extremums', MO, EQ, AS, 'polygones', 'geometrie-cercle', PA, 'lecture-graphique'], masques: ['polygones'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['extremums', 'modeliser-sinusoide', 'inequations-sinusoidales', 'equations-de-base', 'equation-argument', 'equations-a-transformer', 'encadrer-nombre-pi', 'radian', 'arc-secteur', 'polygones', 'geometrie-cercle', 'cercle-trigonometrique', 'valeurs-exactes', 'fonction-sinus', 'fonction-cosinus', 'fonction-tangente', 'parametres-sinusoide', 'lecture-graphique'], 'ordre des points : héritiers à la place de l\'ancien point, sans doublon')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 18 points, chacun une fois')
  egal(r.masques, ['polygones'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [PA] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[PA].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: AS, type: 'exercice', cle: '5gen6', parVariante: { a: 1 } }),
      Lg({ sectionId: AS, type: 'exercice', cle: '5gen56' }),
      Lg({ sectionId: PA, type: 'exercice', cle: '5gen8' }),
      Lg({ sectionId: PA, type: 'exercice', cle: '5gen51' }),
      Lg({ sectionId: PA, type: 'exercice', cle: '5gen52' }),
      Lg({ sectionId: EQ, type: 'exercice', cle: '5gen10' }),
      Lg({ sectionId: MO, type: 'exercice', cle: '5gen13' }),
      Lg({ sectionId: MO, type: 'exercice', cle: '5gen54' }),
      Lg({ sectionId: MO, type: 'exercice', cle: '5gen55' }),
      Lg({ sectionId: MO, type: 'exercice', cle: '5gen50' }),
      Lg({ sectionId: MO, type: 'exercice', cle: '5gen57' }),
      Lg({ sectionId: AS, type: 'vraiFaux', cle: 'arcsEtSecteurs' }),
      Lg({ sectionId: PA, type: 'vraiFaux', cle: 'parametresSinusoide' }),
      Lg({ sectionId: EQ, type: 'vraiFaux', cle: 'equationsTrigonometriques' }),
      Lg({ sectionId: EQ, type: 'vraiFaux', cle: 'identitesEtFactorisation' }),
      Lg({ sectionId: MO, type: 'vraiFaux', cle: 'geometrieEtModelisation' }),
      Lg({ sectionId: EQ, type: 'demonstration', nombre: 4 }),
      Lg({ sectionId: PA, type: 'formule', nombre: 2 }),
      Lg({ sectionId: AS, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'geometrie-cercle', type: 'vraiFaux', cle: 'geometrieEtModelisation' }),
      Lg({ sectionId: 'extremums', type: 'exercice', cle: '5gen11' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '5gen6'), ['arc-secteur×1'], 'plan : 5gen6 → arcs et secteurs')
  egal(lignes.find((l) => l.cle === '5gen6')?.parVariante, { a: 1 }, 'plan : 5gen6, variantes choisies gardées')
  egal(ou('exercice', '5gen56'), ['encadrer-nombre-pi×1'], 'plan : 5gen56 → encadrer π')
  egal(ou('exercice', '5gen8'), ['parametres-sinusoide×1'], 'plan : 5gen8 → paramètres')
  egal(ou('exercice', '5gen51'), ['valeurs-exactes×1'], 'plan : 5gen51 → valeurs exactes')
  egal(ou('exercice', '5gen52'), ['parametres-sinusoide×1'], 'plan : 5gen52 → paramètres')
  egal(ou('exercice', '5gen10'), ['equations-a-transformer×1'], 'plan : 5gen10 → équations à transformer (sa carte)')
  egal(ou('exercice', '5gen13'), ['modeliser-sinusoide×1'], 'plan : 5gen13 → modéliser')
  egal(ou('exercice', '5gen54'), ['modeliser-sinusoide×1'], 'plan : 5gen54 → modéliser')
  egal(ou('exercice', '5gen57'), ['modeliser-sinusoide×1'], 'plan : 5gen57 → modéliser')
  egal(ou('exercice', '5gen55'), ['inequations-sinusoidales×1'], 'plan : 5gen55 → inéquations')
  egal(ou('exercice', '5gen50'), ['inequations-sinusoidales×1'], 'plan : détective 5gen50 → dernier point')
  egal(ou('vraiFaux', 'arcsEtSecteurs'), ['arc-secteur×1'], 'plan : vrai/faux « arcs et secteurs » → arcs et secteurs')
  egal(ou('vraiFaux', 'parametresSinusoide'), ['parametres-sinusoide×1'], 'plan : vrai/faux « paramètres » → paramètres')
  egal(ou('vraiFaux', 'equationsTrigonometriques'), ['equations-de-base×1'], 'plan : vrai/faux « équations » → équations de base')
  egal(ou('vraiFaux', 'identitesEtFactorisation'), ['equations-a-transformer×1'], 'plan : vrai/faux « produit nul, substitution » → à transformer')
  egal(ou('vraiFaux', 'geometrieEtModelisation').sort(), ['geometrie-cercle×1', 'modeliser-sinusoide×1'], 'plan : vrai/faux « géométrie et modélisation » : modéliser, et le point gardé intact')
  egal(ou('exercice', '5gen11'), ['extremums×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 4, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const labels = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && !['geometrie-cercle', 'polygones'].includes(t.sectionId) && ['arcsEtSecteurs', 'parametresSinusoide', 'geometrieEtModelisation'].includes(t.quizTheme)).map((t) => t.label)
    egal(labels, ['Arcs et secteurs', 'Paramètres d’une fonction sinusoïdale', 'Modéliser une fonction sinusoïdale en contexte'], 'thèmes vrai ⁄ faux déplacés : libellé explicite (l\'ancien titre du point)')
  }
  for (const a of Object.keys(ANCIENS)) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
    const av = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(a)).filter((q) => q.id)
    const { lignes: ld } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'demonstration', nombre: av.length, choix: av.map((q) => q.id) })], [apres])
    egal(somme(ld.map((l) => l.choix?.length ?? 0)), av.length, `plan : exemples choisis de « ${a} », tous gardés`)
    for (const l of ld) {
      const banque = payload.deriveQuestionsOuvertes(SLUG, sectionApres(l.sectionId)).map((q) => q.id)
      verifier(l.choix.every((id) => banque.includes(id)), `plan : exemples de « ${a} » retrouvés dans la banque de ${l.sectionId}`)
    }
  }

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${PA}/blocks/21/items/2`), 's:parametres-sinusoide/blocks/3/items/2', 'correction : rappel du rôle des paramètres déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${EQ}/blocks/apres/23/0`), 's:equations-a-transformer/blocks/apres/3/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${AS}/cartes/3/question`), 's:radian/cartes/1/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${MO}/essentiel/1`), 's:modeliser-sinusoide/essentiel/1', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 's:extremums/blocks/3/text'), 's:extremums/blocks/3/text', 'correction : point gardé')
  for (const [a, n] of [[AS, 2], [PA, 1], [PA, 2], [EQ, 0], [MO, 0], [MO, 1]]) {
    const texteEss = cc.lireTexte(avant, `s:${a}/essentiel/${n}`)
    const res = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${a}/essentiel/${n}`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Phrase corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.misesDeCote.length, 0, `correction de « L'essentiel » ${n + 1} de « ${a} » : appliquée (phrase gardée à son rang)`)
  }
  {
    const texteBloc = cc.lireTexte(avant, `s:${PA}/blocks/21/items/2`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'z', cible: `s:${PA}/blocks/21/items/2`, nature: 'texte', empreinte: cc.empreinteTexte(texteBloc), valeur: 'Règle corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.appliquees.map((a) => a.cibleReelle), ['s:parametres-sinusoide/blocks/3/items/2'], 'correction d\'un bloc déplacé appliquée à sa nouvelle place')
    egal(res2.chapitre.sections.find((s) => s.id === 'parametres-sinusoide').blocks[3].items[2], 'Règle corrigée.', 'correction : texte remplacé')
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of Object.keys(ANCIENS)) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  const compte = (id) => (textes.match(new RegExp(`${NIVEAU}/${SLUG}#${id}[\\]"|]`, 'g')) ?? []).length
  egal(compte('radian'), 2, 'dérivées : 2 liens vers le radian (rappel « 1 radian … »)')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein, ${retouchesVisuelles.length} retouches visuelles), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
