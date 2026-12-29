// Vérification du redécoupage du 4e « Géométrie analytique plane » (17/12/2026, 11 → 15 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-exponentielles.mjs`, pour TROIS anciens points
// éclatés : `reperer` (→ 3 points, principal `vectorielle-parametriques`), `relations` (→ 2 points, principal `paralleles`)
// et `parabole` (→ 2 points, principal `foyer-directrice`) ; les 8 autres points gardent leur id (renvois retouchés,
// `caracteristiques` gagne deux blocs à la FIN).
//
//   node scripts/verif-revision-points/purs-geometrie-analytique.mjs [commit-de-reference]   (défaut : 77311a24, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '77311a24'
const SLUG = 'geometrie-analytique-plane'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const RP = 'reperer'
const LT = 'lire-tracer'
const CA = 'caracteristiques'
const RE = 'relations'
const IN = 'intersection'
const DI = 'distance'
const NL = 'notion-lieu'
const CE = 'cercle'
const PA = 'parabole'
const LI = 'lieux'
const RV = 'revision'
const P1 = 'vectorielle-parametriques'
const P2 = 'equation-cartesienne'
const P4 = 'ecrire-equation'
const P6 = 'paralleles'
const P7 = 'perpendiculaires'
const P12 = 'foyer-directrice'
const P13 = 'equation-parabole'
const ANCIENS = {
  [RP]: { principal: P1, heritiers: [P1, P2, P4] },
  [RE]: { principal: P6, heritiers: [P6, P7] },
  [PA]: { principal: P12, heritiers: [P12, P13] },
}
const POINTS_APRES = [P1, P2, CA, P4, LT, P6, P7, IN, DI, NL, CE, P12, P13, LI, RV]
// Points qui gardent leur id : nouvelle `partie` (ou la même), blocs ajoutés à la FIN.
const D1 = 'Écrire, lire et tracer une droite'
const D2 = 'Deux droites : position et distance'
const D3 = 'Lieux géométriques : cercle et parabole'
const GARDES = {
  [LT]: { partie: D1, ajout: 0, cartes: 0 },
  [CA]: { partie: D1, ajout: 2, cartes: 0 },
  [IN]: { partie: D2, ajout: 0, cartes: 0 },
  [DI]: { partie: D2, ajout: 0, cartes: 0 },
  [NL]: { partie: D3, ajout: 0, cartes: 0 },
  [CE]: { partie: D3, ajout: 0, cartes: 0 },
  [LI]: { partie: D3, ajout: 0, cartes: 0 },
  [RV]: { partie: D3, ajout: 0, cartes: 0 },
}
const ORDRE_CHANGE = new Set()
// Lien suivi vers les « Équations et inéquations du second degré », redécoupées le 17/12/2026 (`#resoudre` → `#formule-discriminant`,
// par sens) : ramené à sa cible d'avant pour comparer les `utilise` des points gardés.
const versAvantEq = (t) => t.replace(/equations-inequations-second-degre#formule-discriminant(?![a-z0-9-])/g, 'equations-inequations-second-degre#resoudre')

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${RE}:10`, 'atelier des relations : réglage de départ « des points [[#perpendiculaires,#intersection]] »'],
  [`${PA}:11`, 'foyer de y = ax² : « (la figure du point [[#foyer-directrice]]) » (au lieu de « du début du point »)'],
  [`${IN}:4`, 'substitution : « les deux droites de l\'exemple « perpendiculaire par un point » (point [[#perpendiculaires]]) »'],
  [`${DI}:2`, 'méthode point-droite : perpendiculaire « (point [[#perpendiculaires]]) »'],
  [`${DI}:11`, 'droites remarquables : « les outils des points [[#paralleles..#distance]] »'],
  [`${NL}:10`, 'de la phrase à l\'équation : parabole « (points [[#foyer-directrice,#equation-parabole]]) »'],
  [`${LI}:1`, 'intersection de deux lieux : « aux points [[#cercle,#equation-parabole]] » (au lieu de « les deux points précédents »)'],
])
// Blocs nouveaux attendus (place après le redécoupage).
// Vidéos du professeur (playlist, 29/12/2026, une par point) : une vidéo d'avant est remplacée À SA PLACE ; un point qui n'en
// avait pas reçoit la sienne À LA FIN de ses blocs (aucun rang ne bouge) ; une 2e vidéo issue d'un ancien point est gardée.
const VIDEOS_AJOUTEES = ['equation-cartesienne', 'caracteristiques', 'ecrire-equation', 'perpendiculaires', 'intersection', 'notion-lieu', 'equation-parabole']
const NOUVEAUX = [
  `${P1}:4`, `${P1}:6`, `${P1}:8`,
  `${P2}:0`, `${P2}:10`, `${P2}:11`, `${P2}:12`,
  `${CA}:13`, `${CA}:14`,
  `${P4}:0`, `${P4}:4`, `${P4}:5`,
  `${P6}:4`, `${P6}:7`,
  `${P7}:0`,
  `${P13}:0`, `${P13}:12`,
]
// Questions de compréhension nouvelles (points nés du redécoupage sans question d'avant).
const COMPREHENSION_NOUVELLES = [/deux points de même abscisse/]

// La 4e « La fonction du second degré » a été redécoupée en parallèle (17/12/2026) : ses liens suivis dans les `utilise`
// de ce chapitre sont ramenés à ses anciens ids avant la comparaison « inchangé ».
const versAvantSecondDegre = (t) =>
  t
    .replace(/fonction-second-degre#forme-canonique(?![a-z0-9-])/g, 'fonction-second-degre#transformer')
    .replace(/fonction-second-degre#allure-parabole(?![a-z0-9-])/g, 'fonction-second-degre#etudier')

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
copier('src/lib/questionsFormules/__ancien__niveau4e.ts', git('src/lib/questionsFormules/niveau4e.ts'))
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
  const formulesModule = await charger('/src/lib/questionsFormules/__ancien__niveau4e.ts')
  const formulesAvant = Object.values(formulesModule).find((v) => v && v[SLUG])
  const payloadAvant = await charger('/src/lib/__ancien__evaluationPayload.ts')
  const sectionAvant = (id) => avant.sections.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, [RP, LT, CA, RE, IN, DI, NL, CE, PA, LI, RV], 'points d\'avant (11)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (15)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 15')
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
      if (b.kind === 'video' && nouveau.kind === 'video' && /^[\w-]{11}$/.test(nouveau.youtubeId ?? '')) {
        identiques++
        if (RETOUCHES.has(cle)) retouches.push(`${cle} → ${place.section}:${place.rang} (vidéo du professeur)`)
      } else if (JSON.stringify(nouveau) === JSON.stringify(b)) {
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
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout + (VIDEOS_AJOUTEES.includes(s.id) ? 1 : 0), `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(champ === 'utilise' && sectionBrute(s.id)[champ] ? JSON.parse(versAvantSecondDegre(versAvantEq(JSON.stringify(sectionBrute(s.id)[champ])))) : sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length, VIDEOS_AJOUTEES.includes(s.id) ? -1 : undefined)) verifier(['historique', 'application', 'exemple', 'exempleLibre', 'illustration', 'definition', 'methode'].includes(b.kind), `${s.id} : ajout de fin = encart, exemple, figure, définition ou méthode (${b.kind})`)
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
  const rangSection = (c) => apres.sections.findIndex((x) => x.id === c.slice(0, c.lastIndexOf(':')))
  const attendus = [...NOUVEAUX, ...VIDEOS_AJOUTEES.map((id) => `${id}:${sectionApres(id).blocks.length - 1}`)].sort((x, y) => rangSection(x) - rangSection(y) || Number(x.slice(x.lastIndexOf(':') + 1)) - Number(y.slice(y.lastIndexOf(':') + 1)))
  egal(ajoutes, attendus, 'blocs nouveaux : exactement ceux annoncés')
  for (const id of VIDEOS_AJOUTEES) egal(sectionApres(id).blocks.at(-1)?.kind, 'video', `${id} : vidéo du point ajoutée à la fin`)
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
  egal(cp.pointActuel(apres, IN), IN, 'point gardé')
  egal(cp.blocActuel(apres, RP, 0), { section: P1, rang: 0 }, 'vidéo « Décrire une droite » → vectorielle et paramétriques')
  egal(cp.blocActuel(apres, RP, 10), { section: P1, rang: 5 }, 'démonstration de la paramétrique → vectorielle et paramétriques')
  egal(cp.blocActuel(apres, RP, 18), { section: P1, rang: 7 }, 'Fermat → vectorielle et paramétriques')
  egal(cp.blocActuel(apres, RP, 8), { section: P2, rang: 1 }, 'sous-titre « 4 façons » → équation cartésienne')
  egal(cp.blocActuel(apres, RP, 11), { section: P2, rang: 3 }, 'les 4 formes → équation cartésienne')
  egal(cp.blocActuel(apres, RP, 17), { section: P2, rang: 9 }, 'atelier des 4 écritures → équation cartésienne')
  egal(cp.blocActuel(apres, RP, 4), { section: P4, rang: 1 }, 'trois figures de données → écrire l\'équation')
  egal(cp.blocActuel(apres, RP, 6), { section: P4, rang: 3 }, 'tableau des 5 types de données → écrire l\'équation')
  egal(cp.blocActuel(apres, RP, 19), { section: P4, rang: 7 }, 'carte gen42 → écrire l\'équation')
  egal(cp.blocActuel(apres, RE, 4), { section: P6, rang: 3 }, 'méthode des deux critères → parallèles')
  egal(cp.blocActuel(apres, RE, 19), { section: P6, rang: 8 }, 'Euclide → parallèles')
  egal(cp.blocActuel(apres, RE, 12), { section: P7, rang: 7 }, 'démonstration de m·m′ = −1 → perpendiculaires')
  egal(cp.blocActuel(apres, RE, 14), { section: P7, rang: 9 }, 'carte gen45 → perpendiculaires')
  egal(cp.blocActuel(apres, RE, 18), { section: P7, rang: 13 }, 'carte gen95 → perpendiculaires')
  egal(cp.blocActuel(apres, PA, 9), { section: P13, rang: 4 }, 'démonstration de x² = 2py → équation de la parabole')
  egal(cp.blocActuel(apres, PA, 27), { section: P13, rang: 13 }, 'carte gen51 → équation de la parabole')
  egal(cp.blocActuel(apres, PA, 17), { section: P12, rang: 6 }, 'sous-titre de la construction → foyer et directrice')
  egal(cp.blocActuel(apres, PA, 26), { section: P12, rang: 15 }, 'atelier foyer et directrice → foyer et directrice')
  egal(cp.blocActuel(apres, PA, 29), { section: P12, rang: 16 }, 'carte gen53 → foyer et directrice')
  egal(cp.blocActuel(apres, RP, 20), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, DI, 9), { section: DI, rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${RP}:titre`), `${P1}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${PA}:essentiel`), `${P12}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${RE}:12~2`), `${P7}:7~2`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${RP}:carte1`), `${P4}:carte0`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${IN}:5`), `${IN}:5`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [RP, LT], derniere: RE }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[RP].heritiers, LT].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, P6, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${RP}:0`]: 'su', [`${RP}:3`]: 'revoir', [`${RE}:1`]: 'su', [`${PA}:2`]: 'revoir', [`${IN}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${P2}:0`], cartes[`${P1}:0`], cartes[`${P7}:0`], cartes[`${P13}:1`], cartes[`${IN}:0`]], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: PA, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, P12, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(RP)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 10, k: kind(RP, 10) }, { i: 15, k: kind(RP, 15) }] } }, s: [cleDe(RP)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, RP, 10)
  const pB = cp.blocActuel(apres, RP, 15)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 10 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 15 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[RP].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[RP].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: RE, reponse: 'exemple', bloc: 17, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], [P7, 12], 'signalement (exemple à paramètre) → perpendiculaires, rang 12')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: PA, reponse: 'mot', bloc: null }).section, P12, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${RP}`, `${SLUG}#${IN}`]), [...ANCIENS[RP].heritiers, IN].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${RE}`]), ANCIENS[RE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [RE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[RE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const pC = cp.blocActuel(apres, RP, 15)
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${RP}:15`, [{ t: 1 }]], [`d:${PA}:titre`, [{ t: 2 }]], [`d:${IN}:5`, [{ t: 3 }]]], blanches: { [`${RP}:15`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pC.section}:${pC.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pC.section}:${pC.rang}`, `d:${P12}:titre`, `d:${IN}:5`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [RE, DI] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[RE].heritiers, DI], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PA, DI]), [...ANCIENS[PA].heritiers, DI], 'carnet : point entier → héritiers')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${RP}/5-types-de-donnees-de-depart`]), [`${P4}/5-types-de-donnees-de-depart`], 'carnet : sous-partie « 5 types de données de départ » → point 4')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${PA}/l-equation`]), [`${P13}/l-equation`], 'carnet : sous-partie « L\'équation » → point 13')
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
  const r = op.reglageTraduit({ ordre: [PA, RP, RE, LT, CA, IN, DI, NL, CE, LI, RV], masques: [LT] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[PA].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (parabole en tête)')
  egal(r.ordre.slice(2, 5), ANCIENS[RP].heritiers, 'ordre des points : puis les héritiers de « reperer »')
  egal(r.ordre.slice(5, 7), ANCIENS[RE].heritiers, 'ordre des points : puis parallèles et perpendiculaires')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 15 points, chacun une fois')
  egal(r.masques, [LT], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [RE] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[RE].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: RP, type: 'exercice', cle: 'gen42', parVariante: { A: 1 } }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen45' }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen95' }),
      Lg({ sectionId: PA, type: 'exercice', cle: 'gen51' }),
      Lg({ sectionId: PA, type: 'exercice', cle: 'gen52' }),
      Lg({ sectionId: PA, type: 'exercice', cle: 'gen53' }),
      Lg({ sectionId: RP, type: 'vraiFaux', cle: 'equationDroite' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'relationsDroites' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'parametresMobiles' }),
      Lg({ sectionId: PA, type: 'vraiFaux', cle: 'equationParaboleGraphe' }),
      Lg({ sectionId: PA, type: 'vraiFaux', cle: 'sommetFoyerParabole' }),
      Lg({ sectionId: PA, type: 'vraiFaux', cle: 'constructionParabole' }),
      Lg({ sectionId: RP, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: RE, type: 'formule', nombre: 2 }),
      Lg({ sectionId: PA, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: IN, type: 'exercice', cle: 'gen48' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen42'), [`${P4}×1`], 'plan : gen42 → écrire l\'équation')
  egal(lignes.find((l) => l.cle === 'gen42')?.parVariante, { A: 1 }, 'plan : gen42, variantes choisies gardées')
  egal(ou('exercice', 'gen45'), [`${P7}×1`], 'plan : gen45 → perpendiculaires')
  egal(ou('exercice', 'gen95'), [`${P7}×1`], 'plan : gen95 → perpendiculaires')
  egal(ou('exercice', 'gen51'), [`${P13}×1`], 'plan : gen51 → équation de la parabole')
  egal(ou('exercice', 'gen52'), [`${P13}×1`], 'plan : gen52 → équation de la parabole')
  egal(ou('exercice', 'gen53'), [`${P12}×1`], 'plan : gen53 → foyer et directrice')
  egal(ou('exercice', 'gen48'), [`${IN}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'equationDroite'), [`${P4}×1`], 'plan : vrai/faux « équation d\'une droite » → écrire l\'équation')
  egal(ou('vraiFaux', 'relationsDroites'), [`${P7}×1`], 'plan : vrai/faux « relations » → perpendiculaires')
  egal(ou('vraiFaux', 'parametresMobiles'), [`${P7}×1`], 'plan : vrai/faux « paramètres » → perpendiculaires')
  egal(ou('vraiFaux', 'equationParaboleGraphe'), [`${P13}×1`], 'plan : vrai/faux « forme graphique » → équation de la parabole')
  egal(ou('vraiFaux', 'sommetFoyerParabole'), [`${P13}×1`], 'plan : vrai/faux « sommet et foyer » → équation de la parabole')
  egal(ou('vraiFaux', 'constructionParabole'), [`${P12}×1`], 'plan : vrai/faux « construction » → foyer et directrice')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[RP] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[RP].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » de « reperer » retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: RP, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${RP}/blocks/1/text`), `s:${P1}/blocks/1/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/blocks/apres/12/0`), `s:${P7}/blocks/apres/7/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${RP}/cartes/1/question`), `s:${P4}/cartes/0/question`, 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${DI}/blocks/3/text`), `s:${DI}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
