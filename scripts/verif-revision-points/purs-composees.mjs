// Vérification du redécoupage du 5e (4h) « Fonctions : rappels et compléments » (19/12/2026 : introduction + 5 points → 10
// points), sur le mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`,
// `.claude/rules/content-authoring.md`, « Redécouper un chapitre : correspondance des anciens points »). Troisième redécoupage
// d'un chapitre de 5e (4h), et le deuxième (après la 4e « Caractéristiques ») dont l'INTRODUCTION devient un point : ses
// blocs portent l'origine « intro:n » (principal `vocabulaire-fonction`) et le chapitre n'a plus d'introduction. Trois
// anciens points éclatés : `decomposer` (→ composer-deux-fonctions (principal), ordre-composition, decomposer-fonction),
// `composer` (→ ordre-composition, domaine-composee (principal)) et `contexte` (→ isoler-reinjecter (principal),
// operations-fonctions, cout-recette-profit). `domaine` et `graphique` gardent leur id et leurs blocs aux mêmes rangs.
//
//   node scripts/verif-revision-points/purs-composees.mjs [commit-de-reference]   (défaut : df03ab4d, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant (introduction comprise) est retrouvé à sa place, IDENTIQUE (JSON) ;
//     « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet (points et sous-parties), ordre des points (introduction comprise), plans
//     d'évaluation, corrections du cours (introduction comprise), signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'df03ab4d'
const SLUG = 'fonctions-composees'
const NIVEAU = '5e-4h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const IN = 'intro'
const DE = 'decomposer'
const CO = 'composer'
const CX = 'contexte'
const ANCIENS = {
  [IN]: { principal: 'vocabulaire-fonction', heritiers: ['vocabulaire-fonction'] },
  [DE]: { principal: 'composer-deux-fonctions', heritiers: ['composer-deux-fonctions', 'ordre-composition', 'decomposer-fonction'] },
  [CO]: { principal: 'domaine-composee', heritiers: ['ordre-composition', 'domaine-composee'] },
  [CX]: { principal: 'isoler-reinjecter', heritiers: ['isoler-reinjecter', 'operations-fonctions', 'cout-recette-profit'] },
}
const P1 = 'Décrire une fonction et son domaine'
const P2 = 'Composer et décomposer'
const P3 = 'Sur un graphique, en contexte'
const GARDES = {
  domaine: { partie: P1, ajout: 1, cartes: 0 },
  graphique: { partie: P3, ajout: 1, cartes: 0 },
}
const POINTS_APRES = ['vocabulaire-fonction', 'domaine', 'composer-deux-fonctions', 'ordre-composition', 'decomposer-fonction', 'domaine-composee', 'graphique', 'isoler-reinjecter', 'operations-fonctions', 'cout-recette-profit']
const PARTIES = [P1, P2, P3]
// Aucun texte d'avant n'est retouché : les renvois « ci-dessus » restent vrais dans leur nouveau point.
const RETOUCHES = new Map()
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'vocabulaire-fonction:10', 'vocabulaire-fonction:11', 'vocabulaire-fonction:12',
  'domaine:23',
  'composer-deux-fonctions:7', 'composer-deux-fonctions:8',
  'ordre-composition:0',
  'decomposer-fonction:2', 'decomposer-fonction:10',
  'domaine-composee:8', 'domaine-composee:9',
  'graphique:13',
  'isoler-reinjecter:7',
  'operations-fonctions:0', 'operations-fonctions:1', 'operations-fonctions:2', 'operations-fonctions:3', 'operations-fonctions:4',
  'operations-fonctions:5', 'operations-fonctions:6', 'operations-fonctions:7', 'operations-fonctions:8',
  // Ajoutés le 19/12/2026 À LA FIN du point (après le bloc d'origine 'contexte:7') : atelier « Additionner les ordonnées »
  // et carte du générateur 5gen83 (copie de 56gen66).
  'operations-fonctions:10', 'operations-fonctions:11',
  'cout-recette-profit:0', 'cout-recette-profit:5', 'cout-recette-profit:6',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 8
