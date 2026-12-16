// Vérification du redécoupage du 6e (6h) « Analyse combinatoire » (16/12/2026, 6 → 14 points), sur le mécanisme
// générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »). Même méthode que `purs-integrales.mjs`, pour TROIS
// anciens points éclatés : `denombrementfondamental` (→ 7 points), `denombrementcombine` (→ 3 points) et `binomenewton`
// (→ 2 points) ; `denombrementproblemes`, `probabilitehypergeometrique` et `binomialesequence` gardent leur id (renvois
// retouchés, un exemple ajouté à la FIN du point 13).
//
//   node scripts/verif-revision-points/purs-combinatoire.mjs [commit-de-reference]   (défaut : 6fa1d292, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '6fa1d292'
const SLUG = 'analyse-combinatoire'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const F = 'denombrementfondamental'
const C = 'denombrementcombine'
const B = 'binomenewton'
const PB = 'denombrementproblemes'
const HG = 'probabilitehypergeometrique'
const BI = 'binomialesequence'
const ANCIENS = {
  [F]: { principal: 'denombrer-groupements', heritiers: ['denombrer-groupements', 'arrangements-simples', 'arrangements-repetition', 'permutations-simples', 'combinaisons-simples', 'combinaisons-repetition', 'choisir-groupement'] },
  [C]: { principal: 'permutations-repetition', heritiers: ['permutations-repetition', 'combinaisons-repetition', 'denombrements-combines'] },
  [B]: { principal: 'binome-newton', heritiers: ['triangle-de-pascal', 'binome-newton'] },
}
const POINTS_APRES = ['denombrer-groupements', 'arrangements-simples', 'arrangements-repetition', 'permutations-simples', 'permutations-repetition', 'combinaisons-simples', 'combinaisons-repetition', 'choisir-groupement', 'denombrements-combines', 'triangle-de-pascal', 'binome-newton', PB, HG, BI]
// Points qui gardent leur id : nouvelle `partie`, blocs ajoutés à la FIN (un exemple « au moins une, au plus une » au point 13).
const GARDES = {
  [PB]: { partie: 'Triangle de Pascal, binôme et problèmes', ajout: 0 },
  [HG]: { partie: 'Des comptages aux probabilités', ajout: 1 },
  [BI]: { partie: 'Des comptages aux probabilités', ajout: 0 },
}

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${F}:5`, 'notation n, p, k : « termes du binôme (point [[#binome-newton]]) »'],
  [`${F}:16`, 'tableau des groupements : renvoi aux points des 6 groupements (le tableau ne vient plus « avant la suite »)'],
  [`${F}:56`, 'Γ : « le dernier des 6 types de groupement (tableau du point [[#choisir-groupement]]) »'],
  [`${C}:22`, 'ADN : « arrangement avec répétition (point [[#arrangements-repetition]]) »'],
  [`${C}:34`, 'dominos : « une combinaison avec répétition, vue plus haut dans ce point »'],
  [`${B}:10`, 'triangle : « Au point [[#binome-newton]], k numérote les termes »'],
  [`${B}:13`, '« Retour au § 1 » : « Au point [[#combinaisons-repetition]] », « (point [[#combinaisons-repetition]]) »'],
  [`${B}:21`, '2ⁿ parties : « Le binôme en donne une autre preuve (point [[#binome-newton]]) »'],
  [`${HG}:16`, 'séquence exacte : « arrangements du point [[#arrangements-simples]] »'],
  [`${BI}:14`, 'somme des P(X = k) : « point [[#binome-newton]] » (deux renvois)'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'denombrer-groupements:1', 'denombrer-groupements:2', 'denombrer-groupements:3', 'denombrer-groupements:4', 'denombrer-groupements:8',
  'arrangements-simples:1', 'arrangements-simples:4',
  'arrangements-repetition:0', 'arrangements-repetition:4',
  'permutations-simples:5',
  'permutations-repetition:1', 'permutations-repetition:13',
  'combinaisons-simples:2', 'combinaisons-simples:9', 'combinaisons-simples:20',
  'combinaisons-repetition:2',
  'choisir-groupement:0', 'choisir-groupement:9', 'choisir-groupement:10', 'choisir-groupement:11', 'choisir-groupement:12',
  'denombrements-combines:1',
  'triangle-de-pascal:0', 'triangle-de-pascal:3', 'triangle-de-pascal:4', 'triangle-de-pascal:22', 'triangle-de-pascal:23', 'triangle-de-pascal:24', 'triangle-de-pascal:26',
  'binome-newton:2', 'binome-newton:6', 'binome-newton:10',
  `${HG}:26`,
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
  egal(idsAvant, [F, C, B, PB, HG, BI], 'points d\'avant (6)')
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
      // Liens vers un AUTRE chapitre redécoupé depuis (6e 6h « Variables aléatoires », 16/12/2026) : suivis vers l'héritier.
      const suiviVA = (j) => j.replaceAll('variables-aleatoires#bernoulli-binomiale', 'variables-aleatoires#loibinomiale').replaceAll('variables-aleatoires#courbe-de-gauss', 'variables-aleatoires#loinormale')
      if (suiviVA(JSON.stringify(nouveau)) === JSON.stringify(b)) {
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
      const { ajout, partie } = GARDES[s.id]
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'cartes', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : nouvelle partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length)) verifier(b.kind === 'historique' || b.kind === 'exemple' || (b.kind === 'exempleLibre' && /^Démonstration/.test(b.label ?? '')), `${s.id} : ajout de fin = encart, exemple ou démonstration (${b.kind})`)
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
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des trois anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, PB), PB, 'point gardé')
  egal(cp.blocActuel(apres, F, 0), { section: 'denombrer-groupements', rang: 0 }, 'vidéo 1/3 → dénombrer')
  egal(cp.blocActuel(apres, F, 24), { section: 'denombrer-groupements', rang: 9 }, 'chiffres tous différents → dénombrer')
  egal(cp.blocActuel(apres, F, 64), { section: 'denombrer-groupements', rang: 16 }, 'carte 6gen43 → dénombrer')
  egal(cp.blocActuel(apres, F, 6), { section: 'arrangements-simples', rang: 2 }, 'définition de Aₙᵖ → arrangements simples')
  egal(cp.blocActuel(apres, F, 33), { section: 'arrangements-repetition', rang: 5 }, '1, 2, 5, 7, 8, 9 → arrangements avec répétitions')
  egal(cp.blocActuel(apres, F, 48), { section: 'permutations-simples', rang: 6 }, 'permutations circulaires → permutations simples')
  egal(cp.blocActuel(apres, F, 21), { section: 'combinaisons-simples', rang: 6 }, 'étagère ou sac → combinaisons simples')
  egal(cp.blocActuel(apres, F, 14), { section: 'choisir-groupement', rang: 3 }, 'méthode des 3 questions → reconnaître le groupement')
  egal(cp.blocActuel(apres, F, 57), { section: 'combinaisons-repetition', rang: 3 }, 'groupes de 3 lettres parmi 5 → combinaisons avec répétitions')
  egal(cp.blocActuel(apres, F, 67), { section: 'combinaisons-repetition', rang: 18 }, 'carte 6gen104 → combinaisons avec répétitions')
  egal(cp.blocActuel(apres, C, 13), { section: 'permutations-repetition', rang: 14 }, 'MISSISSIPPI → permutations avec répétitions')
  egal(cp.blocActuel(apres, C, 35), { section: 'combinaisons-repetition', rang: 11 }, 'dominos → combinaisons avec répétitions')
  egal(cp.blocActuel(apres, C, 48), { section: 'denombrements-combines', rang: 18 }, 'au moins une femme → dénombrements combinés')
  egal(cp.blocActuel(apres, B, 26), { section: 'triangle-de-pascal', rang: 20 }, 'chemins de A à B → triangle de Pascal')
  egal(cp.blocActuel(apres, B, 20), { section: 'binome-newton', rang: 11 }, 'somme 2ⁿ par le binôme → binôme')
  egal(cp.blocActuel(apres, B, 30), { section: 'binome-newton', rang: 14 }, 'terme en x² → binôme')
  egal(cp.blocActuel(apres, B, 41), { section: 'triangle-de-pascal', rang: 25 }, 'carte 6gen102 → triangle de Pascal')
  egal(cp.blocActuel(apres, B, 43), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, HG, 25), { section: HG, rang: 25 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${F}:titre`), 'denombrer-groupements:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${C}:essentiel`), 'permutations-repetition:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${B}:30~2`), 'binome-newton:14~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${F}:carte2`), 'combinaisons-repetition:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${PB}:9`), `${PB}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [F, PB], derniere: C }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[F].heritiers, PB].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'permutations-repetition', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${F}:3`]: 'su', [`${C}:3`]: 'revoir', [`${B}:0`]: 'su', [`${PB}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['combinaisons-simples:1'], cartes['combinaisons-repetition:1'], cartes['binome-newton:0'], cartes[`${PB}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: B, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'binome-newton', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(F)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 21, k: kind(F, 21) }, { i: 57, k: kind(F, 57) }] } }, s: [cleDe(F)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, F, 21)
  const pB = cp.blocActuel(apres, F, 57)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 21 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 57 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[F].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[F].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: F, reponse: 'exemple', bloc: 33, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['arrangements-repetition', 5], 'signalement (1, 2, 5, 7, 8, 9) → arrangements avec répétitions, rang 5')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: B, reponse: 'mot', bloc: null }).section, 'binome-newton', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${C}`, `${SLUG}#${PB}`]), [...ANCIENS[C].heritiers, PB].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${B}`]), ANCIENS[B].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [B], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[B].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${F}:21`, [{ t: 1 }]], [`d:${C}:titre`, [{ t: 2 }]], [`d:${PB}:9`, [{ t: 3 }]]], blanches: { [`${F}:21`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['combinaisons-simples:6'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:combinaisons-simples:6', 'd:permutations-repetition:titre', `d:${PB}:9`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [F, PB] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[F].heritiers, PB], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [B, PB]), [...ANCIENS[B].heritiers, PB], 'carnet : point entier → héritiers')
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
  const r = op.reglageTraduit({ ordre: [B, F, C, PB, HG, BI], masques: [PB] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[B].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (binôme en tête)')
  egal(r.ordre.slice(2, 9), ANCIENS[F].heritiers, 'ordre des points : puis les héritiers du dénombrement fondamental')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 14 points, chacun une fois')
  egal(r.masques, [PB], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [B] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[B].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: F, type: 'exercice', cle: '6gen43', parVariante: { A_total: 1 } }),
      L({ sectionId: F, type: 'exercice', cle: '6gen100' }),
      L({ sectionId: F, type: 'exercice', cle: '6gen101' }),
      L({ sectionId: F, type: 'exercice', cle: '6gen104' }),
      L({ sectionId: C, type: 'exercice', cle: '6gen44' }),
      L({ sectionId: C, type: 'exercice', cle: '6gen103' }),
      L({ sectionId: C, type: 'exercice', cle: '6gen105' }),
      L({ sectionId: B, type: 'exercice', cle: '6gen45' }),
      L({ sectionId: B, type: 'exercice', cle: '6gen102' }),
      L({ sectionId: B, type: 'exercice', cle: '6gen107' }),
      L({ sectionId: F, type: 'vraiFaux', cle: 'denombrementFondamental' }),
      L({ sectionId: C, type: 'vraiFaux', cle: 'denombrementCombine' }),
      L({ sectionId: B, type: 'vraiFaux', cle: 'binomeNewton' }),
      L({ sectionId: F, type: 'demonstration', nombre: 2 }),
      L({ sectionId: B, type: 'formule', nombre: 2 }),
      L({ sectionId: C, type: 'comprehension', nombre: 2 }),
      L({ sectionId: PB, type: 'exercice', cle: '6gen46' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen43'), ['denombrer-groupements×1'], 'plan : 6gen43 → dénombrer (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen43')?.parVariante, { A_total: 1 }, 'plan : 6gen43, variantes choisies gardées')
  egal(ou('exercice', '6gen100'), ['choisir-groupement×1'], 'plan : 6gen100 → reconnaître le groupement')
  egal(ou('exercice', '6gen101'), ['combinaisons-simples×1'], 'plan : 6gen101 → combinaisons simples')
  egal(ou('exercice', '6gen104'), ['combinaisons-repetition×1'], 'plan : 6gen104 → combinaisons avec répétitions')
  egal(ou('exercice', '6gen44'), ['denombrements-combines×1'], 'plan : 6gen44 → dénombrements combinés')
  egal(ou('exercice', '6gen103'), ['permutations-repetition×1'], 'plan : 6gen103 → permutations avec répétitions')
  egal(ou('exercice', '6gen105'), ['denombrements-combines×1'], 'plan : 6gen105 → dénombrements combinés')
  egal(ou('exercice', '6gen45'), ['binome-newton×1'], 'plan : 6gen45 → binôme')
  egal(ou('exercice', '6gen102'), ['triangle-de-pascal×1'], 'plan : 6gen102 → triangle de Pascal')
  egal(ou('exercice', '6gen107'), ['binome-newton×1'], 'plan : 6gen107 → binôme')
  egal(ou('exercice', '6gen46'), [`${PB}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'denombrementFondamental'), ['denombrer-groupements×1'], 'plan : vrai/faux « dénombrement fondamental » → dénombrer')
  egal(ou('vraiFaux', 'denombrementCombine'), ['denombrements-combines×1'], 'plan : vrai/faux « dénombrement combiné » → dénombrements combinés')
  egal(ou('vraiFaux', 'binomeNewton'), ['binome-newton×1'], 'plan : vrai/faux « binôme » → binôme')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[F] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[F].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » du dénombrement fondamental retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: F, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${F}/blocks/33/text`), 's:arrangements-repetition/blocks/5/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${B}/blocks/apres/26/0`), 's:triangle-de-pascal/blocks/apres/20/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${F}/cartes/3/question`), 's:combinaisons-simples/cartes/1/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${PB}/blocks/3/text`), `s:${PB}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
