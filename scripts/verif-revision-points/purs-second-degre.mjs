// Vérification du redécoupage du 4e « La fonction du second degré » (17/12/2026, 4 → 14 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-exponentielles.mjs`, pour TROIS anciens points
// éclatés : `etudier` (→ 7 points, principal `allure-parabole`), `transformer` (→ 4 points, principal `translations`) et
// `utiliser` (→ 2 points, principal `modeliser`) ; `revision` garde son id (renvois retouchés).
//
//   node scripts/verif-revision-points/purs-second-degre.mjs [commit-de-reference]   (défaut : 77311a24, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '77311a24'
const SLUG = 'fonction-second-degre'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const ET = 'etudier'
const TR = 'transformer'
const UT = 'utiliser'
const RV = 'revision'
const P1 = 'allure-parabole'
const P2 = 'lire-coefficients'
const P3 = 'tableau-valeurs'
const P4 = 'sommet-axe'
const P5 = 'domaine-image'
const P6 = 'zeros'
const P7 = 'signes-variations'
const P8 = 'translations'
const P9 = 'etirement-symetrie'
const P10 = 'forme-canonique'
const P11 = 'trois-ecritures'
const P12 = 'modeliser'
const P13 = 'optimum'
const ANCIENS = {
  [ET]: { principal: P1, heritiers: [P1, P2, P3, P4, P5, P6, P7] },
  [TR]: { principal: P8, heritiers: [P8, P9, P10, P11] },
  [UT]: { principal: P12, heritiers: [P12, P13] },
}
const POINTS_APRES = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, RV]
// Point qui garde son id : même `partie`, aucun bloc ajouté (renvois retouchés à leur rang).
const GARDES = {
  [RV]: { partie: "S'en servir, puis réviser", ajout: 0, cartes: 0 },
}
// Dans chaque héritier, les blocs d'un ancien point gardent leur ordre d'avant (la vidéo 2/2, etudier:1, ouvre le point 5).
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${ET}:23`, 'ballon lancé : « (point [[#optimum]]) » (au lieu de « [[#utiliser]] »)'],
  [`${ET}:32`, 'application directe : « avec la forme canonique (point [[#forme-canonique]]) » (au lieu de « plus loin dans ce chapitre »)'],
  [`${TR}:29`, 'démonstration de la forme canonique : « la formule du point [[#sommet-axe]] »'],
  [`${TR}:30`, 'règle de l\'image « vue au point [[#domaine-image]] »'],
  [`${UT}:11`, 'cas 1 : « (l’enclos du point [[#modeliser]]) » (au lieu de « ci-dessus »)'],
  [`${RV}:1`, 'présentation du quiz : thèmes par points (plages et listes `[[#…]]`)'],
])
// Liens vers les « Équations et inéquations du second degré », redécoupées après ce chapitre (17/12/2026) : l'ancien
// point `resoudre` a pour héritier, ici, `formule-discriminant` (résoudre h(t) = 0). Ramenés à l'ancien id avant de comparer.
const versAvantEq = (t) => t.replace(/equations-inequations-second-degre#formule-discriminant(?![a-z0-9-])/g, 'equations-inequations-second-degre#resoudre')
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [`${P1}:9`, `${P1}:10`, `${P3}:5`, `${P4}:11`, `${P6}:6`, `${P6}:7`, `${P9}:7`, `${P13}:7`]
// Questions de compréhension nouvelles (aucune).
const COMPREHENSION_NOUVELLES = []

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
  egal(idsAvant, [ET, TR, UT, RV], 'points d\'avant (4)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (14)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 14')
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
      if (versAvantEq(JSON.stringify(nouveau)) === JSON.stringify(b)) {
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
  // Aucun id nouveau ne reprend un ancien id ; ids distincts deux à deux.
  for (const id of POINTS_APRES) verifier(id === RV || !Object.keys(ANCIENS).includes(id), `id ${id} : pas un ancien id`)
  egal(new Set(POINTS_APRES).size, POINTS_APRES.length, 'ids distincts')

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
  egal(cp.pointActuel(apres, RV), RV, 'point gardé')
  egal(cp.blocActuel(apres, ET, 0), { section: P1, rang: 0 }, 'vidéo 1/2 (allure, sommet) → allure')
  egal(cp.blocActuel(apres, ET, 1), { section: P5, rang: 0 }, 'vidéo 2/2 (domaine, image, zéros…) → domaine et image')
  egal(cp.blocActuel(apres, ET, 5), { section: P1, rang: 4 }, 'atelier de Galilée → allure')
  egal(cp.blocActuel(apres, ET, 12), { section: P2, rang: 2 }, 'exemple « lire a, b, c » → lire a, b et c')
  egal(cp.blocActuel(apres, ET, 14), { section: P2, rang: 4 }, 'carte gen123 → lire a, b et c')
  egal(cp.blocActuel(apres, ET, 18), { section: P3, rang: 3 }, 'exemple du tableau → tableau de valeurs')
  egal(cp.blocActuel(apres, ET, 21), { section: P3, rang: 7 }, 'carte gen124 → tableau de valeurs')
  egal(cp.blocActuel(apres, ET, 29), { section: P4, rang: 7 }, 'démonstration de x_S → sommet')
  egal(cp.blocActuel(apres, ET, 33), { section: P4, rang: 12 }, 'atelier a, b, c → sommet')
  egal(cp.blocActuel(apres, ET, 39), { section: P5, rang: 6 }, 'exemple « cas a > 0 » → domaine et image')
  egal(cp.blocActuel(apres, ET, 44), { section: P6, rang: 4 }, 'zéros par factorisation → zéros')
  egal(cp.blocActuel(apres, ET, 46), { section: P6, rang: 8 }, 'tablette babylonienne → zéros')
  egal(cp.blocActuel(apres, ET, 55), { section: P7, rang: 8 }, 'carte gen7 → signes et variations')
  egal(cp.blocActuel(apres, ET, 56), { section: P7, rang: 9 }, 'distance d\'arrêt → signes et variations')
  egal(cp.blocActuel(apres, TR, 0), { section: P8, rang: 0 }, 'vidéo « Transformer » → translations')
  egal(cp.blocActuel(apres, TR, 13), { section: P9, rang: 5 }, 'astuce « lire a » → étirement')
  egal(cp.blocActuel(apres, TR, 16), { section: P9, rang: 9 }, 'carte gen8 → étirement')
  egal(cp.blocActuel(apres, TR, 25), { section: P10, rang: 8 }, 'exemple a ≠ 1 → forme canonique')
  egal(cp.blocActuel(apres, TR, 42), { section: P10, rang: 16 }, 'carte gen9 → forme canonique')
  egal(cp.blocActuel(apres, TR, 38), { section: P11, rang: 5 }, 'exemple « sommet et un point » → trois écritures')
  egal(cp.blocActuel(apres, TR, 43), { section: P11, rang: 9 }, 'carte gen126 → trois écritures')
  egal(cp.blocActuel(apres, UT, 6), { section: P12, rang: 6 }, 'enclos → modéliser')
  egal(cp.blocActuel(apres, UT, 11), { section: P13, rang: 4 }, 'cas 1 → optimum')
  egal(cp.blocActuel(apres, UT, 16), { section: P13, rang: 10 }, 'carte gen55 → optimum')
  egal(cp.blocActuel(apres, ET, 57), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, RV, 3), { section: RV, rang: 3 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${ET}:titre`), `${P1}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${UT}:essentiel`), `${P12}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${TR}:38~2`), `${P11}:5~2`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${ET}:carte2`), `${P5}:carte0`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${RV}:3`), `${RV}:3`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [ET, RV], derniere: TR }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[ET].heritiers, RV].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, P8, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${ET}:2`]: 'su', [`${ET}:3`]: 'revoir', [`${TR}:3`]: 'su', [`${UT}:1`]: 'revoir', [`${RV}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${P5}:0`], cartes[`${P7}:0`], cartes[`${P11}:0`], cartes[`${P13}:0`], cartes[`${RV}:0`]], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: ET, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, P1, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(ET)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 12, k: kind(ET, 12) }, { i: 50, k: kind(ET, 50) }] } }, s: [cleDe(ET)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, ET, 12)
  const pB = cp.blocActuel(apres, ET, 50)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 12 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 50 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[ET].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[ET].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: TR, reponse: 'exemple', bloc: 25, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], [P10, 8], 'signalement (exemple a ≠ 1) → forme canonique, rang 8')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: UT, reponse: 'mot', bloc: null }).section, P12, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${ET}`, `${SLUG}#${RV}`]), [...ANCIENS[ET].heritiers, RV].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${TR}`]), ANCIENS[TR].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [TR], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[TR].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const pC = cp.blocActuel(apres, ET, 44)
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${ET}:44`, [{ t: 1 }]], [`d:${UT}:titre`, [{ t: 2 }]], [`d:${RV}:3`, [{ t: 3 }]]], blanches: { [`${ET}:44`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pC.section}:${pC.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pC.section}:${pC.rang}`, `d:${P12}:titre`, `d:${RV}:3`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [TR, RV] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[TR].heritiers, RV], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [UT, RV]), [...ANCIENS[UT].heritiers, RV], 'carnet : point entier → héritiers')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${ET}/sommet-et-axe-de-symetrie`]), [`${P4}/sommet-et-axe-de-symetrie`], 'carnet : sous-partie « Sommet et axe de symétrie »')
  egal(carnet.traduireParties(NIVEAU, SLUG, [`${TR}/la-forme-canonique`]), [`${P10}/la-forme-canonique`], 'carnet : sous-partie « La forme canonique » → point 10')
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
  const r = op.reglageTraduit({ ordre: [UT, ET, TR, RV], masques: [RV] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[UT].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (modéliser en tête)')
  egal(r.ordre.slice(2, 9), ANCIENS[ET].heritiers, 'ordre des points : puis les héritiers d\'« étudier »')
  egal(r.ordre.slice(9, 13), ANCIENS[TR].heritiers, 'ordre des points : puis ceux de « transformer »')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 14 points, chacun une fois')
  egal(r.masques, [RV], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [TR] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[TR].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: ET, type: 'exercice', cle: 'gen7', parVariante: { A: 1 } }),
      Lg({ sectionId: ET, type: 'exercice', cle: 'gen123' }),
      Lg({ sectionId: ET, type: 'exercice', cle: 'gen124' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen8' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen9' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen125' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen126' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen128' }),
      Lg({ sectionId: UT, type: 'exercice', cle: 'gen55' }),
      Lg({ sectionId: ET, type: 'vraiFaux', cle: 'coefficientsAllure' }),
      Lg({ sectionId: ET, type: 'vraiFaux', cle: 'lectureGraphique' }),
      Lg({ sectionId: ET, type: 'vraiFaux', cle: 'differencesSecondes' }),
      Lg({ sectionId: ET, type: 'vraiFaux', cle: 'racinesFactorisation' }),
      Lg({ sectionId: ET, type: 'vraiFaux', cle: 'domaineImageTableaux' }),
      Lg({ sectionId: TR, type: 'vraiFaux', cle: 'transformationsGraphiques' }),
      Lg({ sectionId: TR, type: 'vraiFaux', cle: 'formeCanoniqueSommet' }),
      Lg({ sectionId: TR, type: 'vraiFaux', cle: 'completerCarre' }),
      Lg({ sectionId: TR, type: 'vraiFaux', cle: 'troisEcritures' }),
      Lg({ sectionId: UT, type: 'vraiFaux', cle: 'optimisation' }),
      Lg({ sectionId: ET, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: TR, type: 'formule', nombre: 2 }),
      Lg({ sectionId: UT, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: RV, type: 'exercice', cle: 'gen127' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  for (const [cle, sec] of [['gen7', P7], ['gen123', P2], ['gen124', P3], ['gen8', P9], ['gen9', P10], ['gen125', P11], ['gen126', P11], ['gen128', P11], ['gen55', P13]]) egal(ou('exercice', cle), [`${sec}×1`], `plan : ${cle} → ${sec}`)
  egal(lignes.find((l) => l.cle === 'gen7')?.parVariante, { A: 1 }, 'plan : gen7, variantes choisies gardées')
  egal(ou('exercice', 'gen127'), [`${RV}×1`], 'plan : point gardé intact')
  for (const [cle, sec] of [['coefficientsAllure', P1], ['lectureGraphique', P2], ['differencesSecondes', P3], ['racinesFactorisation', P6], ['domaineImageTableaux', P5], ['transformationsGraphiques', P8], ['formeCanoniqueSommet', P10], ['completerCarre', P10], ['troisEcritures', P11], ['optimisation', P13]]) egal(ou('vraiFaux', cle), [`${sec}×1`], `plan : vrai/faux « ${cle} » → ${sec}`)
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[ET] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[ET].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » d\'« étudier » retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: ET, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${ET}/blocks/12/text`), `s:${pA.section}/blocks/${pA.rang}/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${TR}/blocks/apres/25/0`), `s:${P10}/blocks/apres/8/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${ET}/cartes/2/question`), `s:${P5}/cartes/0/question`, 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${RV}/blocks/3/text`), `s:${RV}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
