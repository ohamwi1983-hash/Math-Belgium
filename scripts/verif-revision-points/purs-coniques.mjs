// Vérification du redécoupage du 6e (6h) « Les coniques » (16/12/2026, 6 → 10 points), sur le mécanisme générique « ancien
// point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un chapitre :
// correspondance des anciens points »). Même méthode que `purs-variables-aleatoires.mjs`, pour QUATRE anciens points :
// `identifier` (→ la parabole, l'ellipse, l'hyperbole), `excentricite` (→ caractéristiques communes, réduction), `tangentes`
// (→ tangente en un point, pente ou point donné) et `optique` (→ `proprietes-optiques`, un seul héritier, une démonstration
// ajoutée au milieu) ; `airefocale` et `intersection` gardent leur id (nouvelle partie, renvois retouchés).
//
//   node scripts/verif-revision-points/purs-coniques.mjs [commit-de-reference]   (défaut : 4be0b236 : main juste avant la fusion, avec les liens vers « Lieux géométriques » déjà mis à jour par leur redécoupage)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
// Ne jamais lancer pendant `npm run build` : copies temporaires `__ancien__…` dans `src/`.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '4be0b236'
const SLUG = 'coniques'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const I = 'identifier'
const E = 'excentricite'
const A = 'airefocale'
const X = 'intersection'
const T = 'tangentes'
const O = 'optique'
const P1 = 'caracteriser-parabole'
const P2 = 'caracteriser-ellipse'
const P3 = 'caracteriser-hyperbole'
const P4 = 'caracteristiques-communes'
const P5 = 'reduire-equation'
const P8 = 'tangente-en-un-point'
const P9 = 'tangentes-pente-et-point'
const P10 = 'proprietes-optiques'
const ANCIENS = {
  [I]: { principal: P1, heritiers: [P1, P2, P3] },
  [E]: { principal: P4, heritiers: [P4, P5] },
  [T]: { principal: P8, heritiers: [P8, P9] },
  [O]: { principal: P10, heritiers: [P10] },
}
const POINTS_APRES = [P1, P2, P3, P4, P5, A, X, P8, P9, P10]
// Points qui gardent leur id : nouvelle `partie`, aucun bloc ni carte ajouté.
const GARDES = {
  [A]: { partie: 'Un seul nombre e', ajout: 0, cartes: 0, sortes: [] },
  [X]: { partie: 'Droites et tangentes', ajout: 0, cartes: 0, sortes: [] },
}

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${I}:5`, 'présentation : « Les points [[#caracteriser-parabole..#caracteriser-hyperbole]] les parcourent » (plus « Ce point »)'],
  [`${I}:37`, 'atelier du jardinier : « (point [[#caracteriser-hyperbole]]) » au lieu de « (partie C) »'],
  [`${I}:67`, 'hyperbole d\'axe vertical : directrices « (point [[#caracteristiques-communes]]) »'],
  [`${I}:73`, 'k = a²/2 : terme en xy « (voir point [[#reduire-equation]]) »'],
  [`${E}:3`, 'présentation : « Les trois coniques des points [[#caracteriser-parabole..#caracteriser-hyperbole]] »'],
  [`${E}:9`, 'caractérisation focale : « la définition du point [[#caracteriser-parabole]] »'],
  [`${E}:13`, 'méthode F, d, e : « réduis-la (point [[#reduire-equation]]) » (plus « voir plus bas »)'],
  [`${E}:15`, 'équation générale : « cas dégénérés (point [[#reduire-equation]]) » (plus « plus bas »)'],
  [`${E}:17`, 'coniques et cônes : la lampe de poche « vues au point [[#caracteriser-parabole]] » (plus « plus haut »)'],
  [`${E}:19`, 'Dandelin-Quételet : « comme au point [[#caracteriser-ellipse]] »'],
  [`${E}:24`, 'réduire : « Les points [[#caracteriser-parabole..#caracteriser-hyperbole]] supposent un repère adapté »'],
  [`${E}:42`, 'demi-conique : « (points [[#caracteriser-parabole..#caracteriser-hyperbole]]) »'],
  [`${A}:2`, 'présentation : « Les points [[#caracteriser-parabole..#reduire-equation]] »'],
  [`${A}:18`, 'sommets (0 ; ±b) : « vue au point [[#caracteriser-ellipse]] »'],
  [`${X}:1`, 'méthode : tangente « voir point [[#tangente-en-un-point]] »'],
  [`${X}:4`, 'contrôle : « méthode du point [[#reduire-equation]] »'],
  [`${X}:12`, 'conique dégénérée : « point [[#reduire-equation]] »'],
  [`${T}:1`, 'union de deux graphiques : « (points [[#caracteriser-parabole..#caracteriser-hyperbole]]) »'],
  [`${T}:12`, 'tangentes hyperbole / parabole : « au point [[#proprietes-optiques]] »'],
  [`${O}:5`, 'propriété optique de la parabole : « (point [[#tangente-en-un-point]]) »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  `${P1}:28`, `${P1}:29`,
  `${P2}:20`,
  `${P4}:14`, `${P4}:23`, `${P4}:26`,
  `${P5}:22`,
  `${P8}:17`,
  `${P9}:3`, `${P9}:6`,
  `${P10}:7`, `${P10}:31`, `${P10}:32`,
]

// Lien vers le 4e « Géométrie analytique plane », redécoupé le 17/12/2026 : `#parabole` est devenu `#foyer-directrice`.
const versAvantGeo = (t) => t.replace(/geometrie-analytique-plane#foyer-directrice(?![a-z0-9-])/g, 'geometrie-analytique-plane#parabole')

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
  egal(idsAvant, [I, E, A, X, T, O], 'points d\'avant (6)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (10)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 10')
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
      if (versAvantGeo(JSON.stringify(nouveau)) === JSON.stringify(b)) {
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
      const { ajout, partie, cartes: cartesAjoutees, sortes } = GARDES[s.id]
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, aux mêmes rangs`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + cartesAjoutees, `${s.id} : +${cartesAjoutees} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : nouvelle partie « ${partie} »`)
      egal(sectionBrute(s.id).blocks.slice(s.blocks.length).map((b) => b.kind), sortes, `${s.id} : blocs ajoutés à la fin (${sortes.join(', ') || 'aucun'})`)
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
      egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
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
  // Seule retouche annoncée : le corrigé d'une question de l'ancien point « optique » ne cite plus « point 6 » (numéro qui ne
  // suivrait pas « Mon ordre des points »).
  const compAvant = Object.keys(ANCIENS).flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q).replace('optiques (point 6 : triangle isocèle', 'optiques (triangle isocèle')))
  const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des quatre anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, A), A, 'point gardé')
  egal(cp.blocActuel(apres, I, 0), { section: P1, rang: 0 }, 'vidéo 1/5 → la parabole')
  egal(cp.blocActuel(apres, I, 1), { section: P2, rang: 0 }, 'vidéo 2/5 → l\'ellipse')
  egal(cp.blocActuel(apres, I, 3), { section: P3, rang: 0 }, 'vidéo 4/5 → l\'hyperbole')
  egal(cp.blocActuel(apres, I, 9), { section: P1, rang: 5 }, 'sous-titre « A. La parabole » → la parabole')
  egal(cp.blocActuel(apres, I, 32), { section: P2, rang: 2 }, 'sous-titre « B. L\'ellipse » → l\'ellipse')
  egal(cp.blocActuel(apres, I, 50), { section: P2, rang: 21 }, 'le cercle, cas c = 0 → l\'ellipse (après l\'aire ajoutée)')
  egal(cp.blocActuel(apres, I, 52), { section: P3, rang: 2 }, 'sous-titre « C. L\'hyperbole » → l\'hyperbole')
  egal(cp.blocActuel(apres, I, 79), { section: P3, rang: 29 }, 'carte 6gen137 → l\'hyperbole')
  egal(cp.blocActuel(apres, E, 2), { section: P5, rang: 0 }, 'vidéo « réduire » → réduire')
  egal(cp.blocActuel(apres, E, 14), { section: P4, rang: 13 }, 'exemple F(0 ; 1) → caractéristiques communes')
  egal(cp.blocActuel(apres, E, 15), { section: P4, rang: 15 }, 'équation générale → caractéristiques communes (après l\'exemple ajouté)')
  egal(cp.blocActuel(apres, E, 23), { section: P5, rang: 1 }, 'sous-titre « Réduire l\'équation d\'une conique » → réduire')
  egal(cp.blocActuel(apres, E, 43), { section: P4, rang: 24 }, 'carte 6gen59 → caractéristiques communes')
  egal(cp.blocActuel(apres, E, 44), { section: P5, rang: 21 }, 'carte 6gen134 → réduire')
  egal(cp.blocActuel(apres, E, 45), { section: P4, rang: 25 }, 'carte 6gen135 → caractéristiques communes')
  egal(cp.blocActuel(apres, T, 17), { section: P9, rang: 0 }, 'sous-titre « Tangentes de pente donnée… » → pente ou point donné')
  egal(cp.blocActuel(apres, T, 25), { section: P8, rang: 18 }, 'carte 6gen138 → tangente en un point')
  egal(cp.blocActuel(apres, T, 26), { section: P9, rang: 10 }, 'carte 6gen139 → pente ou point donné')
  egal(cp.blocActuel(apres, O, 6), { section: P10, rang: 6 }, 'figure du triangle FPT : même rang')
  egal(cp.blocActuel(apres, O, 7), { section: P10, rang: 8 }, 'conséquences du miroir parabolique : un rang plus loin (démonstration ajoutée)')
  egal(cp.blocActuel(apres, O, 30), { section: P10, rang: 33 }, 'vidéo de synthèse : toujours la dernière')
  egal(cp.blocActuel(apres, O, 31), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, A, 5), { section: A, rang: 5 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${I}:titre`), `${P1}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${E}:essentiel`), `${P4}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${T}:20~1`), `${P9}:4~1`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${I}:carte2`), `${P3}:carte0`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${O}:carte2`), `${P10}:carte2`, 'diapo d\'une carte (point renommé)')
  egal(cp.traduireCleDiapo(apres, `${X}:9`), `${X}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [I, A], derniere: E }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[I].heritiers, A].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, P4, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${I}:2`]: 'su', [`${E}:3`]: 'revoir', [`${T}:2`]: 'su', [`${A}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${P3}:0`], cartes[`${P5}:1`], cartes[`${P9}:0`], cartes[`${A}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: T, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, P8, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(I)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 40, k: kind(I, 40) }, { i: 58, k: kind(I, 58) }] } }, s: [cleDe(I)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, I, 40)
  const pB = cp.blocActuel(apres, I, 58)
  egal([pA.section, pB.section], [P2, P3], 'passages : ellipse et hyperbole')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 40 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 58 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[I].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[I].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: E, reponse: 'exemple', bloc: 30, bloc_type: 'piege' })
  egal([sig.section, sig.bloc], [P5, 8], 'signalement (terme en xy) → réduire, rang 8')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: T, reponse: 'mot', bloc: null }).section, P8, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${I}`, `${SLUG}#${A}`]), [...ANCIENS[I].heritiers, A].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${T}`]), ANCIENS[T].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [E], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[E].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${I}:40`, [{ t: 1 }]], [`d:${E}:titre`, [{ t: 2 }]], [`d:${A}:9`, [{ t: 3 }]], [`d:${O}:21`, [{ t: 4 }]]], blanches: { [`${I}:40`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${P2}:${pA.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${P2}:${pA.rang}`, `d:${P4}:titre`, `d:${A}:9`, `d:${P10}:22`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [I, A] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[I].heritiers, A], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [T, A]), [...ANCIENS[T].heritiers, A], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of Object.keys(ANCIENS)) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    if (a === I || a === E || a === T || a === O) verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${a} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
    }
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  const r = op.reglageTraduit({ ordre: [T, I, E, A, X, O], masques: [X] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[T].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (tangentes en tête)')
  egal(r.ordre.slice(2, 5), ANCIENS[I].heritiers, 'ordre des points : puis les trois coniques')
  egal(r.ordre, [P8, P9, P1, P2, P3, P4, P5, A, X, P10], 'ordre des points : ordre complet traduit')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 10 points, chacun une fois')
  egal(r.masques, [X], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [E] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[E].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [O] }, { levelSlug: NIVEAU, slug: SLUG }).masques, [P10], 'ordre des points : point renommé masqué')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: I, type: 'exercice', cle: '6gen58', parVariante: { A: 1 } }),
      L({ sectionId: I, type: 'exercice', cle: '6gen132' }),
      L({ sectionId: I, type: 'exercice', cle: '6gen137' }),
      L({ sectionId: E, type: 'exercice', cle: '6gen59' }),
      L({ sectionId: E, type: 'exercice', cle: '6gen134' }),
      L({ sectionId: E, type: 'exercice', cle: '6gen135' }),
      L({ sectionId: T, type: 'exercice', cle: '6gen62' }),
      L({ sectionId: T, type: 'exercice', cle: '6gen138' }),
      L({ sectionId: T, type: 'exercice', cle: '6gen139' }),
      L({ sectionId: O, type: 'exercice', cle: '6gen63' }),
      L({ sectionId: O, type: 'exercice', cle: '6gen143' }),
      L({ sectionId: I, type: 'vraiFaux', cle: 'identificationConiques' }),
      L({ sectionId: E, type: 'vraiFaux', cle: 'equationDepuisCaracteristiques' }),
      L({ sectionId: E, type: 'vraiFaux', cle: 'excentriciteReduction' }),
      L({ sectionId: T, type: 'vraiFaux', cle: 'tangentesConique' }),
      L({ sectionId: O, type: 'vraiFaux', cle: 'proprietesOptiquesConiques' }),
      L({ sectionId: I, type: 'demonstration', nombre: 2 }),
      L({ sectionId: E, type: 'formule', nombre: 2 }),
      L({ sectionId: T, type: 'comprehension', nombre: 2 }),
      L({ sectionId: A, type: 'exercice', cle: '6gen60' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen58'), [`${P3}×1`], 'plan : 6gen58 → l\'hyperbole (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen58')?.parVariante, { A: 1 }, 'plan : 6gen58, variantes choisies gardées')
  egal(ou('exercice', '6gen132'), [`${P3}×1`], 'plan : 6gen132 → l\'hyperbole')
  egal(ou('exercice', '6gen137'), [`${P3}×1`], 'plan : 6gen137 → l\'hyperbole')
  egal(ou('exercice', '6gen59'), [`${P4}×1`], 'plan : 6gen59 → caractéristiques communes')
  egal(ou('exercice', '6gen134'), [`${P5}×1`], 'plan : 6gen134 → réduire')
  egal(ou('exercice', '6gen135'), [`${P4}×1`], 'plan : 6gen135 → caractéristiques communes')
  egal(ou('exercice', '6gen62'), [`${P9}×1`], 'plan : 6gen62 → pente ou point donné')
  egal(ou('exercice', '6gen138'), [`${P8}×1`], 'plan : 6gen138 → tangente en un point')
  egal(ou('exercice', '6gen139'), [`${P9}×1`], 'plan : 6gen139 → pente ou point donné')
  egal(ou('exercice', '6gen63'), [`${P10}×1`], 'plan : 6gen63 → propriétés optiques')
  egal(ou('exercice', '6gen143'), [`${P10}×1`], 'plan : 6gen143 → propriétés optiques')
  egal(ou('exercice', '6gen60'), [`${A}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'identificationConiques'), [`${P3}×1`], 'plan : vrai/faux « identifier » → l\'hyperbole')
  egal(ou('vraiFaux', 'equationDepuisCaracteristiques'), [`${P4}×1`], 'plan : vrai/faux « équation depuis les éléments » → caractéristiques communes')
  egal(ou('vraiFaux', 'excentriciteReduction'), [`${P4}×1`], 'plan : vrai/faux « excentricité et réduction » → caractéristiques communes')
  egal(ou('vraiFaux', 'tangentesConique'), [`${P9}×1`], 'plan : vrai/faux « tangentes » → pente ou point donné')
  egal(ou('vraiFaux', 'proprietesOptiquesConiques'), [`${P10}×1`], 'plan : vrai/faux « optique » → propriétés optiques')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[I] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[I].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » de « identifier » retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: I, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${I}/blocks/39/text`), `s:${P2}/blocks/9/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${E}/blocks/apres/26/0`), `s:${P5}/blocks/apres/4/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${I}/cartes/3/question`), `s:${P3}/cartes/1/question`, 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${O}/blocks/9/text`), `s:${P10}/blocks/10/text`, 'correction : point renommé, bloc après la démonstration ajoutée')
  egal(cc.traduireCibleCorrection(apres, `s:${A}/blocks/2/text`), `s:${A}/blocks/2/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
