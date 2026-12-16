// Vérification du redécoupage du 6e (6h) « Lieux géométriques » (16/12/2026, 6 → 10 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-combinatoire.mjs`, pour DEUX anciens points
// éclatés : `points-droites-remarquables` (→ 4 points, principal `triangle-coordonnees`) et `cercles` (→ 2 points,
// principal `equation-cercle`) ; `methode-generale-demonstration`, `lieux-elimination`, `methode-generatrices` et
// `lieu-parametrique` gardent leur id (renvois retouchés, blocs et cartes ajoutés à la FIN).
//
//   node scripts/verif-revision-points/purs-lieux-geometriques.mjs [commit-de-reference]   (défaut : a9bfe76d, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'a9bfe76d'
const SLUG = 'lieux-geometriques'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const P = 'points-droites-remarquables'
const C = 'cercles'
const M = 'methode-generale-demonstration'
const L = 'lieux-elimination'
const G = 'methode-generatrices'
const LP = 'lieu-parametrique'
const ANCIENS = {
  [P]: { principal: 'triangle-coordonnees', heritiers: ['choisir-repere', 'caracteriser-droite', 'problemes-droite', 'triangle-coordonnees'] },
  [C]: { principal: 'equation-cercle', heritiers: ['equation-cercle', 'tangentes-cercle'] },
}
const POINTS_APRES = ['choisir-repere', 'caracteriser-droite', 'problemes-droite', 'triangle-coordonnees', 'equation-cercle', 'tangentes-cercle', M, L, G, LP]
// Points qui gardent leur id : nouvelle `partie` (ou la même), blocs et cartes ajoutés à la FIN.
const GARDES = {
  [M]: { partie: 'Démontrer et traduire', ajout: 2, cartes: 1 },
  [L]: { partie: 'Démontrer et traduire', ajout: 4, cartes: 1 },
  [G]: { partie: 'Lieux en mouvement : un paramètre à éliminer', ajout: 3, cartes: 1 },
  [LP]: { partie: 'Lieux en mouvement : un paramètre à éliminer', ajout: 3, cartes: 0 },
}

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${P}:3`, 'distance d\'un point à une droite : « démontrée au point [[#problemes-droite]] » (au lieu de « plus bas »)'],
  [`${P}:29`, 'cercle inscrit : « (point [[#equation-cercle]]) »'],
  [`${C}:1`, 'introduction des cercles : « Les tangentes viennent au point [[#tangentes-cercle]] »'],
  [`${C}:7`, 'cercle par 3 points : médiatrices « (point [[#triangle-coordonnees]]) »'],
  [`${C}:12`, '2 points et un rayon : médiatrice « (point [[#triangle-coordonnees]]) »'],
  [`${C}:28`, 'incentre : « théorème de la bissectrice (point [[#triangle-coordonnees]]) »'],
  [`${M}:1`, '« Au point [[#triangle-coordonnees]], tu as déjà démontré… »'],
  [`${M}:10`, 'médiane du triangle rectangle : cercle circonscrit « (point [[#triangle-coordonnees]]) »'],
  [`${L}:6`, '« la médiatrice au point [[#triangle-coordonnees]] »'],
  [`${L}:33`, 'bissectrices : « distance d\'un point à une droite (point [[#problemes-droite]]) »'],
  [`${LP}:0`, 'titre de la vidéo : « suite de la vidéo sur la méthode des génératrices » (au lieu de « section 5 »)'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'choisir-repere:1', 'choisir-repere:2', 'choisir-repere:6', 'choisir-repere:7', 'choisir-repere:9',
  'caracteriser-droite:1', 'caracteriser-droite:10', 'caracteriser-droite:13', 'caracteriser-droite:16',
  'problemes-droite:0', 'problemes-droite:9', 'problemes-droite:10', 'problemes-droite:11',
  'equation-cercle:3', 'equation-cercle:10',
  'tangentes-cercle:0', 'tangentes-cercle:11', 'tangentes-cercle:12',
  `${M}:14`, `${M}:15`,
  `${L}:50`, `${L}:51`, `${L}:52`, `${L}:53`,
  `${G}:29`, `${G}:30`, `${G}:31`,
  `${LP}:14`, `${LP}:15`, `${LP}:16`,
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
  egal(idsAvant, [P, C, M, L, G, LP], 'points d\'avant (6)')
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
  const compAvant = Object.keys(ANCIENS).flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q)))
  const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des deux anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, M), M, 'point gardé')
  egal(cp.blocActuel(apres, P, 0), { section: 'choisir-repere', rang: 0 }, 'vidéo 1/2 → choisir un repère')
  egal(cp.blocActuel(apres, P, 4), { section: 'choisir-repere', rang: 3 }, 'repère affine ou orthonormé → choisir un repère')
  egal(cp.blocActuel(apres, P, 16), { section: 'caracteriser-droite', rang: 11 }, 'pente, parallélisme, angle → la droite')
  egal(cp.blocActuel(apres, P, 20), { section: 'problemes-droite', rang: 1 }, 'distance d\'un point à une droite → problèmes sur les droites')
  egal(cp.blocActuel(apres, P, 27), { section: 'problemes-droite', rang: 8 }, 'boîte à outils → problèmes sur les droites')
  egal(cp.blocActuel(apres, P, 37), { section: 'triangle-coordonnees', rang: 11 }, 'droite d\'Euler → le triangle')
  egal(cp.blocActuel(apres, P, 73), { section: 'triangle-coordonnees', rang: 47 }, 'carte 6gen54 → le triangle')
  egal(cp.blocActuel(apres, C, 6), { section: 'equation-cercle', rang: 7 }, 'cercle par 3 points → le cercle')
  egal(cp.blocActuel(apres, C, 26), { section: 'equation-cercle', rang: 28 }, 'cercle inscrit → le cercle')
  egal(cp.blocActuel(apres, C, 33), { section: 'tangentes-cercle', rang: 3 }, 'tangentes depuis un point → tangentes')
  egal(cp.blocActuel(apres, C, 45), { section: 'tangentes-cercle', rang: 15 }, 'carte 6gen126 → tangentes')
  egal(cp.blocActuel(apres, C, 46), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, L, 25), { section: L, rang: 25 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${P}:titre`), 'triangle-coordonnees:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${C}:essentiel`), 'equation-cercle:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${C}:36~2`), 'tangentes-cercle:6~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${P}:carte2`), 'problemes-droite:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${G}:9`), `${G}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [P, G], derniere: C }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[P].heritiers, G].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'equation-cercle', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${P}:2`]: 'su', [`${P}:3`]: 'revoir', [`${C}:1`]: 'su', [`${L}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['problemes-droite:0'], cartes['triangle-coordonnees:2'], cartes['equation-cercle:1'], cartes[`${L}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: P, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'triangle-coordonnees', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(P)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 22, k: kind(P, 22) }, { i: 61, k: kind(P, 61) }] } }, s: [cleDe(P)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, P, 22)
  const pB = cp.blocActuel(apres, P, 61)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 22 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 61 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[P].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[P].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: C, reponse: 'exemple', bloc: 36, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['tangentes-cercle', 6], 'signalement (tangentes depuis un point) → tangentes, rang 6')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: P, reponse: 'mot', bloc: null }).section, 'triangle-coordonnees', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${C}`, `${SLUG}#${L}`]), [...ANCIENS[C].heritiers, L].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${P}`]), ANCIENS[P].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [C], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[C].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${P}:22`, [{ t: 1 }]], [`d:${C}:titre`, [{ t: 2 }]], [`d:${G}:9`, [{ t: 3 }]]], blanches: { [`${P}:22`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pA.section}:${pA.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pA.section}:${pA.rang}`, 'd:equation-cercle:titre', `d:${G}:9`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [P, L] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[P].heritiers, L], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [C, L]), [...ANCIENS[C].heritiers, L], 'carnet : point entier → héritiers')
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
  const r = op.reglageTraduit({ ordre: [C, P, M, L, G, LP], masques: [L] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[C].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (cercles en tête)')
  egal(r.ordre.slice(2, 6), ANCIENS[P].heritiers, 'ordre des points : puis les héritiers des points remarquables')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 10 points, chacun une fois')
  egal(r.masques, [L], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [C] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[C].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: P, type: 'exercice', cle: '6gen54', parVariante: { A: 1 } }),
      Lg({ sectionId: P, type: 'exercice', cle: '6gen124' }),
      Lg({ sectionId: C, type: 'exercice', cle: '6gen55' }),
      Lg({ sectionId: C, type: 'exercice', cle: '6gen125' }),
      Lg({ sectionId: C, type: 'exercice', cle: '6gen126' }),
      Lg({ sectionId: P, type: 'vraiFaux', cle: 'pointsDroitesRemarquablesTriangle' }),
      Lg({ sectionId: C, type: 'vraiFaux', cle: 'cercles' }),
      Lg({ sectionId: P, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: C, type: 'formule', nombre: 2 }),
      Lg({ sectionId: P, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: L, type: 'exercice', cle: '6gen56' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen54'), ['triangle-coordonnees×1'], 'plan : 6gen54 → le triangle (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen54')?.parVariante, { A: 1 }, 'plan : 6gen54, variantes choisies gardées')
  egal(ou('exercice', '6gen124'), ['triangle-coordonnees×1'], 'plan : 6gen124 → le triangle')
  egal(ou('exercice', '6gen55'), ['equation-cercle×1'], 'plan : 6gen55 → le cercle')
  egal(ou('exercice', '6gen125'), ['equation-cercle×1'], 'plan : 6gen125 → le cercle')
  egal(ou('exercice', '6gen126'), ['tangentes-cercle×1'], 'plan : 6gen126 → tangentes')
  egal(ou('exercice', '6gen56'), [`${L}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'pointsDroitesRemarquablesTriangle'), ['triangle-coordonnees×1'], 'plan : vrai/faux « points et droites remarquables » → le triangle')
  egal(ou('vraiFaux', 'cercles'), ['equation-cercle×1'], 'plan : vrai/faux « cercles » → le cercle')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[C] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[C].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » des cercles retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: C, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${P}/blocks/22/formula`), `s:${pA.section}/blocks/${pA.rang}/formula`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${C}/blocks/apres/36/0`), 's:tangentes-cercle/blocks/apres/6/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${P}/cartes/3/question`), 's:triangle-coordonnees/cartes/2/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${L}/blocks/3/text`), `s:${L}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