// Questions « Formule » nouvelles (points nés de l'introduction et du découpage).
const FORMULES_NOUVELLES = ['vocabulaire-fonction', 'operations-fonctions']
// Questions de compréhension nouvelles (points nés du découpage).
const COMPREHENSION_NOUVELLES = { 'operations-fonctions': 2, 'cout-recette-profit': 1 }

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

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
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
  // L'ancienne introduction, lue comme un ancien point « intro » (sans carte).
  const introAvant = { id: IN, blocks: avant.intro.blocks, cartes: [] }
  const anciensPoints = [introAvant, ...avant.sections]
  const sectionAvant = (id) => anciensPoints.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, ['domaine', DE, CO, 'graphique', CX], 'points d\'avant (5) + introduction')
  egal(avant.intro.blocks.length, 10, 'introduction d\'avant : 10 blocs')
  egal(apres.intro, undefined, 'le chapitre n\'a plus d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (10)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 10')
  egal([...new Set(apres.sections.map((s) => s.partie))], PARTIES, 'trois parties, dans l\'ordre')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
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
      } else {
        verifier(RETOUCHES.has(cle), `${cle} → ${place.section}:${place.rang} : bloc changé sans raison annoncée\n    avant ${JSON.stringify(b).slice(0, 400)}\n    après ${JSON.stringify(nouveau).slice(0, 400)}`)
        retouches.push(`${cle} → ${place.section}:${place.rang}`)
      }
    })
    ;(s.cartes ?? []).forEach((c, i) => {
      const cle = cp.carteActuelle(apres, `${s.id}:${i}`)
      verifier(cle !== null, `carte ${s.id}:${i} introuvable`)
      if (!cle) return
      const [sec, n] = [cle.slice(0, cle.lastIndexOf(':')), Number(cle.slice(cle.lastIndexOf(':') + 1))]
      egal(sectionBrute(sec).cartes[n], c, `carte ${s.id}:${i} → ${cle}`)
    })
    if (GARDES[s.id]) {
      const { ajout, partie, cartes: nCartes } = GARDES[s.id]
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) {
        egal(sectionBrute(s.id)[champ] ?? null, s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      }
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      egal(sectionBrute(s.id).origineBlocs ?? null, null, `${s.id} : point gardé, sans origineBlocs`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'aucune retouche (aucune annoncée)')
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
  // Les principaux reprennent les phrases de « L'essentiel » d'avant mot pour mot, à leur rang ; les autres héritiers aussi.
  egal(sectionBrute('composer-deux-fonctions').essentiel[0], sectionAvant(DE).essentiel[0], 'composer : phrase 1 de « L\'essentiel » de « decomposer », à son rang')
  egal(sectionBrute('decomposer-fonction').essentiel[0], sectionAvant(DE).essentiel[1], 'décomposer : phrase 2 de « L\'essentiel » de « decomposer » reprise')
  egal(sectionBrute('ordre-composition').essentiel[1], sectionAvant(DE).essentiel[2], 'ordre : phrase 3 de « L\'essentiel » de « decomposer » reprise')
  egal(sectionBrute('domaine-composee').essentiel, sectionAvant(CO).essentiel, 'domaine d\'une composée : « L\'essentiel » d\'avant gardé en entier')
  egal(sectionBrute('domaine-composee').enTroisPhrases, sectionAvant(CO).enTroisPhrases, 'domaine d\'une composée : « En trois phrases » d\'avant')
  egal([sectionBrute('domaine-composee').kicker, sectionBrute('domaine-composee').titreCourt], [sectionAvant(CO).kicker, sectionAvant(CO).titreCourt], 'domaine d\'une composée : sous-titre et titre court d\'avant')
  egal(sectionBrute('isoler-reinjecter').essentiel, sectionAvant(CX).essentiel.slice(0, 2), 'en contexte : phrases 1 et 2 de « L\'essentiel », à leur rang')
  egal(sectionBrute('cout-recette-profit').essentiel[0], sectionAvant(CX).essentiel[2], 'entreprise : phrase 3 de « L\'essentiel » de « contexte » reprise')

  // Questions « Formule », démonstrations, compréhension : toutes retrouvées dans un héritier.
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    if (a === IN) continue // l'introduction n'avait ni question « Formule » ni exemple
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
  egal(avant.intro.blocks.filter((b) => b.kind === 'exemple' || b.kind === 'exempleLibre').length, 0, 'l\'introduction n\'avait aucun exemple')
  {
    const tousHeritiers = [...new Set(Object.values(ANCIENS).flatMap((x) => x.heritiers))]
    const formulesEnPlus = tousHeritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => !Object.keys(ANCIENS).some((a) => (formulesAvant[SLUG]?.[a] ?? []).some((x) => x.id === q.id))))
    egal(formulesEnPlus, FORMULES_NOUVELLES, 'questions « Formule » nouvelles : vocabulaire et opérations seulement')
    const comp = (pl, sec) => pl.deriveQuestionsComprehension(SLUG, sec).map((q) => JSON.stringify(q))
    const compAvant = [DE, CO, CX].flatMap((a) => comp(payloadAvant, a))
    const compApres = tousHeritiers.flatMap((h) => comp(payload, h).slice(0, comp(payload, h).length - (COMPREHENSION_NOUVELLES[h] ?? 0)))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const [h, n] of Object.entries(COMPREHENSION_NOUVELLES)) egal(comp(payload, h).length, n, `compréhension nouvelle de « ${h} » : ${n} (aucune reprise d'avant)`)
    egal(Object.entries(COMPREHENSION_NOUVELLES).map(([h]) => comp(payloadAvant, h).length), [0, 0], 'les points nouveaux n\'avaient aucune compréhension avant')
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
  {
    const texte = JSON.stringify(apresBrut.sections)
    verifier(!/section [0-9]/.test(texte), 'aucun « section n » écrit en clair dans les points')
    verifier(!/Avant de commencer/.test(texte), 'plus aucun « Avant de commencer » dans les points')
    verifier(!/0,0269|0\{,\}0269/.test(texte), 'l\'erreur du manuel (1⁄17,576 ≈ 0,0269) n\'est pas reprise')
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  for (const g of Object.keys(GARDES)) egal(cp.pointActuel(apres, g), g, `point gardé « ${g} »`)
  egal(cp.blocActuel(apres, IN, 0), { section: 'vocabulaire-fonction', rang: 0 }, 'intuition « distributeur » → vocabulaire, même rang')
  egal(cp.blocActuel(apres, IN, 7), { section: 'vocabulaire-fonction', rang: 7 }, 'atelier « projections » → vocabulaire, même rang')
  egal(cp.blocActuel(apres, IN, 10), null, 'rang au-delà de l\'ancienne introduction')
  egal(cp.blocActuel(apres, DE, 4), { section: 'composer-deux-fonctions', rang: 4 }, 'piège f∘g ≠ g∘f (5 et 9) → composer, même rang')
  egal(cp.blocActuel(apres, DE, 7), { section: 'ordre-composition', rang: 1 }, 'exemple « f∘g et g∘f en expressions » → l\'ordre compte')
  egal(cp.blocActuel(apres, DE, 11), { section: 'decomposer-fonction', rang: 0 }, 'sous-titre « Décomposer » → en tête de son point')
  egal(cp.blocActuel(apres, DE, 15), { section: 'decomposer-fonction', rang: 5 }, 'exemple « 3 étages » → décomposer')
  egal(cp.blocActuel(apres, DE, 21), { section: 'decomposer-fonction', rang: 12 }, 'carte 5gen2 → décomposer')
  egal(cp.blocActuel(apres, DE, 22), { section: 'composer-deux-fonctions', rang: 9 }, 'carte 5gen60 → composer')
  egal(cp.blocActuel(apres, DE, 23), { section: 'ordre-composition', rang: 5 }, 'TVA → l\'ordre compte')
  egal(cp.blocActuel(apres, CO, 7), { section: 'domaine-composee', rang: 7 }, 'démonstration dom(f∘g) → domaine d\'une composée, même rang')
  egal(cp.blocActuel(apres, CO, 13), { section: 'domaine-composee', rang: 15 }, 'exemple « domaine vide » → domaine d\'une composée')
  egal(cp.blocActuel(apres, CO, 18), { section: 'ordre-composition', rang: 7 }, 'démonstration de l\'associativité → l\'ordre compte')
  egal(cp.blocActuel(apres, CO, 21), { section: 'ordre-composition', rang: 9 }, 'carte 5gen61 → l\'ordre compte')
  egal(cp.blocActuel(apres, CX, 3), { section: 'isoler-reinjecter', rang: 3 }, 'exemple du bidon → en contexte, même rang')
  egal(cp.blocActuel(apres, CX, 7), { section: 'operations-fonctions', rang: 9 }, 'démonstration du bidon le moins coûteux → somme de fonctions')
  egal(cp.blocActuel(apres, CX, 9), { section: 'cout-recette-profit', rang: 1 }, 'sous-titre « coût unitaire » → entreprise')
  egal(cp.blocActuel(apres, CX, 15), { section: 'cout-recette-profit', rang: 9 }, 'carte 5gen5 → entreprise')
  egal(cp.blocActuel(apres, 'domaine', 20), { section: 'domaine', rang: 20 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${DE}:titre`), 'composer-deux-fonctions:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${CO}:essentiel`), 'domaine-composee:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${DE}:15~1`), 'decomposer-fonction:5~1', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${CX}:carte2`), 'cout-recette-profit:carte1', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'graphique:7'), 'graphique:7', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape (l'introduction n'avait ni progression ni cartes).
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [CO, 'graphique'], derniere: CX }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[CO].heritiers, 'graphique'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'isoler-reinjecter', 'progression : dernière étape → héritier principal')
  egal(p.lues.includes('vocabulaire-fonction'), false, 'progression : le point né de l\'introduction démarre « non vu »')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${DE}:0`]: 'su', [`${DE}:2`]: 'revoir', [`${CO}:3`]: 'su', [`${CX}:3`]: 'revoir', 'graphique:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['composer-deux-fonctions:0'], cartes['decomposer-fonction:1'], cartes['ordre-composition:1'], cartes['cout-recette-profit:2'], cartes['graphique:1']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['vocabulaire-fonction:0'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: DE, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'composer-deux-fonctions', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(CX)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 3, k: kind(CX, 3) }, { i: 13, k: kind(CX, 13) }] } }, s: [cleDe(CX)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, CX, 3)
  const pB = cp.blocActuel(apres, CX, 13)
  egal([pA.section, pB.section], ['isoler-reinjecter', 'cout-recette-profit'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 3 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 13 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[CX].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[CX].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: CO, reponse: 'exemple', bloc: 13, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['domaine-composee', 15], 'signalement (exemple du domaine vide) → domaine d\'une composée, rang 15')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: DE, reponse: 'mot', bloc: null }).section, 'composer-deux-fonctions', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#graphique`, `${SLUG}#${CX}`]), ['graphique', ...ANCIENS[CX].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${DE}`]), ANCIENS[DE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [DE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[DE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${DE}:15`, [{ t: 1 }]], [`d:${CO}:titre`, [{ t: 2 }]], ['d:graphique:7', [{ t: 3 }]], [`d:${CX}:12`, [{ t: 4 }]]], blanches: { [`${DE}:15`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['decomposer-fonction:5'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:decomposer-fonction:5', 'd:domaine-composee:titre', 'd:graphique:7', 'd:cout-recette-profit:4'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [CO, 'graphique'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[CO].heritiers, 'graphique'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [CX, 'domaine']), [...ANCIENS[CX].heritiers, 'domaine'], 'carnet : point entier → héritiers')
  const structAvant = carnet.structureChapitre(avant, null)
  const structApres = carnet.structureChapitre(apres, null)
  const attendus = { [DE]: ['decomposer-fonction'], [CO]: ['domaine-composee', 'domaine-composee', 'ordre-composition'], [CX]: ['cout-recette-profit'] }
  egal([DE, CO, CX].map((a) => structAvant.find((x) => x.id === a).sousParties.length), [1, 3, 1], 'carnet : 5 sous-parties dans les anciens points (1, 3, 1)')
  for (const a of [DE, CO, CX]) {
    structAvant.find((x) => x.id === a).sousParties.forEach((sp, k) => {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      egal(t.length, 1, `carnet : sous-partie « ${sp.titre} » traduite en une seule`)
      verifier(t[0] === attendus[a][k] || t[0].startsWith(`${attendus[a][k]}/`), `carnet : « ${sp.titre} » → ${attendus[a][k]} (obtenu ${t[0]})`)
      const existe = structApres.some((x) => x.sousParties.some((q) => q.id === t[0]) || x.id === t[0])
      verifier(existe, `carnet : « ${t[0]} » existe dans le chapitre d'après`)
    })
  }
  {
    const sp = structAvant.find((x) => x.id === 'domaine').sousParties[0].id
    egal(carnet.traduireParties(NIVEAU, SLUG, [sp]), [sp], 'carnet : sous-partie d\'un point gardé intacte')
  }

  // Ordre des points du professeur (0023) : l'introduction n'était pas dans l'ordre enregistré.
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: [CX, 'graphique', 'domaine', CO, DE], masques: ['graphique'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['vocabulaire-fonction', 'isoler-reinjecter', 'operations-fonctions', 'cout-recette-profit', 'graphique', 'domaine', 'ordre-composition', 'domaine-composee', 'composer-deux-fonctions', 'decomposer-fonction'], 'ordre des points : héritiers à la place de l\'ancien, sans doublon ; le point né de l\'introduction en tête')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 10 points, chacun une fois')
  egal(r.masques, ['graphique'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [DE] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[DE].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: DE, type: 'exercice', cle: '5gen2', parVariante: { a: 1 } }),
      Lg({ sectionId: DE, type: 'exercice', cle: '5gen60' }),
      Lg({ sectionId: CO, type: 'exercice', cle: '5gen3' }),
      Lg({ sectionId: CO, type: 'exercice', cle: '5gen61' }),
      Lg({ sectionId: CO, type: 'exercice', cle: '5gen62' }),
      Lg({ sectionId: CX, type: 'exercice', cle: '5gen5' }),
      Lg({ sectionId: DE, type: 'vraiFaux', cle: 'decomposition' }),
      Lg({ sectionId: CO, type: 'vraiFaux', cle: 'composition' }),
      Lg({ sectionId: CO, type: 'vraiFaux', cle: 'domaineComposee' }),
      Lg({ sectionId: CX, type: 'vraiFaux', cle: 'problemesContexte' }),
      Lg({ sectionId: CO, type: 'demonstration', nombre: 3 }),
      Lg({ sectionId: CX, type: 'formule', nombre: 2 }),
      Lg({ sectionId: DE, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'domaine', type: 'vraiFaux', cle: 'vocabulaire' }),
      Lg({ sectionId: 'domaine', type: 'exercice', cle: '5gen1' }),
      Lg({ sectionId: 'graphique', type: 'exercice', cle: '5gen58' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '5gen2'), ['decomposer-fonction×1'], 'plan : 5gen2 → décomposer (sa carte)')
  egal(lignes.find((l) => l.cle === '5gen2')?.parVariante, { a: 1 }, 'plan : 5gen2, variantes choisies gardées')
  egal(ou('exercice', '5gen60'), ['composer-deux-fonctions×1'], 'plan : 5gen60 → composer')
  egal(ou('exercice', '5gen3'), ['domaine-composee×1'], 'plan : 5gen3 → domaine d\'une composée')
  egal(ou('exercice', '5gen61'), ['ordre-composition×1'], 'plan : 5gen61 → l\'ordre compte')
  egal(ou('exercice', '5gen62'), ['domaine-composee×1'], 'plan : 5gen62 → domaine d\'une composée')
  egal(ou('exercice', '5gen5'), ['cout-recette-profit×1'], 'plan : 5gen5 → entreprise (sa carte)')
  egal(ou('vraiFaux', 'decomposition'), ['decomposer-fonction×1'], 'plan : vrai/faux « décomposition » → décomposer')
  egal(ou('vraiFaux', 'composition'), ['domaine-composee×1'], 'plan : vrai/faux « composition » → point de 5gen3')
  egal(ou('vraiFaux', 'domaineComposee'), ['domaine-composee×1'], 'plan : vrai/faux « domaine d\'une composée » → domaine d\'une composée')
  egal(ou('vraiFaux', 'problemesContexte'), ['cout-recette-profit×1'], 'plan : vrai/faux « problèmes en contexte » → point de 5gen5')
  egal(ou('vraiFaux', 'vocabulaire'), ['domaine×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', '5gen1'), ['domaine×1'], 'plan : exercice d\'un point gardé intact')
  egal(ou('exercice', '5gen58'), ['graphique×1'], 'plan : exercice d\'un point gardé intact (détective)')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 3, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const labels = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && ['decomposition', 'problemesContexte'].includes(t.quizTheme)).map((t) => t.label)
    egal(labels, ['Décomposition', 'Problèmes en contexte'], 'thèmes vrai ⁄ faux déplacés : libellé explicite (plus le titre du point)')
    const themes = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && ['vocabulaire', 'domaineRationnel', 'domaineRacines', 'lectureGraphique'].includes(t.quizTheme)).map((t) => t.sectionId)
    egal(themes, ['domaine', 'domaine', 'domaine', 'graphique'], 'thèmes vrai ⁄ faux des points gardés : pas déplacés')
  }
  for (const a of [DE, CO, CX]) {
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

  // Corrections du cours (0018) : anciens points ET ancienne introduction.
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${DE}/blocks/13/items/1`), 's:decomposer-fonction/blocks/3/items/1', 'correction : méthode « éplucher » déplacée')
  egal(cc.traduireCibleCorrection(apres, `s:${CO}/blocks/apres/18/0`), 's:ordre-composition/blocks/apres/7/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${CX}/cartes/2/question`), 's:cout-recette-profit/cartes/1/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${CX}/essentiel/1`), 's:isoler-reinjecter/essentiel/1', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 's:domaine/blocks/3/items/1'), 's:domaine/blocks/3/items/1', 'correction : point gardé')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/5/text'), 's:vocabulaire-fonction/blocks/5/text', 'correction : paragraphe de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/apres/-1/0'), 's:vocabulaire-fonction/blocks/apres/-1/0', 'correction : ajout au début de l\'introduction → début du principal')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/9/masque'), 's:vocabulaire-fonction/blocks/9/masque', 'correction : bloc masqué de l\'introduction')
  egal(cc.traduireCibleCorrection(avant, 'intro/blocks/5/text'), 'intro/blocks/5/text', 'correction : chapitre qui a encore une introduction → cible inchangée')
  for (const [a, n] of [[DE, 0], [CO, 0], [CO, 1], [CO, 2], [CX, 0], [CX, 1]]) {
    const texteEss = cc.lireTexte(avant, `s:${a}/essentiel/${n}`)
    const res = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${a}/essentiel/${n}`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Phrase corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.misesDeCote.length, 0, `correction de « L'essentiel » ${n + 1} de « ${a} » : appliquée (phrase gardée à son rang)`)
  }
  {
    const texte = cc.lireTexte(avant, 'intro/blocks/5/text')
    verifier(typeof texte === 'string' && texte.length > 20, 'correction : texte d\'origine du paragraphe de l\'introduction lu')
    const res = cc.appliquerCorrections(apres, [{ id: 'x', cible: 'intro/blocks/5/text', nature: 'texte', empreinte: cc.empreinteTexte(texte), valeur: 'Texte corrigé.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.appliquees.map((a) => a.cibleReelle), ['s:vocabulaire-fonction/blocks/5/text'], 'correction de l\'introduction appliquée à sa nouvelle place')
    egal(res.misesDeCote.length, 0, 'correction de l\'introduction : rien de mis de côté')
    egal(res.chapitre.sections.find((s) => s.id === 'vocabulaire-fonction').blocks[5].text, 'Texte corrigé.', 'correction de l\'introduction : texte remplacé')
    const liste = await charger('/src/lib/correctionsCoursListe.ts')
    const lieu = liste.decrireCible(apres, 'intro/blocks/5/text', 'texte')
    verifier(/^Point 1/.test(lieu.titre) && lieu.ancre === '#vocabulaire-fonction', `correction de l'introduction décrite à sa place (${lieu.titre}, ${lieu.ancre})`)
    const texteBloc = cc.lireTexte(avant, `s:${DE}/blocks/13/items/1`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'z', cible: `s:${DE}/blocks/13/items/1`, nature: 'texte', empreinte: cc.empreinteTexte(texteBloc), valeur: 'Étape corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.appliquees.map((a) => a.cibleReelle), ['s:decomposer-fonction/blocks/3/items/1'], 'correction d\'un bloc déplacé appliquée à sa nouvelle place')
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of [DE, CO, CX]) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  const compte = (id) => (textes.match(new RegExp(`${NIVEAU}/${SLUG}#${id}[\\]"|]`, 'g')) ?? []).length
  egal(compte('domaine'), 4, 'limites (×3) et dérivées : les liens vers le point gardé « domaine » ne changent pas')
  egal([compte('composer-deux-fonctions'), compte('decomposer-fonction')], [1, 1], 'dérivées, règle de la chaîne : l\'entrée « indispensable » scindée en deux (composer, décomposer)')
  egal([compte('isoler-reinjecter'), compte('cout-recette-profit')], [1, 1], 'dérivées : bidon → isoler et réinjecter, coût unitaire → entreprise')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
