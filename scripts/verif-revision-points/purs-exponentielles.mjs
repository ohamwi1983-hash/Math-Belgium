// Vérification du redécoupage du 6e (6h) « Fonctions exponentielles » (17/12/2026, 7 → 12 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-logarithmes.mjs`, pour TROIS anciens points
// éclatés : `limites` (→ 5 points, principal `calcul-limites`), `derivee` (→ 2 points, principal `deriver-exponentielle`) et
// `problemes` (→ 2 points, principal `modeles-exponentiels`) ; `graphique`, `equations`, `inequations` et `etude` gardent leur
// id (renvois retouchés, blocs ajoutés à la FIN).
//
//   node scripts/verif-revision-points/purs-exponentielles.mjs [commit-de-reference]   (défaut : 0924571e, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '0924571e'
const SLUG = 'fonctions-exponentielles'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const LI = 'limites'
const DE = 'derivee'
const GR = 'graphique'
const EQ = 'equations'
const IN = 'inequations'
const ET = 'etude'
const PB = 'problemes'
const P1 = 'lineaire-ou-exponentielle'
const P2 = 'definir-exponentielle'
const P3 = 'courbe-exponentielle'
const P4 = 'puissances-reelles'
const P5 = 'reconnaitre-exponentielle'
const P6 = 'deriver-exponentielle'
const P8 = 'calcul-limites'
const P12 = 'modeles-exponentiels'
const ANCIENS = {
  [LI]: { principal: P8, heritiers: [P1, P2, P3, P4, P8] },
  [DE]: { principal: P6, heritiers: [P6, P8] },
  [PB]: { principal: P12, heritiers: [P5, P12] },
}
const POINTS_APRES = [P1, P2, P3, P4, P5, P6, GR, P8, EQ, IN, ET, P12]
// Points qui gardent leur id : nouvelle `partie`, blocs ajoutés à la FIN.
const GARDES = {
  [GR]: { partie: 'Dériver et calculer des limites', ajout: 0, cartes: 0 },
  [EQ]: { partie: 'Résoudre des équations et des inéquations', ajout: 2, cartes: 0 },
  [IN]: { partie: 'Résoudre des équations et des inéquations', ajout: 1, cartes: 0 },
  [ET]: { partie: 'Étudier et modéliser', ajout: 1, cartes: 0 },
}
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${LI}:19`, 'le cas de e : « (ce nombre est défini au point [[#deriver-exponentielle]]) »'],
  [`${LI}:23`, 'dominance : « démontrée plus bas dans ce point (« Retour aux limites ») … (point [[#deriver-exponentielle]]) »'],
  [`${LI}:29`, 'limite fondamentale : « démontrée plus bas dans ce point » (au lieu de « au point [[#derivee]] »)'],
  [`${LI}:30`, 'formes indéterminées : « La fin de ce point donne » (au lieu de « Le point [[#derivee]] donne »)'],
  [`${LI}:31`, 'carte 6gen6 : L\'Hôpital « vue à la fin de ce point »'],
  [`${DE}:11`, 'démonstration de (aˣ)′ : « (voir le point [[#puissances-reelles]]) » (au lieu de « l\'encadré plus haut »)'],
  [`${DE}:19`, 'Bernoulli : Euler note e « vers 1728 » (manuscrit de 1727-1728 ; « 1731 » était la lettre à Goldbach)'],
  [`${DE}:23`, 'signe de ln(a) : positivité « point [[#puissances-reelles]] », observation « point [[#courbe-exponentielle]] »'],
  [`${DE}:25`, 'monotonie : « observé au point [[#courbe-exponentielle]] »'],
  [`${DE}:29`, 'limite fondamentale : « théorème admis au point [[#deriver-exponentielle]] » (au lieu de « plus haut »)'],
  [`${DE}:30`, 'dominance : « au début de ce point » ; signe de ln(a) « (point [[#deriver-exponentielle]]) »'],
  [`${DE}:38`, 'quelle méthode : croissances comparées « du début de ce point »'],
  [`${PB}:5`, 'rapport : règle (2) « vue au point [[#puissances-reelles]] »'],
  [`${PB}:13`, 'rumeur : radioactivité « (point [[#courbe-exponentielle]]) » (au lieu de « vu plus haut »)'],
  [`${PB}:16`, 'atelier croissance ⁄ saturation : « l\'exemple 100·1,5ᵗ du point [[#reconnaitre-exponentielle]] »'],
  [`${EQ}:3`, 'principe d\'équivalence : « Le point [[#deriver-exponentielle]] a démontré »'],
  [`${IN}:7`, 'cas 0 < a < 1 : décroissance « (point [[#deriver-exponentielle]]) »'],
  [`${IN}:8`, 'cas a > 1 : croissance « (point [[#deriver-exponentielle]]) »'],
  [`${ET}:4`, 'x·eˣ : dominance en −∞ « (point [[#calcul-limites]] » '],
  [`${ET}:8`, 'e^(−x²) : positivité « (point [[#puissances-reelles]]) »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  `${P1}:5`, `${P1}:6`, `${P1}:7`,
  `${P2}:1`, `${P2}:2`, `${P2}:3`,
  `${P3}:0`, `${P3}:6`, `${P3}:7`, `${P3}:8`, `${P3}:10`, `${P3}:11`,
  `${P4}:3`,
  `${P5}:8`,
  `${P6}:25`, `${P6}:29`, `${P6}:30`, `${P6}:33`,
  `${P8}:1`,
  `${EQ}:12`, `${EQ}:13`,
  `${IN}:15`,
  `${ET}:16`,
  `${P12}:1`, `${P12}:8`,
]
// Questions de compréhension nouvelles (points nés du redécoupage sans question d'avant).
const COMPREHENSION_NOUVELLES = [/base négative/, /passent-elles par le même point/]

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
  egal(idsAvant, [LI, DE, GR, EQ, IN, ET, PB], 'points d\'avant (7)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (12)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 12')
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
      if (JSON.stringify(nouveau) === JSON.stringify(b)) {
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
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length)) verifier(['historique', 'application', 'exemple', 'exempleLibre', 'illustration', 'definition', 'methode'].includes(b.kind), `${s.id} : ajout de fin = encart, exemple, figure, définition ou méthode (${b.kind})`)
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
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      if (!ORDRE_CHANGE.has(h)) egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
    }
  }
  // Chaque point né du redécoupage reprend au moins un ancien bloc (sinon un ancien « Mon ordre des points » le range à la fin).
  for (const s of apres.sections) if (s.origineBlocs) verifier(s.origineBlocs.some((o) => o !== null), `${s.id} : au moins un ancien bloc`)
  // Ids distincts de ceux de la copie 6e (4h) (`fonctions-exponentielles-logarithmes`) et des « Fonctions logarithmes ».
  const autres = LEVELS_BRUTS.flatMap((l) => l.chapters).filter((c) => c.slug === 'fonctions-exponentielles-logarithmes' || (c.levelSlug === NIVEAU && c.slug === 'fonctions-logarithmes')).flatMap((c) => c.sections.map((s) => s.id))
  for (const id of [P1, P2, P3, P4, P5, P6, P8, P12]) verifier(!autres.includes(id), `id ${id} distinct des chapitres voisins`)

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
  const compApresTout = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
  const compApres = compApresTout.filter((q) => !COMPREHENSION_NOUVELLES.some((re) => re.test(q)))
  egal(compApresTout.length - compApres.length, COMPREHENSION_NOUVELLES.length, 'questions de compréhension nouvelles : exactement celles annoncées')
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des trois anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, EQ), EQ, 'point gardé')
  egal(cp.blocActuel(apres, LI, 0), { section: P8, rang: 0 }, 'vidéo « Calcul de limites » → calcul de limites')
  egal(cp.blocActuel(apres, LI, 3), { section: P1, rang: 2 }, 'algues → linéaire ou exponentielle')
  egal(cp.blocActuel(apres, LI, 6), { section: P2, rang: 0 }, 'définition de expₐ → définir')
  egal(cp.blocActuel(apres, LI, 7), { section: P2, rang: 4 }, 'piano → définir')
  egal(cp.blocActuel(apres, LI, 8), { section: P4, rang: 0 }, 'propriétés des puissances → puissances réelles')
  egal(cp.blocActuel(apres, LI, 10), { section: P4, rang: 2 }, 'positivité → puissances réelles')
  egal(cp.blocActuel(apres, LI, 11), { section: P4, rang: 4 }, 'carte 6gen146 → puissances réelles')
  egal(cp.blocActuel(apres, LI, 14), { section: P3, rang: 3 }, 'tableau des limites → graphique')
  egal(cp.blocActuel(apres, LI, 17), { section: P3, rang: 9 }, 'atelier de la base → graphique')
  egal(cp.blocActuel(apres, LI, 18), { section: P3, rang: 12 }, 'carte 6gen148 → graphique')
  egal(cp.blocActuel(apres, LI, 22), { section: P8, rang: 4 }, 'légende de l\'échiquier → limites')
  egal(cp.blocActuel(apres, LI, 31), { section: P8, rang: 24 }, 'carte 6gen6 → limites')
  egal(cp.blocActuel(apres, DE, 24), { section: P6, rang: 24 }, 'démonstration du signe de ln → dériver')
  egal(cp.blocActuel(apres, DE, 26), { section: P6, rang: 27 }, 'figure 2ˣ et sa dérivée → dériver')
  egal(cp.blocActuel(apres, DE, 39), { section: P6, rang: 31 }, 'carte 6gen7 → dériver')
  egal(cp.blocActuel(apres, DE, 28), { section: P8, rang: 13 }, '« Retour aux limites » → limites')
  egal(cp.blocActuel(apres, DE, 34), { section: P8, rang: 19 }, 'exemple de L\'Hôpital → limites')
  egal(cp.blocActuel(apres, PB, 5), { section: P5, rang: 4 }, 'démonstration du rapport → reconnaître')
  egal(cp.blocActuel(apres, PB, 9), { section: P5, rang: 9 }, 'carte 6gen147 → reconnaître')
  egal(cp.blocActuel(apres, PB, 12), { section: P12, rang: 2 }, 'saturation → problèmes')
  egal(cp.blocActuel(apres, PB, 25), { section: P12, rang: 16 }, 'carte 6gen12 → problèmes')
  egal(cp.blocActuel(apres, LI, 33), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, IN, 9), { section: IN, rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${LI}:titre`), `${P8}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${PB}:essentiel`), `${P12}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${DE}:34~2`), `${P8}:19~2`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${LI}:carte2`), `${P3}:carte0`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${ET}:5`), `${ET}:5`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [LI, GR], derniere: DE }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[LI].heritiers, GR].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, P6, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${LI}:2`]: 'su', [`${LI}:3`]: 'revoir', [`${DE}:2`]: 'su', [`${PB}:1`]: 'revoir', [`${EQ}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${P3}:0`], cartes[`${P4}:0`], cartes[`${P8}:2`], cartes[`${P5}:1`], cartes[`${EQ}:0`]], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: LI, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, P8, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(LI)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 10, k: kind(LI, 10) }, { i: 26, k: kind(LI, 26) }] } }, s: [cleDe(LI)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, LI, 10)
  const pB = cp.blocActuel(apres, LI, 26)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 10 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 26 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[LI].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[LI].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: DE, reponse: 'exemple', bloc: 34, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], [P8, 19], 'signalement (exemple de L\'Hôpital) → calcul de limites, rang 19')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: PB, reponse: 'mot', bloc: null }).section, P12, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${LI}`, `${SLUG}#${ET}`]), [...ANCIENS[LI].heritiers, ET].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${DE}`]), ANCIENS[DE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [DE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[DE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const pC = cp.blocActuel(apres, LI, 27)
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${LI}:27`, [{ t: 1 }]], [`d:${PB}:titre`, [{ t: 2 }]], [`d:${ET}:5`, [{ t: 3 }]]], blanches: { [`${LI}:27`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pC.section}:${pC.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pC.section}:${pC.rang}`, `d:${P12}:titre`, `d:${ET}:5`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [DE, ET] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[DE].heritiers, ET], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PB, ET]), [...ANCIENS[PB].heritiers, ET], 'carnet : point entier → héritiers')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${LI}/la-regle-de-dominance`]), [`${P8}/la-regle-de-dominance`], 'carnet : sous-partie « La règle de dominance »')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${PB}/reconnaitre-un-accroissement-de-type-exponentiel`]), [`${P5}/reconnaitre-un-accroissement-de-type-exponentiel`], 'carnet : sous-partie « Reconnaître… » → point 5')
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
  const r = op.reglageTraduit({ ordre: [PB, LI, DE, GR, EQ, IN, ET], masques: [GR] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[PB].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (problèmes en tête)')
  egal(r.ordre.slice(2, 7), ANCIENS[LI].heritiers, 'ordre des points : puis les héritiers des limites')
  egal(r.ordre.slice(7, 8), [P6], 'ordre des points : puis la dérivée, sans doublon')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 12 points, chacun une fois')
  egal(r.masques, [GR], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [PB] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[PB].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: LI, type: 'exercice', cle: '6gen6', parVariante: { A: 1 } }),
      Lg({ sectionId: LI, type: 'exercice', cle: '6gen145' }),
      Lg({ sectionId: LI, type: 'exercice', cle: '6gen146' }),
      Lg({ sectionId: LI, type: 'exercice', cle: '6gen148' }),
      Lg({ sectionId: DE, type: 'exercice', cle: '6gen7' }),
      Lg({ sectionId: DE, type: 'exercice', cle: '6gen149' }),
      Lg({ sectionId: DE, type: 'exercice', cle: '6gen151' }),
      Lg({ sectionId: PB, type: 'exercice', cle: '6gen12' }),
      Lg({ sectionId: PB, type: 'exercice', cle: '6gen147' }),
      Lg({ sectionId: PB, type: 'exercice', cle: '6gen150' }),
      Lg({ sectionId: PB, type: 'exercice', cle: '6gen144' }),
      Lg({ sectionId: LI, type: 'vraiFaux', cle: 'puissancesNombreE' }),
      Lg({ sectionId: LI, type: 'vraiFaux', cle: 'limitesExponentielles' }),
      Lg({ sectionId: DE, type: 'vraiFaux', cle: 'domaineDeriveeExponentielles' }),
      Lg({ sectionId: PB, type: 'vraiFaux', cle: 'exponentiellesProblemes' }),
      Lg({ sectionId: PB, type: 'vraiFaux', cle: 'modeleExponentiel' }),
      Lg({ sectionId: LI, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: DE, type: 'formule', nombre: 2 }),
      Lg({ sectionId: PB, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: EQ, type: 'exercice', cle: '6gen9' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen6'), [`${P8}×1`], 'plan : 6gen6 → calcul de limites')
  egal(lignes.find((l) => l.cle === '6gen6')?.parVariante, { A: 1 }, 'plan : 6gen6, variantes choisies gardées')
  egal(ou('exercice', '6gen145'), [`${P8}×1`], 'plan : 6gen145 → calcul de limites')
  egal(ou('exercice', '6gen146'), [`${P4}×1`], 'plan : 6gen146 → puissances réelles')
  egal(ou('exercice', '6gen148'), [`${P3}×1`], 'plan : 6gen148 → graphique de aˣ')
  egal(ou('exercice', '6gen7'), [`${P6}×1`], 'plan : 6gen7 → dériver')
  egal(ou('exercice', '6gen149'), [`${P6}×1`], 'plan : 6gen149 → dériver')
  egal(ou('exercice', '6gen151'), [`${P6}×1`], 'plan : 6gen151 → dériver')
  egal(ou('exercice', '6gen12'), [`${P12}×1`], 'plan : 6gen12 → problèmes')
  egal(ou('exercice', '6gen147'), [`${P5}×1`], 'plan : 6gen147 → reconnaître')
  egal(ou('exercice', '6gen150'), [`${P12}×1`], 'plan : 6gen150 → problèmes')
  egal(ou('exercice', '6gen144'), [`${P12}×1`], 'plan : 6gen144 → problèmes')
  egal(ou('exercice', '6gen9'), [`${EQ}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'puissancesNombreE'), [`${P4}×1`], 'plan : vrai/faux « puissances » → puissances réelles')
  egal(ou('vraiFaux', 'limitesExponentielles'), [`${P8}×1`], 'plan : vrai/faux « limites » → calcul de limites')
  egal(ou('vraiFaux', 'domaineDeriveeExponentielles'), [`${P6}×1`], 'plan : vrai/faux « dérivée » → dériver')
  egal(ou('vraiFaux', 'exponentiellesProblemes'), [`${P12}×1`], 'plan : vrai/faux « problèmes » → problèmes')
  egal(ou('vraiFaux', 'modeleExponentiel'), [`${P5}×1`], 'plan : vrai/faux « modèle » → reconnaître')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[LI] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[LI].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » des limites retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: LI, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${LI}/blocks/10/text`), `s:${pA.section}/blocks/${pA.rang}/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${DE}/blocks/apres/34/0`), `s:${P8}/blocks/apres/19/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${LI}/cartes/2/question`), `s:${P3}/cartes/0/question`, 'correction : carte')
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
