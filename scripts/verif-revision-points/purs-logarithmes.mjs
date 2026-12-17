// Vérification du redécoupage du 6e (6h) « Fonctions logarithmes » (16/12/2026, 10 → 16 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-lieux-geometriques.mjs`, pour TROIS anciens
// points éclatés : `proprietes` (→ 7 points, principal `calculer-logarithmes`), `derivee` (→ 2 points, principal
// `deriver-logarithmes`) et `limites` (→ 2 points, principal `croissances-comparees`) ; `equations`, `inequations`,
// `parametres`, `hyperboliques`, `graphique`, `etude` et `problemes` gardent leur id (renvois retouchés, blocs et cartes
// ajoutés à la FIN).
//
//   node scripts/verif-revision-points/purs-logarithmes.mjs [commit-de-reference]   (défaut : 4be0b236, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '4be0b236'
const SLUG = 'fonctions-logarithmes'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const PR = 'proprietes'
const DE = 'derivee'
const LI = 'limites'
const EQ = 'equations'
const IN = 'inequations'
const PA = 'parametres'
const HY = 'hyperboliques'
const GR = 'graphique'
const ET = 'etude'
const PB = 'problemes'
const ANCIENS = {
  [PR]: { principal: 'calculer-logarithmes', heritiers: ['definir-logarithme', 'caracteristiques-graphiques', 'echelle-logarithmique', 'calculer-logarithmes', 'changement-de-base', 'logarithme-neperien', 'exprimer-avec-exp'] },
  [DE]: { principal: 'deriver-logarithmes', heritiers: ['deriver-logarithmes', 'exprimer-avec-exp'] },
  [LI]: { principal: 'croissances-comparees', heritiers: ['croissances-comparees', 'exprimer-avec-exp'] },
}
const POINTS_APRES = ['definir-logarithme', 'caracteristiques-graphiques', 'echelle-logarithmique', 'calculer-logarithmes', 'changement-de-base', 'logarithme-neperien', EQ, IN, 'deriver-logarithmes', 'croissances-comparees', 'exprimer-avec-exp', PA, HY, GR, ET, PB]
// Points qui gardent leur id : nouvelle `partie`, blocs et cartes ajoutés à la FIN.
const PLUS_LOIN = 'Pour aller plus loin'
const RESOUDRE = 'Résoudre des équations et des inéquations'
const GARDES = {
  [EQ]: { partie: RESOUDRE, ajout: 3, cartes: 1 },
  [IN]: { partie: RESOUDRE, ajout: 2, cartes: 1 },
  [PA]: { partie: PLUS_LOIN, ajout: 0, cartes: 0 },
  [HY]: { partie: PLUS_LOIN, ajout: 0, cartes: 0 },
  [GR]: { partie: PLUS_LOIN, ajout: 0, cartes: 0 },
  [ET]: { partie: PLUS_LOIN, ajout: 0, cartes: 0 },
  [PB]: { partie: PLUS_LOIN, ajout: 1, cartes: 0 },
}
// Le point du logarithme népérien reçoit les exemples « développer », « réduire » et l'avertissement ln(x²) APRÈS la
// définition de ln et ses propriétés (ils s'en servent) : seul héritier dont l'ordre d'avant n'est pas gardé.
const ORDRE_CHANGE = new Set(['logarithme-neperien'])

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${PR}:9`, 'propriétés immédiates : « principe d\'équivalence fondamental (point [[#definir-logarithme]]) » (au lieu de « ci-dessus »)'],
  [`${PR}:20`, 'atelier du miroir : « démontré au point [[#deriver-logarithmes]] »'],
  [`${PR}:46`, 'ln = logₑ : « Le changement de base (point [[#changement-de-base]]) » (au lieu de « ci-dessus »)'],
  [`${PR}:48`, 'démonstration ln = logₑ : « Le théorème démontré au point [[#changement-de-base]] » (au lieu de « plus haut »)'],
  [`${DE}:2`, 'démonstration de ln′ : réciproque « (point [[#logarithme-neperien]]) »'],
  [`${DE}:5`, 'démonstration de logₐ′ : tableau des sens de variation « du point [[#caracteristiques-graphiques]] » (deux renvois)'],
  [`${DE}:13`, 'étudier un signe avec ln : étiquette « signe de ln (point [[#inequations]]) » (au lieu de « section 3 »)'],
  [`${DE}:16`, 'taux de croissance : repère semi-logarithmique « du point [[#echelle-logarithmique]] »'],
  [`${DE}:18`, 'exposant variable : « règle de la chaîne (point [[#deriver-logarithmes]]) » (au lieu de « vue plus haut »)'],
  [`${LI}:1`, 'limites fondamentales : sens de variation « vu au point [[#caracteristiques-graphiques]] »'],
  [`${LI}:15`, 'limite fondamentale en 1 : « (point [[#deriver-logarithmes]]) »'],
  [`${LI}:21`, 'formes puissances : « les outils de ce point et du point [[#croissances-comparees]] »'],
  [`${LI}:23`, 'x exposant x : « (forme 0 × (−∞), point [[#croissances-comparees]]) » (au lieu de « résolue plus haut »)'],
  [`${IN}:3`, 'cas 0 < a < 1 : décroissance de logₐ « (point [[#caracteristiques-graphiques]]) »'],
  [`${IN}:4`, 'cas a > 1 : croissance de logₐ « (point [[#caracteristiques-graphiques]]) »'],
  [`${IN}:11`, 'signe de ln : « (points [[#deriver-logarithmes,#graphique,#etude]]) »'],
  [`${ET}:6`, 'étude de ln|x² − 4| : « (dérivée calculée au point [[#deriver-logarithmes]]) »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'definir-logarithme:5', 'definir-logarithme:6',
  'caracteristiques-graphiques:6', 'caracteristiques-graphiques:11',
  'echelle-logarithmique:1', 'echelle-logarithmique:2', 'echelle-logarithmique:4', 'echelle-logarithmique:5', 'echelle-logarithmique:7', 'echelle-logarithmique:8', 'echelle-logarithmique:9', 'echelle-logarithmique:12',
  'calculer-logarithmes:11',
  'changement-de-base:2', 'changement-de-base:9',
  'logarithme-neperien:6', 'logarithme-neperien:7',
  `${EQ}:18`, `${EQ}:19`, `${EQ}:20`,
  `${IN}:18`, `${IN}:19`,
  'deriver-logarithmes:9',
  'croissances-comparees:9', 'croissances-comparees:10', 'croissances-comparees:15', 'croissances-comparees:18',
  'exprimer-avec-exp:0', 'exprimer-avec-exp:14', 'exprimer-avec-exp:15',
  `${PB}:25`,
]

// Redécoupage des « Fonctions exponentielles » (17/12/2026) : les liens nommés et `utilise` de CE chapitre vers elles suivent
// leurs nouveaux points (par sens) ; on les ramène à l'ancien id avant de comparer.
const versAvantExp = (t) =>
  t
    .replace(/fonctions-exponentielles#deriver-exponentielle(?![a-z0-9-])/g, 'fonctions-exponentielles#derivee')
    .replace(/fonctions-exponentielles#(puissances-reelles|calcul-limites)(?![a-z0-9-])/g, 'fonctions-exponentielles#limites')
    .replace(/fonctions-exponentielles#(modeles-exponentiels|courbe-exponentielle)(?![a-z0-9-])/g, 'fonctions-exponentielles#problemes')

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
  egal(idsAvant, [PR, EQ, IN, DE, LI, PA, HY, GR, ET, PB], 'points d\'avant (10)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (16)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 16')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  for (const s of avant.sections) {
    s.blocks.forEach((b, i) => {
      const place = cp.blocActuel(apres, s.id, i)
      verifier(place !== null, `bloc ${s.id}:${i} introuvable`)
      if (!place) return
      const nouveau = sectionBrute(place.section).blocks[place.rang]
      blocsCompares++
      const cle = `${s.id}:${i}`
      if (versAvantExp(JSON.stringify(nouveau)) === JSON.stringify(b)) {
        identiques++
        verifier(!RETOUCHES.has(cle), `${cle} : retouche annoncée mais bloc identique`)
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
      // Prérequis vers « Fonctions réciproques & cyclométriques », redécoupé depuis (17/12/2026) : cible suivie vers son héritier.
      const suiviRecip = (u) => u?.map((x) => ({ ...x, cible: x.cible.replace(/^6e-6h\/fonctions-reciproques-cyclometriques#reciproques$/, '6e-6h/fonctions-reciproques-cyclometriques#trouver-reciproque') }))
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(champ === 'utilise' && sectionBrute(s.id)[champ] ? JSON.parse(versAvantExp(JSON.stringify(sectionBrute(s.id)[champ]))) : sectionBrute(s.id)[champ], champ === 'utilise' ? suiviRecip(s[champ]) : s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length)) verifier(['historique', 'exemple', 'exempleLibre', 'illustration', 'definition', 'methode'].includes(b.kind), `${s.id} : ajout de fin = encart, exemple, figure, définition ou méthode (${b.kind})`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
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
  egal(cp.blocActuel(apres, PR, 0), { section: 'definir-logarithme', rang: 0 }, 'vidéo 1/4 → définir le logarithme')
  egal(cp.blocActuel(apres, PR, 7), { section: 'definir-logarithme', rang: 4 }, 'principe d\'équivalence → définir le logarithme')
  egal(cp.blocActuel(apres, PR, 8), { section: 'definir-logarithme', rang: 7 }, 'Napier → définir le logarithme')
  egal(cp.blocActuel(apres, PR, 16), { section: 'caracteristiques-graphiques', rang: 5 }, 'tableau des caractéristiques → le graphique')
  egal(cp.blocActuel(apres, PR, 20), { section: 'caracteristiques-graphiques', rang: 10 }, 'atelier du miroir → le graphique')
  egal(cp.blocActuel(apres, PR, 54), { section: 'echelle-logarithmique', rang: 6 }, 'atelier semi-log → échelle logarithmique')
  egal(cp.blocActuel(apres, PR, 56), { section: 'echelle-logarithmique', rang: 11 }, 'règle à calcul → échelle logarithmique')
  egal(cp.blocActuel(apres, PR, 9), { section: 'calculer-logarithmes', rang: 1 }, 'propriétés immédiates → calculer')
  egal(cp.blocActuel(apres, PR, 24), { section: 'calculer-logarithmes', rang: 6 }, 'démonstration du produit → calculer')
  egal(cp.blocActuel(apres, PR, 59), { section: 'calculer-logarithmes', rang: 14 }, 'nombre de chiffres de 2¹⁰⁰⁰ → calculer')
  egal(cp.blocActuel(apres, PR, 63), { section: 'calculer-logarithmes', rang: 17 }, 'carte 6gen92 → calculer')
  egal(cp.blocActuel(apres, PR, 37), { section: 'changement-de-base', rang: 7 }, 'démonstration du changement de base → changer de base')
  egal(cp.blocActuel(apres, PR, 62), { section: 'changement-de-base', rang: 16 }, 'carte 6gen86 → changer de base')
  egal(cp.blocActuel(apres, PR, 48), { section: 'logarithme-neperien', rang: 4 }, 'ln = logₑ → logarithme népérien')
  egal(cp.blocActuel(apres, PR, 30), { section: 'logarithme-neperien', rang: 9 }, 'réduire en un seul logarithme → logarithme népérien')
  egal(cp.blocActuel(apres, PR, 50), { section: 'exprimer-avec-exp', rang: 1 }, 'r·a^(sx+t) = C·b^(kx) → passer par la base e')
  egal(cp.blocActuel(apres, DE, 12), { section: 'deriver-logarithmes', rang: 13 }, 'dérivation logarithmique → dériver')
  egal(cp.blocActuel(apres, DE, 22), { section: 'deriver-logarithmes', rang: 20 }, 'Saint-Vincent → dériver')
  egal(cp.blocActuel(apres, DE, 18), { section: 'exprimer-avec-exp', rang: 3 }, 'exposant variable → passer par la base e')
  egal(cp.blocActuel(apres, LI, 13), { section: 'croissances-comparees', rang: 16 }, 'piège x ln x → croissances comparées')
  egal(cp.blocActuel(apres, LI, 17), { section: 'croissances-comparees', rang: 17 }, '« un domaine, pas une frontière » → croissances comparées')
  egal(cp.blocActuel(apres, LI, 22), { section: 'exprimer-avec-exp', rang: 12 }, 'la limite qui définit e → passer par la base e')
  egal(cp.blocActuel(apres, LI, 25), { section: 'exprimer-avec-exp', rang: 17 }, 'carte 6gen17 → passer par la base e')
  egal(cp.blocActuel(apres, LI, 26), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, IN, 9), { section: IN, rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${PR}:titre`), 'calculer-logarithmes:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${LI}:essentiel`), 'croissances-comparees:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${DE}:19~2`), 'exprimer-avec-exp:4~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${PR}:carte1`), 'logarithme-neperien:carte1', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${ET}:5`), `${ET}:5`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [PR, HY], derniere: DE }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[PR].heritiers, HY].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'deriver-logarithmes', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${PR}:1`]: 'su', [`${PR}:3`]: 'revoir', [`${LI}:0`]: 'su', [`${EQ}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['logarithme-neperien:1'], cartes['calculer-logarithmes:3'], cartes['exprimer-avec-exp:2'], cartes[`${EQ}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: PR, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'calculer-logarithmes', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(PR)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 22, k: kind(PR, 22) }, { i: 43, k: kind(PR, 43) }] } }, s: [cleDe(PR)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, PR, 22)
  const pB = cp.blocActuel(apres, PR, 43)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 22 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 43 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[PR].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[PR].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: DE, reponse: 'exemple', bloc: 18, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], ['exprimer-avec-exp', 3], 'signalement (exposant variable) → passer par la base e, rang 3')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: LI, reponse: 'mot', bloc: null }).section, 'croissances-comparees', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${LI}`, `${SLUG}#${PA}`]), [...ANCIENS[LI].heritiers, PA].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${DE}`]), ANCIENS[DE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [DE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[DE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${PR}:22`, [{ t: 1 }]], [`d:${LI}:titre`, [{ t: 2 }]], [`d:${ET}:5`, [{ t: 3 }]]], blanches: { [`${PR}:22`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pA.section}:${pA.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pA.section}:${pA.rang}`, 'd:croissances-comparees:titre', `d:${ET}:5`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [DE, ET] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[DE].heritiers, ET], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [LI, ET]), [...ANCIENS[LI].heritiers, ET], 'carnet : point entier → héritiers')
  egal(carnet.traduireParties(NIVEAU, SLUG, ['proprietes/definition-l-exposant-qu-il-faut-donner-a-a']), ['definir-logarithme/definition-l-exposant-qu-il-faut-donner-a-a'], 'carnet : sous-partie de la séance de démonstration (verif-espace)')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of Object.keys(ANCIENS)) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    if (a === DE) {
      verifier((st?.sousParties.length ?? 0) === 0, `carnet : « ${a} » n'a pas de sous-partie`)
      continue
    }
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
  const r = op.reglageTraduit({ ordre: [LI, PR, EQ, IN, DE, PA, HY, GR, ET, PB], masques: [HY] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[LI].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (limites en tête)')
  egal(r.ordre.slice(2, 8), ANCIENS[PR].heritiers.filter((h) => h !== 'exprimer-avec-exp'), 'ordre des points : puis les héritiers des propriétés, sans doublon')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 16 points, chacun une fois')
  egal(r.masques, [HY], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [DE] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[DE].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: PR, type: 'exercice', cle: '6gen13', parVariante: { A: 1 } }),
      Lg({ sectionId: PR, type: 'exercice', cle: '6gen86' }),
      Lg({ sectionId: PR, type: 'exercice', cle: '6gen92' }),
      Lg({ sectionId: DE, type: 'exercice', cle: '6gen16' }),
      Lg({ sectionId: DE, type: 'exercice', cle: '6gen87' }),
      Lg({ sectionId: LI, type: 'exercice', cle: '6gen17' }),
      Lg({ sectionId: PR, type: 'vraiFaux', cle: 'proprietesLogarithme' }),
      Lg({ sectionId: DE, type: 'vraiFaux', cle: 'domaineDeriveeLogarithme' }),
      Lg({ sectionId: LI, type: 'vraiFaux', cle: 'limitesLogarithme' }),
      Lg({ sectionId: PR, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: DE, type: 'formule', nombre: 2 }),
      Lg({ sectionId: LI, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: EQ, type: 'exercice', cle: '6gen14' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen13'), ['calculer-logarithmes×1'], 'plan : 6gen13 → calculer (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen13')?.parVariante, { A: 1 }, 'plan : 6gen13, variantes choisies gardées')
  egal(ou('exercice', '6gen86'), ['changement-de-base×1'], 'plan : 6gen86 → changer de base')
  egal(ou('exercice', '6gen92'), ['calculer-logarithmes×1'], 'plan : 6gen92 → calculer')
  egal(ou('exercice', '6gen16'), ['deriver-logarithmes×1'], 'plan : 6gen16 → dériver')
  egal(ou('exercice', '6gen87'), ['deriver-logarithmes×1'], 'plan : 6gen87 → dériver')
  egal(ou('exercice', '6gen17'), ['exprimer-avec-exp×1'], 'plan : 6gen17 → passer par la base e')
  egal(ou('exercice', '6gen14'), [`${EQ}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'proprietesLogarithme'), ['calculer-logarithmes×1'], 'plan : vrai/faux « propriétés » → calculer')
  egal(ou('vraiFaux', 'domaineDeriveeLogarithme'), ['deriver-logarithmes×1'], 'plan : vrai/faux « dérivée » → dériver')
  egal(ou('vraiFaux', 'limitesLogarithme'), ['exprimer-avec-exp×1'], 'plan : vrai/faux « limites » → point de la carte 6gen17')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[PR] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[PR].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » des propriétés retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: PR, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${PR}/blocks/22/text`), `s:${pA.section}/blocks/${pA.rang}/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${DE}/blocks/apres/18/0`), 's:exprimer-avec-exp/blocks/apres/3/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${PR}/cartes/3/question`), 's:calculer-logarithmes/cartes/3/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${IN}/blocks/3/text`), `s:${IN}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
