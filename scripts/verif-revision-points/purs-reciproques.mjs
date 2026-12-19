// Vérification du redécoupage du 6e (6h) « Fonctions réciproques & cyclométriques » (17/12/2026, 6 → 11 points), sur le
// mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »). Même méthode que `purs-logarithmes.mjs`, pour DEUX anciens
// points éclatés : `reciproques` (→ 4 points, principal `definir-reciproque`) et `cyclometriques` (→ 3 points, principal
// `definir-arcfonctions`) ; `equations`, `derivees`, `graphiques` et `etude` gardent leur id (renvois retouchés, aucun bloc
// ajouté).
//
//   node scripts/verif-revision-points/purs-reciproques.mjs [commit-de-reference]   (défaut : 0924571e, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ou les figures complétées (`RETOUCHES_VISUELLES`, 19/12/2026) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '0924571e'
const SLUG = 'fonctions-reciproques-cyclometriques'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const RE = 'reciproques'
const CY = 'cyclometriques'
const EQ = 'equations'
const DE = 'derivees'
const GR = 'graphiques'
const ET = 'etude'
const ANCIENS = {
  [RE]: { principal: 'definir-reciproque', heritiers: ['definir-reciproque', 'trouver-reciproque', 'restreindre-domaine', 'deriver-reciproque'] },
  [CY]: { principal: 'definir-arcfonctions', heritiers: ['definir-arcfonctions', 'proprietes-arcfonctions', 'composer-arcfonctions'] },
}
const POINTS_APRES = [...ANCIENS[RE].heritiers, ...ANCIENS[CY].heritiers, EQ, DE, GR, ET]
// Points qui gardent leur id : même `partie`, aucun bloc ni carte ajouté (seulement des renvois retouchés).
const EQ_DE = 'Équations et dérivées'
const GRAPHES = 'Graphes et études'
const GARDES = {
  [EQ]: { partie: EQ_DE, ajout: 0, cartes: 0 },
  [DE]: { partie: EQ_DE, ajout: 0, cartes: 0 },
  [GR]: { partie: GRAPHES, ajout: 0, cartes: 0 },
  [ET]: { partie: GRAPHES, ajout: 0, cartes: 0 },
}
// Le point « expression et graphique » reçoit le graphique de la réciproque (anciens rangs 24–27) APRÈS l'expression
// analytique (30–36), dans l'ordre des synthèses du manuel : seul héritier dont l'ordre d'avant n'est pas gardé.
const ORDRE_CHANGE = new Set(['trouver-reciproque'])

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${RE}:24`, 'graphe de la réciproque : « L\'échange du domaine et de l\'image (point [[#definir-reciproque]]) » (au lieu de « Cet échange »)'],
  [`${RE}:38`, 'retour sur y = x² : « vu au point [[#definir-reciproque]] » (au lieu de « plus haut ») et x³ « (sa réciproque est dérivée au point [[#deriver-reciproque]]) » (au lieu de « vue plus bas ») ; figures (19/12/2026) : repères orthonormés, courbes et y = x nommées, graduations en y'],
  [`${RE}:43`, 'pente qui s\'inverse : « Tu as vu au point [[#trouver-reciproque]] » (au lieu de « Tu viens de voir »)'],
  [`${RE}:51`, 'bras robotisé : « (tu les verras à partir du point [[#definir-arcfonctions]]) » (au lieu de « au point suivant ») ; figure (19/12/2026) : graduations ±1, étiquette « direct » dégagée de la courbe'],
  [`${CY}:3`, 'pourquoi restreindre : injectivité « point [[#definir-reciproque]] », restriction « point [[#restreindre-domaine]] »'],
  [`${CY}:9`, 'Herschel : notation f⁻¹ « point [[#definir-reciproque]] »'],
  [`${CY}:10`, 'miroir : « point [[#trouver-reciproque]] »'],
  [`${CY}:12`, 'atelier du miroir : « point [[#trouver-reciproque]] »'],
  [`${CY}:26`, 'parité : « l\'encadré du point [[#definir-arcfonctions]] » et « le piège du point [[#definir-arcfonctions]] » (au lieu de « plus haut » ⁄ « ci-dessus »)'],
  [`${EQ}:11`, 'arcsin + arccos = π⁄2 : caractérisation « point [[#definir-arcfonctions]] »'],
  [`${EQ}:17`, 'arcfonction égale à un angle : caractérisation « point [[#definir-arcfonctions]] »'],
  [`${EQ}:20`, 'deux arcfonctions différentes : identités « point [[#composer-arcfonctions]] »'],
  [`${DE}:8`, 'd\'où viennent les formules : théorème « point [[#deriver-reciproque]] », identités « point [[#composer-arcfonctions]] »'],
  [`${DE}:9`, 'dérivée de arcsin : théorème « point [[#deriver-reciproque]] »'],
  [`${DE}:10`, 'dérivée de arccos (identité) : « (point [[#equations]]) » (au lieu de « point précédent »)'],
  [`${DE}:11`, 'dérivée de arccos (directe) : théorème « point [[#deriver-reciproque]] »'],
  [`${DE}:12`, 'dérivée de arctan : théorème « point [[#deriver-reciproque]] »'],
  [`${DE}:14`, 'ordre du raisonnement : théorème « point [[#deriver-reciproque]] »'],
])
// Figures complétées à dessein (19/12/2026, « les graphes manquent de données de base ») : noms des axes, points
// particuliers et leurs coordonnées exactes, nom de chaque courbe, asymptotes nommées, repère orthonormé pour y = x,
// étiquettes déplacées pour ne rien chevaucher. Même sorte de bloc, mêmes formules (légendes inchangées).
const RETOUCHES_VISUELLES = new Map([
  [`${RE}:8`, 'test de la droite horizontale (deux mini-graphes) : axes x ⁄ y, droite « y = 0,5 » nommée ; sur la parabole, « y = 0,5 » près de l\'axe (la courbe le barrait au format téléphone)'],
  [`${RE}:19`, 'x² et sa relation réciproque : repère orthonormé, points (1 ; 1) et (1 ; −1), courbes et y = x nommées'],
  [`${RE}:26`, 'f(x) = 2x + 1 et f⁻¹ : repère orthonormé, points (1 ; 3) et (3 ; 1), f, f⁻¹ et y = x nommées'],
  [`${RE}:40`, 'trinôme restreint : « (2 ; −3) » sous le sommet, f, f⁻¹ et y = x nommées'],
  [`${RE}:48`, 'vérification croisée : repère orthonormé, asymptotes x = 1 et y = 1, courbes et points nommés sans chevauchement'],
  [`${RE}:49`, 'x³ + x : f, f⁻¹, y = x et les deux pentes (4 et 1⁄4) nommées'],
  [`${CY}:4`, 'sin restreint : axes, graduations ±1, points (−π⁄2 ; −1) et (π⁄2 ; 1), sin nommé'],
  [`${CY}:5`, 'cos restreint : axes, points (0 ; 1) et (π ; −1), cos nommé, « 0 » retiré (sur l\'axe)'],
  [`${CY}:6`, 'tan restreint : trois branches seulement, asymptotes x = ±π⁄2 nommées, tan nommée'],
  [`${CY}:11`, 'sin et arcsin : repère orthonormé, quatre points nommés, sin, arcsin et y = x nommées'],
  [`${CY}:15`, 'arcsin ⁄ arccos ⁄ arctan sur le cercle : axes « cos » ⁄ « sin » (et « tan ») nommés et fléchés, « x » dans le cadre, « x » de arctan sur la tangente'],
  [`${CY}:21`, 'arcsin : points (−1 ; −π⁄2) et (1 ; π⁄2)'],
  [`${CY}:22`, 'arccos : points (−1 ; π) et (1 ; 0)'],
  [`${CY}:23`, 'arctan : noms des asymptotes dégagés de la courbe et des pointillés'],
  [`${CY}:43`, 'arcsin(sin 5π⁄6) : arc vert rapproché du cercle (il touchait « π⁄6 »)'],
  [`${CY}:50`, 'réfraction : arc de θ₂ agrandi (l\'étiquette touchait le rayon)'],
  [`${DE}:21`, 'angle de vue : schéma sans axes, distance x nommée, étiquettes dans le cadre ; graphe : graduations en θ'],
  [`${GR}:5`, 'trois arcfonctions : asymptotes y = ±π⁄2 tracées et nommées, graduations ±π⁄2 dégagées'],
  [`${GR}:9`, 'π⁄2 + 2·arcsin(x − 1) : centre (1 ; π⁄2) nommé, « (2 ; 3π⁄2) » dégagé de la courbe'],
  [`${GR}:10`, 'π⁄2 − 2·arctan(x + 1) : asymptotes nommées, centre (−1 ; π⁄2) nommé, graduations dégagées'],
  [`${ET}:5`, 'arctan(x) − x⁄2 : max et min avec leurs coordonnées exactes, asymptotes obliques nommées'],
  [`${ET}:8`, 'x·arctan(x) : origine (0 ; 0) et asymptotes obliques nommées'],
])
const formulesRecollees = (x) => [...JSON.stringify(x).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]).join('').replace(/\s+/g, '')
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'definir-reciproque:8',
  'trouver-reciproque:8', 'trouver-reciproque:13', 'trouver-reciproque:14', 'trouver-reciproque:16',
  'restreindre-domaine:4',
  'definir-arcfonctions:25',
  'proprietes-arcfonctions:12',
]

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
copier('src/lib/questionsFormules/__ancien__niveau6e.ts', git('src/lib/questionsFormules/niveau6e.ts'))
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
  const formulesModule = await charger('/src/lib/questionsFormules/__ancien__niveau6e.ts')
  const formulesAvant = Object.values(formulesModule).find((v) => v && v[SLUG])
  const payloadAvant = await charger('/src/lib/__ancien__evaluationPayload.ts')
  const sectionAvant = (id) => avant.sections.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, [RE, CY, EQ, DE, GR, ET], 'points d\'avant (6)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (11)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 11')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  const retouchesVisuelles = []
  for (const s of avant.sections) {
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
      } else if (RETOUCHES_VISUELLES.has(cle) && !RETOUCHES.has(cle)) {
        egal(formulesRecollees(nouveau), formulesRecollees(b), `${cle} : mêmes formules, une fois recollées`)
        egal(nouveau.kind, b.kind, `${cle} : même sorte de bloc`)
        retouchesVisuelles.push(cle)
      } else {
        verifier(RETOUCHES.has(cle), `${cle} → ${place.section}:${place.rang} : bloc changé sans raison annoncée\n    avant ${JSON.stringify(b).slice(0, 400)}\n    après ${JSON.stringify(nouveau).slice(0, 400)}`)
        egal(formules(nouveau), formules(b), `${cle} : mêmes formules`)
        egal(nouveau.kind, b.kind, `${cle} : même sorte de bloc`)
        retouches.push(`${cle} → ${place.section}:${place.rang} (${RETOUCHES.get(cle)})`)
      }
    })
    ;(s.cartes ?? []).forEach((c, i) => {
      const cle = cp.carteActuelle(apres, `${s.id}:${i}`)
      verifier(cle !== null, `carte ${s.id}:${i} introuvable`)
      if (!cle) return
      const [sec, n] = [cle.slice(0, cle.lastIndexOf(':')), Number(cle.slice(cle.lastIndexOf(':') + 1))]
      egal(sectionBrute(sec).cartes[n], c, `carte ${s.id}:${i} → ${cle}`)
    })
    if (!ANCIENS[s.id]) {
      const { ajout, partie, cartes: nCartes } = GARDES[s.id]
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length)) verifier(['historique', 'exemple', 'exempleLibre', 'illustration', 'definition', 'methode'].includes(b.kind), `${s.id} : ajout de fin = encart, exemple, figure, définition ou méthode (${b.kind})`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
  egal(RETOUCHES_VISUELLES.size, retouchesVisuelles.length, 'toutes les retouches visuelles annoncées sont faites')
  const places = new Set()
  for (const s of avant.sections)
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
    // Ordre relatif des blocs gardé dans chaque héritier.
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      if (!ORDRE_CHANGE.has(h)) egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
    }
  }

  // Questions « Formule », démonstrations, compréhension : toutes retrouvées dans un héritier.
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    const ids = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    verifier(ids.length > 0, `questions « Formule » de « ${a} » lues`)
    for (const id of ids) {
      const trouve = heritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => q.id === id))
      verifier(trouve.length === 1, `question « Formule » ${id} : dans ${trouve.length} héritier(s)`)
    }
    const demos = sectionAvant(a).blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'exempleLibre' && /^\s*démonstration/i.test(b.label ?? ''))
    const questionsAvant = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(a))
    egal(questionsAvant.length, demos.length, `« ${a} » : une question par démonstration`)
    for (const { b, i } of demos) {
      const p = cp.blocActuel(apres, a, i)
      const q = questionsAvant.find((x) => x.titre === b.label) ?? questionsAvant[demos.findIndex((d) => d.i === i)]
      const nouvelle = payload.deriveQuestionsOuvertes(SLUG, sectionApres(p.section)).find((x) => x.id === q?.id)
      verifier(!!nouvelle, `démonstration « ${b.label} » : question ${q?.id} dans le point ${p.section}`)
      if (nouvelle) egal(nouvelle.enonce, q.enonce, `démonstration « ${b.label} » : même énoncé`)
    }
    // Chaque exemple d'avant garde son énoncé soigné, dans le point où il est allé.
    const avantApp = payloadAvant.apparierEnoncesDemonstration(SLUG, sectionAvant(a))
    const exemples = sectionAvant(a).blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'exemple' || b.kind === 'exempleLibre')
    exemples.forEach(({ i }, k) => {
      const p = cp.blocActuel(apres, a, i)
      const sec = sectionApres(p.section)
      const app = payload.apparierEnoncesDemonstration(SLUG, sec)
      const rang = sec.blocks.filter((b) => b.kind === 'exemple' || b.kind === 'exempleLibre').indexOf(sec.blocks[p.rang])
      egal(app.enonces[rang], avantApp.enonces[k], `énoncé soigné de ${a}:${i} retrouvé dans ${p.section}`)
    })
  }
  const tousHeritiers = [...new Set(Object.values(ANCIENS).flatMap((x) => x.heritiers))]
  const compAvant = Object.keys(ANCIENS).flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q)))
  const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des trois anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, EQ), EQ, 'point gardé')
  egal(cp.blocActuel(apres, RE, 0), { section: 'definir-reciproque', rang: 0 }, 'vidéo 1/2 → définir la réciproque')
  egal(cp.blocActuel(apres, RE, 1), { section: 'trouver-reciproque', rang: 0 }, 'vidéo 2/2 → expression et graphique')
  egal(cp.blocActuel(apres, RE, 9), { section: 'definir-reciproque', rang: 9 }, 'sous-titre « relation réciproque » → définir (après l\'exemple nouveau)')
  egal(cp.blocActuel(apres, RE, 16), { section: 'definir-reciproque', rang: 16 }, 'démonstration « relation réciproque fonction » → définir')
  egal(cp.blocActuel(apres, RE, 28), { section: 'definir-reciproque', rang: 24 }, 'propriétés de la réciproque → définir')
  egal(cp.blocActuel(apres, RE, 29), { section: 'definir-reciproque', rang: 25 }, 'démonstration (f⁻¹)⁻¹ = f → définir')
  egal(cp.blocActuel(apres, RE, 52), { section: 'definir-reciproque', rang: 26 }, 'carte 6gen1 → définir')
  egal(cp.blocActuel(apres, RE, 30), { section: 'trouver-reciproque', rang: 1 }, 'sous-titre « expression analytique » → expression et graphique')
  egal(cp.blocActuel(apres, RE, 35), { section: 'trouver-reciproque', rang: 6 }, 'permutation → expression et graphique')
  egal(cp.blocActuel(apres, RE, 24), { section: 'trouver-reciproque', rang: 9 }, 'symétrie des graphes → expression et graphique')
  egal(cp.blocActuel(apres, RE, 27), { section: 'trouver-reciproque', rang: 12 }, 'atelier du miroir → expression et graphique')
  egal(cp.blocActuel(apres, RE, 53), { section: 'trouver-reciproque', rang: 15 }, 'carte 6gen154 → expression et graphique')
  egal(cp.blocActuel(apres, RE, 38), { section: 'restreindre-domaine', rang: 1 }, 'retour sur y = x² → restreindre')
  egal(cp.blocActuel(apres, RE, 40), { section: 'restreindre-domaine', rang: 3 }, 'trinôme restreint → restreindre')
  egal(cp.blocActuel(apres, RE, 41), { section: 'deriver-reciproque', rang: 0 }, 'sous-titre « dérivée » → dériver')
  egal(cp.blocActuel(apres, RE, 48), { section: 'deriver-reciproque', rang: 7 }, 'vérification croisée → dériver')
  egal(cp.blocActuel(apres, RE, 51), { section: 'deriver-reciproque', rang: 10 }, 'bras robotisé → dériver')
  egal(cp.blocActuel(apres, RE, 54), { section: 'deriver-reciproque', rang: 11 }, 'carte 6gen155 → dériver')
  egal(cp.blocActuel(apres, RE, 55), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, CY, 0), { section: 'definir-arcfonctions', rang: 0 }, 'vidéo des arcfonctions → définir')
  egal(cp.blocActuel(apres, CY, 18), { section: 'definir-arcfonctions', rang: 18 }, 'caractérisation → définir')
  egal(cp.blocActuel(apres, CY, 24), { section: 'definir-arcfonctions', rang: 24 }, 'piège « l\'unique angle » → définir')
  egal(cp.blocActuel(apres, CY, 25), { section: 'proprietes-arcfonctions', rang: 0 }, 'sous-titre parité → propriétés')
  egal(cp.blocActuel(apres, CY, 36), { section: 'proprietes-arcfonctions', rang: 11 }, 'deux contrôles rapides → propriétés')
  egal(cp.blocActuel(apres, CY, 52), { section: 'proprietes-arcfonctions', rang: 13 }, 'carte 6gen2 → propriétés')
  egal(cp.blocActuel(apres, CY, 37), { section: 'composer-arcfonctions', rang: 0 }, 'sous-titre composer → composer')
  egal(cp.blocActuel(apres, CY, 46), { section: 'composer-arcfonctions', rang: 9 }, 'démonstration cos(arcsin x) → composer')
  egal(cp.blocActuel(apres, CY, 51), { section: 'composer-arcfonctions', rang: 14 }, 'atelier réfraction → composer')
  egal(cp.blocActuel(apres, CY, 54), { section: 'composer-arcfonctions', rang: 16 }, 'carte 6gen159 → composer')
  egal(cp.blocActuel(apres, DE, 10), { section: DE, rang: 10 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${RE}:titre`), 'definir-reciproque:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${CY}:essentiel`), 'definir-arcfonctions:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${RE}:48~2`), 'deriver-reciproque:7~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${CY}:carte1`), 'composer-arcfonctions:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${ET}:5`), `${ET}:5`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [RE, GR], derniere: CY }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[RE].heritiers, GR].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'definir-arcfonctions', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${RE}:0`]: 'su', [`${RE}:1`]: 'revoir', [`${RE}:2`]: 'su', [`${RE}:3`]: 'revoir', [`${CY}:0`]: 'su', [`${CY}:3`]: 'revoir', [`${EQ}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal(
    [cartes['trouver-reciproque:0'], cartes['restreindre-domaine:0'], cartes['deriver-reciproque:0'], cartes['trouver-reciproque:1'], cartes['proprietes-arcfonctions:0'], cartes['definir-arcfonctions:0'], cartes[`${EQ}:0`]],
    ['su', 'revoir', 'su', 'revoir', 'su', 'revoir', 'su'],
    'cartes « Teste-toi » à leur nouvelle place',
  )
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: RE, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'definir-reciproque', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(RE)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 22, k: kind(RE, 22) }, { i: 47, k: kind(RE, 47) }] } }, s: [cleDe(RE)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, RE, 22)
  const pB = cp.blocActuel(apres, RE, 47)
  egal([pA.section, pB.section], ['definir-reciproque', 'deriver-reciproque'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 22 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 47 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[RE].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[RE].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: CY, reponse: 'exemple', bloc: 46, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], ['composer-arcfonctions', 9], 'signalement (démonstration cos(arcsin x)) → composer, rang 9')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: CY, reponse: 'mot', bloc: null }).section, 'definir-arcfonctions', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${CY}`, `${SLUG}#${GR}`]), [...ANCIENS[CY].heritiers, GR].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${RE}`]), ANCIENS[RE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [RE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[RE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const pD = cp.blocActuel(apres, RE, 32)
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${RE}:32`, [{ t: 1 }]], [`d:${CY}:titre`, [{ t: 2 }]], [`d:${ET}:5`, [{ t: 3 }]]], blanches: { [`${RE}:32`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pD.section}:${pD.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pD.section}:${pD.rang}`, 'd:definir-arcfonctions:titre', `d:${ET}:5`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [CY, ET] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[CY].heritiers, ET], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [CY, ET]), [...ANCIENS[CY].heritiers, ET], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of Object.keys(ANCIENS)) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${a} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
    }
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  const r = op.reglageTraduit({ ordre: [CY, RE, EQ, DE, GR, ET], masques: [GR] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 3), ANCIENS[CY].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (arcfonctions en tête)')
  egal(r.ordre.slice(3, 7), ANCIENS[RE].heritiers, 'ordre des points : puis les héritiers des réciproques')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 11 points, chacun une fois')
  egal(r.masques, [GR], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [RE] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[RE].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: RE, type: 'exercice', cle: '6gen1', parVariante: { a: 1 } }),
      Lg({ sectionId: RE, type: 'exercice', cle: '6gen154' }),
      Lg({ sectionId: RE, type: 'exercice', cle: '6gen155' }),
      Lg({ sectionId: CY, type: 'exercice', cle: '6gen2' }),
      Lg({ sectionId: CY, type: 'exercice', cle: '6gen153' }),
      Lg({ sectionId: CY, type: 'exercice', cle: '6gen159' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'injectiviteSurjectiviteBijectivite' }),
      Lg({ sectionId: CY, type: 'vraiFaux', cle: 'fonctionsCyclometriques' }),
      Lg({ sectionId: CY, type: 'vraiFaux', cle: 'compositionsArcTrig' }),
      Lg({ sectionId: RE, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: CY, type: 'formule', nombre: 2 }),
      Lg({ sectionId: RE, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: EQ, type: 'exercice', cle: '6gen3' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen1'), ['definir-reciproque×1'], 'plan : 6gen1 → définir (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen1')?.parVariante, { a: 1 }, 'plan : 6gen1, variantes choisies gardées')
  egal(ou('exercice', '6gen154'), ['trouver-reciproque×1'], 'plan : 6gen154 → expression et graphique')
  egal(ou('exercice', '6gen155'), ['deriver-reciproque×1'], 'plan : 6gen155 → dériver')
  egal(ou('exercice', '6gen2'), ['proprietes-arcfonctions×1'], 'plan : 6gen2 → propriétés')
  egal(ou('exercice', '6gen153'), ['composer-arcfonctions×1'], 'plan : 6gen153 → composer')
  egal(ou('exercice', '6gen159'), ['composer-arcfonctions×1'], 'plan : 6gen159 → composer')
  egal(ou('exercice', '6gen3'), [`${EQ}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'injectiviteSurjectiviteBijectivite'), ['definir-reciproque×1'], 'plan : vrai/faux « injectivité » → définir')
  egal(ou('vraiFaux', 'fonctionsCyclometriques'), ['proprietes-arcfonctions×1'], 'plan : vrai/faux « arcsin, arccos, arctan » → point de la carte 6gen2')
  egal(ou('vraiFaux', 'compositionsArcTrig'), ['composer-arcfonctions×1'], 'plan : vrai/faux « composer » → composer')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  for (const a of [RE, CY]) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
  }

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/blocks/22/text`), `s:${pA.section}/blocks/${pA.rang}/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${CY}/blocks/apres/46/0`), 's:composer-arcfonctions/blocks/apres/9/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/cartes/3/question`), 's:trouver-reciproque/cartes/1/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${EQ}/blocks/3/text`), `s:${EQ}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein, ${retouchesVisuelles.length} figures complétées), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
