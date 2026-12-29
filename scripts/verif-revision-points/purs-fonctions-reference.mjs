// Vérification du redécoupage du 4e « Caractéristiques d'une fonction et fonctions de référence » (17/12/2026 : introduction
// + 4 points → 16 points), sur le mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`,
// `.claude/rules/content-authoring.md`, « Redécouper un chapitre : correspondance des anciens points »).
// Particularité : l'INTRODUCTION « Avant de commencer » (21 blocs, pas un point) devient des points ; ses blocs portent
// l'origine « intro:n » et le chapitre n'a plus d'introduction. Deux anciens points éclatés : `lire` (→ domaine, image-zeros,
// variations, resoudre-graphiquement) et `transformer` (→ transformations, forme-canonique, domaine-image-transformee).
// `algebrique` et `revision` gardent leur id et leurs blocs aux mêmes rangs.
//
//   node scripts/verif-revision-points/purs-fonctions-reference.mjs [commit-de-reference]   (défaut : 6da060c6, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant (introduction comprise) est retrouvé à sa place, IDENTIQUE (JSON), sauf
//     les textes retouchés à dessein (`RETOUCHES`, formules `$…$` gardées) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points (introduction comprise), plans d'évaluation, corrections du cours
//     (introduction comprise), signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '6da060c6'
const SLUG = 'caracteristiques-fonctions-reference'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const IN = 'intro'
const LI = 'lire'
const TR = 'transformer'
const ANCIENS = {
  [IN]: { principal: 'six-fonctions', heritiers: ['definition-fonction', 'parite', 'six-fonctions', 'carre-cube', 'racines', 'inverse', 'valeur-absolue'] },
  [LI]: { principal: 'domaine', heritiers: ['domaine', 'image-zeros', 'variations', 'resoudre-graphiquement'] },
  [TR]: { principal: 'transformations', heritiers: ['transformations', 'forme-canonique', 'domaine-image-transformee'] },
}
const POINTS_APRES = ['definition-fonction', 'domaine', 'image-zeros', 'parite', 'variations', 'resoudre-graphiquement', 'six-fonctions', 'carre-cube', 'racines', 'inverse', 'valeur-absolue', 'algebrique', 'transformations', 'forme-canonique', 'domaine-image-transformee', 'revision']
const P3 = 'Calculer, transformer, réviser'
const GARDES = {
  algebrique: { partie: P3, ajout: 0, cartes: 0 },
  revision: { partie: P3, ajout: 0, cartes: 0 },
}
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (formules identiques).
const RETOUCHES = new Map([
  ['intro:0', 'titre de la vidéo 1/2 sans « Avant de commencer » (l\'introduction n\'existe plus)'],
  ['intro:1', 'titre de la vidéo 2/2 sans « Avant de commencer »'],
  ['intro:7', 'intuition « miroir ou demi-tour » : « les deux courbes ci-dessous » (figure nouvelle du point Parité) au lieu des 6 courbes'],
  ['lire:1', 'courbe composite « de formes différentes » (les familles viennent maintenant après ce point)'],
  ['revision:2', 'piège de monotonie « vu au point [[#inverse]] » au lieu de « au début de ce chapitre »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
// Vidéos du professeur (playlist, 29/12/2026, une par point) : une vidéo d'avant est remplacée À SA PLACE ; un point qui n'en
// avait pas reçoit la sienne À LA FIN de ses blocs (aucun rang ne bouge) ; une 2e vidéo issue d'un ancien point est gardée.
const VIDEOS_AJOUTEES = ['definition-fonction', 'image-zeros', 'parite', 'variations', 'resoudre-graphiquement', 'carre-cube', 'racines', 'inverse', 'valeur-absolue', 'forme-canonique', 'domaine-image-transformee']
const NOUVEAUX = [
  'definition-fonction:0', 'definition-fonction:2',
  'domaine:2', 'domaine:7',
  'image-zeros:1', 'image-zeros:2',
  'parite:1', 'parite:2', 'parite:3', 'parite:4',
  'variations:1', 'variations:4',
  'resoudre-graphiquement:8',
  'carre-cube:4', 'carre-cube:5', 'carre-cube:6',
  'racines:2', 'racines:4', 'racines:5',
  'inverse:2', 'inverse:5', 'inverse:6',
  'valeur-absolue:0', 'valeur-absolue:2', 'valeur-absolue:3', 'valeur-absolue:4',
  'transformations:6', 'transformations:7', 'transformations:8',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 9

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
// « La fonction du second degré » a été redécoupée en parallèle (fusion de 75dfdaf6) : son ancien point « transformer »
// est devenu « translations », et ses liens dans ce chapitre ont suivi. On les ramène à l'ancienne cible avant de comparer.
const versAvantSD = (texte) =>
  texte
    .replaceAll('4e/fonction-second-degre#translations', '4e/fonction-second-degre#transformer')
    // « Équations et inéquations du second degré », redécoupée elle aussi : son ancien point « resoudre » a pour héritier
    // principal « formule-discriminant » (lien `utilise` du point gardé « algebrique », suivi par l'agent qui la redécoupe).
    .replaceAll('4e/equations-inequations-second-degre#formule-discriminant', '4e/equations-inequations-second-degre#resoudre')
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
  // L'ancienne introduction, lue comme un ancien point « intro » (sans carte).
  const introAvant = { id: IN, blocks: avant.intro.blocks, cartes: [] }
  const anciensPoints = [introAvant, ...avant.sections]
  const sectionAvant = (id) => anciensPoints.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, [LI, 'algebrique', TR, 'revision'], 'points d\'avant (4) + introduction')
  egal(avant.intro.blocks.length, 21, 'introduction d\'avant : 21 blocs')
  egal(apres.intro, undefined, 'le chapitre n\'a plus d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (16)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 16')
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
      if (b.kind === 'video' && nouveau.kind === 'video' && /^[\w-]{11}$/.test(nouveau.youtubeId ?? '')) {
        identiques++
        if (RETOUCHES.has(cle)) retouches.push(`${cle} → ${place.section}:${place.rang} (vidéo du professeur)`)
      } else if (versAvantSD(JSON.stringify(nouveau)) === JSON.stringify(b)) {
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
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(JSON.parse(versAvantSD(JSON.stringify(sectionBrute(s.id)[champ] ?? null))), s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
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
    // Chaque exemple d'avant garde son énoncé soigné, dans le point où il est allé.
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
    const compAvant = [LI, TR].flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q)))
    const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    egal(payload.deriveQuestionsComprehension(SLUG, 'algebrique').map((q) => JSON.stringify(q)), payloadAvant.deriveQuestionsComprehension(SLUG, 'algebrique').map((q) => JSON.stringify(q)), 'compréhension du point gardé « algebrique » inchangée')
    egal(QUESTIONS_FORMULES[SLUG].algebrique, formulesAvant[SLUG].algebrique, '« Formule » du point gardé « algebrique » inchangée')
  }
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')
  {
    const exemplesNouveaux = apres.sections.flatMap((s) => s.blocks.filter((b, i) => (b.kind === 'exemple' || b.kind === 'exempleLibre') && s.origineBlocs?.[i] === null))
    egal(exemplesNouveaux.length, EXEMPLES_NOUVEAUX, `${EXEMPLES_NOUVEAUX} exemples nouveaux, chacun avec son énoncé soigné`)
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, 'algebrique'), 'algebrique', 'point gardé « algebrique »')
  egal(cp.blocActuel(apres, IN, 4), { section: 'definition-fonction', rang: 1 }, 'rappel « qu\'est-ce qu\'une fonction ? » → point 1')
  egal(cp.blocActuel(apres, IN, 7), { section: 'parite', rang: 0 }, 'intuition « miroir ou demi-tour » → parité, en tête')
  egal(cp.blocActuel(apres, IN, 13), { section: 'inverse', rang: 1 }, 'courbe de 1/x → point de l\'inverse')
  egal(cp.blocActuel(apres, IN, 20), { section: 'inverse', rang: 4 }, 'atelier de monotonie → point de l\'inverse')
  egal(cp.blocActuel(apres, IN, 21), null, 'rang au-delà de l\'ancienne introduction')
  egal(cp.blocActuel(apres, LI, 0), { section: 'domaine', rang: 0 }, 'vidéo de « lire » → domaine')
  egal(cp.blocActuel(apres, LI, 5), { section: 'image-zeros', rang: 0 }, 'définitions précises → image et zéros')
  egal(cp.blocActuel(apres, LI, 12), { section: 'resoudre-graphiquement', rang: 2 }, 'exemple « résoudre graphiquement » → son point')
  egal(cp.blocActuel(apres, LI, 19), { section: 'variations', rang: 6 }, 'carte gen12 → variations')
  egal(cp.blocActuel(apres, LI, 20), { section: 'resoudre-graphiquement', rang: 9 }, 'carte gen70 → résoudre graphiquement')
  egal(cp.blocActuel(apres, TR, 6), { section: 'transformations', rang: 9 }, 'piège f(2x) → transformations, après les trois blocs nouveaux')
  egal(cp.blocActuel(apres, TR, 16), { section: 'forme-canonique', rang: 0 }, 'sous-titre « forme canonique » → son point, en tête')
  egal(cp.blocActuel(apres, TR, 33), { section: 'domaine-image-transformee', rang: 7 }, 'carte gen72 → domaine et image')
  egal(cp.blocActuel(apres, 'algebrique', 9), { section: 'algebrique', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${LI}:titre`), 'domaine:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${LI}:essentiel`), 'domaine:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${LI}:16~2`), 'resoudre-graphiquement:6~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${TR}:carte3`), 'domaine-image-transformee:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'algebrique:5'), 'algebrique:5', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [LI, 'algebrique'], derniere: TR }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[LI].heritiers, 'algebrique'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'transformations', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${LI}:0`]: 'su', [`${LI}:2`]: 'revoir', [`${LI}:3`]: 'su', [`${TR}:3`]: 'revoir', 'algebrique:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['image-zeros:0'], cartes['domaine:0'], cartes['resoudre-graphiquement:0'], cartes['domaine-image-transformee:0'], cartes['algebrique:1']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['domaine:1'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: LI, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'domaine', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(LI)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 5, k: kind(LI, 5) }, { i: 12, k: kind(LI, 12) }] } }, s: [cleDe(LI)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, LI, 5)
  const pB = cp.blocActuel(apres, LI, 12)
  egal([pA.section, pB.section], ['image-zeros', 'resoudre-graphiquement'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 5 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 12 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[LI].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[LI].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: TR, reponse: 'exemple', bloc: 29, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], ['domaine-image-transformee', 3], 'signalement (suivre le domaine) → domaine et image, rang 3')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: LI, reponse: 'mot', bloc: null }).section, 'domaine', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${TR}`, `${SLUG}#algebrique`]), [...ANCIENS[TR].heritiers, 'algebrique'].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${LI}`]), ANCIENS[LI].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [TR], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[TR].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${LI}:12`, [{ t: 1 }]], [`d:${TR}:titre`, [{ t: 2 }]], ['d:algebrique:3', [{ t: 3 }]], [`d:${TR}:19`, [{ t: 4 }]]], blanches: { [`${LI}:12`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['resoudre-graphiquement:2'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:resoudre-graphiquement:2', 'd:transformations:titre', 'd:algebrique:3', 'd:forme-canonique:3'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [LI, 'algebrique'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[LI].heritiers, 'algebrique'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [LI, 'algebrique']), [...ANCIENS[LI].heritiers, 'algebrique'], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of [LI, TR, 'algebrique']) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${a} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
      if (/résoudre graphiquement/i.test(sp.titre)) egal(t[0].split('/')[0], 'resoudre-graphiquement', 'carnet : « Résoudre graphiquement… » → son point')
      if (/forme canonique/i.test(sp.titre)) egal(t[0].split('/')[0], 'forme-canonique', 'carnet : « De la forme de départ… » → son point')
      if (/ensemble image/i.test(sp.titre)) egal(t[0].split('/')[0], 'domaine-image-transformee', 'carnet : « Domaine et ensemble image… » → son point')
      if (/côté droit/i.test(sp.titre)) egal(t[0], sp.id, 'carnet : sous-partie du point gardé inchangée')
    }
  }

  // Ordre des points du professeur (0023) : l'introduction n'était pas dans l'ordre enregistré.
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['revision', LI, 'algebrique', TR], masques: ['algebrique'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['definition-fonction', 'revision', 'domaine', 'image-zeros', 'parite', 'variations', 'resoudre-graphiquement', 'six-fonctions', 'carre-cube', 'racines', 'inverse', 'valeur-absolue', 'algebrique', 'transformations', 'forme-canonique', 'domaine-image-transformee'], 'ordre des points : héritiers de l\'introduction juste après le point qui les précède dans le site')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 16 points, chacun une fois')
  egal(r.masques, ['algebrique'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [LI] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[LI].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')
  {
    const x = cp.placerHeritiersIntroduction(apres, [TR, 'algebrique'])
    egal(x, ['definition-fonction', 'parite', 'six-fonctions', 'carre-cube', 'racines', 'inverse', 'valeur-absolue', TR, 'algebrique'], 'placement : sans point d\'avant présent, les héritiers de l\'introduction gardent leur ordre du site, en tête')
    const y = cp.placerHeritiersIntroduction({ sections: apres.sections, intro: { title: 't', blocks: [] } }, ['domaine'])
    egal(y, ['domaine'], 'placement : chapitre qui a encore une introduction → rien n\'est ajouté')
  }

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: LI, type: 'exercice', cle: 'gen12', parVariante: { a: 1 } }),
      Lg({ sectionId: LI, type: 'exercice', cle: 'gen70' }),
      Lg({ sectionId: LI, type: 'vraiFaux', cle: 'vocabulaire' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen10' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen11' }),
      Lg({ sectionId: TR, type: 'exercice', cle: 'gen72' }),
      Lg({ sectionId: TR, type: 'vraiFaux', cle: 'transformations' }),
      Lg({ sectionId: TR, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: LI, type: 'formule', nombre: 2 }),
      Lg({ sectionId: LI, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'algebrique', type: 'vraiFaux', cle: 'carreCube' }),
      Lg({ sectionId: 'algebrique', type: 'exercice', cle: 'gen13' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen12'), ['variations×1'], 'plan : gen12 → variations (sa carte)')
  egal(lignes.find((l) => l.cle === 'gen12')?.parVariante, { a: 1 }, 'plan : gen12, variantes choisies gardées')
  egal(ou('exercice', 'gen70'), ['resoudre-graphiquement×1'], 'plan : gen70 → résoudre graphiquement')
  egal(ou('vraiFaux', 'vocabulaire'), ['image-zeros×1'], 'plan : vrai/faux « vocabulaire » → image et zéros')
  egal(ou('exercice', 'gen10'), ['transformations×1'], 'plan : gen10 → transformations')
  egal(ou('exercice', 'gen11'), ['forme-canonique×1'], 'plan : gen11 → forme canonique')
  egal(ou('exercice', 'gen72'), ['domaine-image-transformee×1'], 'plan : gen72 → domaine et image')
  egal(ou('vraiFaux', 'transformations'), ['transformations×1'], 'plan : vrai/faux « transformations » → transformations')
  egal(ou('vraiFaux', 'carreCube'), ['algebrique×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', 'gen13'), ['algebrique×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  for (const a of [LI, TR]) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
  }
  {
    // Démonstrations / exemples choisis un par un : chacun retrouvé dans le point de son bloc.
    const avantTr = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(TR)).filter((q) => q.id)
    const { lignes: ld } = payload.traduireLignesAnciennes([Lg({ sectionId: TR, type: 'demonstration', nombre: avantTr.length, choix: avantTr.map((q) => q.id) })], [apres])
    egal(somme(ld.map((l) => l.choix?.length ?? 0)), avantTr.length, 'plan : démonstrations choisies de « transformer », toutes gardées')
  }

  // Corrections du cours (0018) : anciens points ET ancienne introduction.
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${LI}/blocks/12/blocks/0/text`), 's:resoudre-graphiquement/blocks/2/blocks/0/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${TR}/blocks/apres/5/0`), 's:transformations/blocks/apres/5/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${TR}/cartes/3/question`), 's:domaine-image-transformee/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${LI}/essentiel/0`), 's:domaine/essentiel/0', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/2/text'), 's:six-fonctions/blocks/2/text', 'correction : paragraphe de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/4/items/1'), 's:definition-fonction/blocks/1/items/1', 'correction : rappel de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/apres/13/0'), 's:inverse/blocks/apres/1/0', 'correction : ajout dans l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/apres/-1/0'), 's:six-fonctions/blocks/apres/-1/0', 'correction : ajout au début de l\'introduction → début du principal')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/19/masque'), 's:inverse/blocks/3/masque', 'correction : bloc masqué de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 's:algebrique/blocks/3/text'), 's:algebrique/blocks/3/text', 'correction : point gardé')
  egal(cc.traduireCibleCorrection(avant, 'intro/blocks/2/text'), 'intro/blocks/2/text', 'correction : chapitre qui a encore une introduction → cible inchangée')
  {
    const texte = cc.lireTexte(avant, 'intro/blocks/2/text')
    verifier(typeof texte === 'string' && texte.length > 20, 'correction : texte d\'origine du paragraphe de l\'introduction lu')
    const res = cc.appliquerCorrections(apres, [{ id: 'x', cible: 'intro/blocks/2/text', nature: 'texte', empreinte: cc.empreinteTexte(texte), valeur: 'Texte corrigé.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.appliquees.map((a) => a.cibleReelle), ['s:six-fonctions/blocks/2/text'], 'correction de l\'introduction appliquée à sa nouvelle place')
    egal(res.misesDeCote.length, 0, 'correction de l\'introduction : rien de mis de côté')
    egal(res.chapitre.sections.find((s) => s.id === 'six-fonctions').blocks[2].text, 'Texte corrigé.', 'correction de l\'introduction : texte remplacé')
    const liste = await charger('/src/lib/correctionsCoursListe.ts')
    const lieu = liste.decrireCible(apres, 'intro/blocks/2/text', 'texte')
    verifier(/^Point 7/.test(lieu.titre) && lieu.ancre === '#six-fonctions', `correction de l'introduction décrite à sa place (${lieu.titre}, ${lieu.ancre})`)
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of [LI, TR]) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  verifier(textes.includes(`${NIVEAU}/${SLUG}#transformations]`), 'le lien du 6e (4h) « transformations de la 4e » vise le point des transformations')
  verifier(textes.includes(`${NIVEAU}/${SLUG}#algebrique]`), 'le lien des équations du second degré vise toujours le point gardé « algebrique »')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
