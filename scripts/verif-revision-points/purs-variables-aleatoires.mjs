// Vérification du redécoupage du 6e (6h) « Variables aléatoires et lois de probabilités » (16/12/2026, 8 → 13 points),
// sur le mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`,
// `.claude/rules/content-authoring.md`, « Redécouper un chapitre : correspondance des anciens points »). Même méthode que
// `purs-combinatoire.mjs`, pour QUATRE anciens points éclatés : `variablesdiscretes` (→ 4 points : loi et répartition,
// espérance et variance, loi uniforme discrète, et le tirage sans remise parti au point 4), `loibinomiale` (→ point 4, nouvel
// id), `loinormale` (→ 3 points) et `extensionsbayes` (→ 2 points) ; `variablecontinue`, `discreteoucontinue`,
// `loiuniformecontinue` et `loipoisson` gardent leur id (renvois retouchés ; blocs et cartes ajoutés à la FIN des points 7
// et 13).
//
//   node scripts/verif-revision-points/purs-variables-aleatoires.mjs [commit-de-reference]   (défaut : a9bfe76d)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
// Ne jamais lancer pendant `npm run build` : copies temporaires `__ancien__…` dans `src/`.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'a9bfe76d'
const SLUG = 'variables-aleatoires'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const VD = 'variablesdiscretes'
const BI = 'loibinomiale'
const VC = 'variablecontinue'
const DC = 'discreteoucontinue'
const UC = 'loiuniformecontinue'
const NO = 'loinormale'
const EX = 'extensionsbayes'
const PO = 'loipoisson'
const ANCIENS = {
  [VD]: { principal: 'loi-et-repartition', heritiers: ['loi-et-repartition', 'esperance-ecart-type', 'uniforme-discrete', 'bernoulli-binomiale'] },
  [BI]: { principal: 'bernoulli-binomiale', heritiers: ['bernoulli-binomiale'] },
  [NO]: { principal: 'courbe-de-gauss', heritiers: ['courbe-de-gauss', 'calculer-avec-phi', 'tester-normalite'] },
  [EX]: { principal: 'epreuves-composees-bayes', heritiers: ['binomiale-vers-normale', 'epreuves-composees-bayes'] },
}
const POINTS_APRES = ['loi-et-repartition', 'esperance-ecart-type', 'uniforme-discrete', 'bernoulli-binomiale', VC, DC, UC, 'courbe-de-gauss', 'calculer-avec-phi', 'tester-normalite', 'binomiale-vers-normale', 'epreuves-composees-bayes', PO]
// Points qui gardent leur id : nouvelle `partie`, blocs et cartes ajoutés à la FIN (point 7 : la loi uniforme sur [0 ; 1] ;
// point 13 : un exemple « défauts d'un rouleau de tissu »).
const GARDES = {
  [VC]: { partie: 'Variables aléatoires continues', ajout: 0, cartes: 0, sortes: [] },
  [DC]: { partie: 'Variables aléatoires continues', ajout: 0, cartes: 0, sortes: [] },
  [UC]: { partie: 'Variables aléatoires continues', ajout: 5, cartes: 1, sortes: ['subheading', 'definition', 'definition', 'illustrationGroup', 'exemple'] },
  [PO]: { partie: 'Pour aller plus loin', ajout: 1, cartes: 1, sortes: ['exempleLibre'] },
}

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${VD}:39`, 'uniforme discrète : « l\'exemple hypergéométrique (point [[#bernoulli-binomiale]]) » (il n\'est plus « ci-dessus »)'],
  [`${NO}:6`, 'historique de la cloche : « celle du point [[#binomiale-vers-normale]] »'],
  [`${NO}:16`, 'Z = (X − μ) ÷ σ : « (point [[#esperance-ecart-type]]) » (deux renvois)'],
  [`${EX}:1`, 'présentation : l\'approximation normale n\'est plus dans ce point'],
  [`${EX}:3`, 'badge : « la même résolution par logarithme qu\'au point [[#bernoulli-binomiale]] »'],
  [`${EX}:14`, 'pondérer : « le même piège que pour l\'espérance au point [[#esperance-ecart-type]] »'],
  [`${VC}:11`, 'strict ou large : « (point [[#loi-et-repartition]]) »'],
  [`${DC}:5`, 'classer six variables : « point [[#bernoulli-binomiale]] », « point [[#courbe-de-gauss]] »'],
  [`${PO}:31`, 'aucune loi ne convient : « les points [[#loi-et-repartition,#esperance-ecart-type]] »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'loi-et-repartition:3', 'loi-et-repartition:15',
  'esperance-ecart-type:26',
  'uniforme-discrete:1', 'uniforme-discrete:7',
  'bernoulli-binomiale:2', 'bernoulli-binomiale:4', 'bernoulli-binomiale:22', 'bernoulli-binomiale:28',
  `${UC}:10`, `${UC}:11`, `${UC}:12`, `${UC}:13`, `${UC}:14`,
  'courbe-de-gauss:5', 'courbe-de-gauss:6',
  'calculer-avec-phi:1', 'calculer-avec-phi:15', 'calculer-avec-phi:22', 'calculer-avec-phi:29',
  'tester-normalite:3', 'tester-normalite:4',
  'binomiale-vers-normale:0',
  `${PO}:36`,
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
  egal(idsAvant, [VD, BI, VC, DC, UC, NO, EX, PO], 'points d\'avant (8)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (13)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 13')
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
  const compAvant = Object.keys(ANCIENS).flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q)))
  const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des quatre anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, VC), VC, 'point gardé')
  egal(cp.blocActuel(apres, VD, 0), { section: 'loi-et-repartition', rang: 0 }, 'vidéo 1/3 → loi et répartition')
  egal(cp.blocActuel(apres, VD, 24), { section: 'loi-et-repartition', rang: 13 }, 'valeur frontière comptée deux fois → loi et répartition')
  egal(cp.blocActuel(apres, VD, 17), { section: 'esperance-ecart-type', rang: 7 }, 'loi, E(X), V(X), σ(X) → espérance et variance')
  egal(cp.blocActuel(apres, VD, 45), { section: 'esperance-ecart-type', rang: 20 }, 'des points aux euros → espérance et variance')
  egal(cp.blocActuel(apres, VD, 50), { section: 'esperance-ecart-type', rang: 25 }, 'carte 6gen111 → espérance et variance')
  egal(cp.blocActuel(apres, VD, 38), { section: 'uniforme-discrete', rang: 4 }, 'dé équilibré → loi uniforme discrète')
  egal(cp.blocActuel(apres, VD, 34), { section: 'bernoulli-binomiale', rang: 26 }, 'tirage sans remise → loi binomiale (contraste)')
  egal(cp.blocActuel(apres, BI, 2), { section: 'bernoulli-binomiale', rang: 3 }, 'schéma de Bernoulli → loi binomiale')
  egal(cp.blocActuel(apres, BI, 21), { section: 'bernoulli-binomiale', rang: 30 }, 'carte 6gen50 → loi binomiale')
  egal(cp.blocActuel(apres, NO, 21), { section: 'calculer-avec-phi', rang: 8 }, 'table de Φ → calculer avec Φ')
  egal(cp.blocActuel(apres, NO, 36), { section: 'calculer-avec-phi', rang: 25 }, 'retrouver μ → calculer avec Φ')
  egal(cp.blocActuel(apres, NO, 41), { section: 'tester-normalite', rang: 1 }, 'les 2 vérifications → vérifier la normalité')
  egal(cp.blocActuel(apres, NO, 43), { section: 'courbe-de-gauss', rang: 16 }, 'machine-outil → courbe de Gauss')
  egal(cp.blocActuel(apres, NO, 46), { section: 'courbe-de-gauss', rang: 17 }, 'carte 6gen117 → courbe de Gauss')
  egal(cp.blocActuel(apres, EX, 17), { section: 'binomiale-vers-normale', rang: 3 }, '100 lancers → binomiale vers normale')
  egal(cp.blocActuel(apres, EX, 26), { section: 'epreuves-composees-bayes', rang: 16 }, 'offre à 3 formules → composées et Bayes')
  egal(cp.blocActuel(apres, EX, 30), { section: 'binomiale-vers-normale', rang: 12 }, 'carte 6gen118 → binomiale vers normale')
  egal(cp.blocActuel(apres, NO, 48), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, PO, 24), { section: PO, rang: 24 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${VD}:titre`), 'loi-et-repartition:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${NO}:essentiel`), 'courbe-de-gauss:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${EX}:17~2`), 'binomiale-vers-normale:3~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${NO}:carte3`), 'courbe-de-gauss:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${PO}:9`), `${PO}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [VD, PO], derniere: NO }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[VD].heritiers, PO].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'courbe-de-gauss', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${VD}:2`]: 'su', [`${NO}:3`]: 'revoir', [`${EX}:2`]: 'su', [`${PO}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['loi-et-repartition:0'], cartes['courbe-de-gauss:0'], cartes['binomiale-vers-normale:0'], cartes[`${PO}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: EX, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'epreuves-composees-bayes', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(VD)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 17, k: kind(VD, 17) }, { i: 34, k: kind(VD, 34) }] } }, s: [cleDe(VD)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, VD, 17)
  const pB = cp.blocActuel(apres, VD, 34)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 17 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 34 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[VD].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[VD].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: NO, reponse: 'exemple', bloc: 41, bloc_type: 'methode' })
  egal([sig.section, sig.bloc], ['tester-normalite', 1], 'signalement (les 2 vérifications) → vérifier la normalité, rang 1')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: EX, reponse: 'mot', bloc: null }).section, 'epreuves-composees-bayes', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${NO}`, `${SLUG}#${PO}`]), [...ANCIENS[NO].heritiers, PO].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${EX}`]), ANCIENS[EX].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [NO], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[NO].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${VD}:34`, [{ t: 1 }]], [`d:${NO}:titre`, [{ t: 2 }]], [`d:${PO}:9`, [{ t: 3 }]]], blanches: { [`${VD}:34`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['bernoulli-binomiale:26'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:bernoulli-binomiale:26', 'd:courbe-de-gauss:titre', `d:${PO}:9`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [VD, PO] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[VD].heritiers, PO], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [EX, PO]), [...ANCIENS[EX].heritiers, PO], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of Object.keys(ANCIENS)) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    if (a === BI || a === EX || a === VD || a === NO) verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${a} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
    }
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  const r = op.reglageTraduit({ ordre: [NO, VD, BI, VC, DC, UC, EX, PO], masques: [PO] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 3), ANCIENS[NO].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (loi normale en tête)')
  egal(r.ordre.slice(3, 7), ANCIENS[VD].heritiers, 'ordre des points : puis les héritiers des variables discrètes (point 4 compris, une seule fois)')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 13 points, chacun une fois')
  egal(r.masques, [PO], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [EX] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[EX].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: VD, type: 'exercice', cle: '6gen49', parVariante: { A: 1 } }),
      L({ sectionId: VD, type: 'exercice', cle: '6gen110' }),
      L({ sectionId: VD, type: 'exercice', cle: '6gen111' }),
      L({ sectionId: BI, type: 'exercice', cle: '6gen50' }),
      L({ sectionId: NO, type: 'exercice', cle: '6gen51' }),
      L({ sectionId: NO, type: 'exercice', cle: '6gen116' }),
      L({ sectionId: NO, type: 'exercice', cle: '6gen117' }),
      L({ sectionId: NO, type: 'exercice', cle: '6gen120' }),
      L({ sectionId: EX, type: 'exercice', cle: '6gen52' }),
      L({ sectionId: EX, type: 'exercice', cle: '6gen118' }),
      L({ sectionId: VD, type: 'vraiFaux', cle: 'variablesDiscretesEsperance' }),
      L({ sectionId: BI, type: 'vraiFaux', cle: 'loiBinomiale' }),
      L({ sectionId: NO, type: 'vraiFaux', cle: 'loiNormale' }),
      L({ sectionId: EX, type: 'vraiFaux', cle: 'extensionsBinomialeNormaleBayes' }),
      L({ sectionId: NO, type: 'demonstration', nombre: 2 }),
      L({ sectionId: VD, type: 'formule', nombre: 2 }),
      L({ sectionId: EX, type: 'comprehension', nombre: 2 }),
      L({ sectionId: PO, type: 'exercice', cle: '6gen53' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen49'), ['esperance-ecart-type×1'], 'plan : 6gen49 → espérance (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen49')?.parVariante, { A: 1 }, 'plan : 6gen49, variantes choisies gardées')
  egal(ou('exercice', '6gen110'), ['esperance-ecart-type×1'], 'plan : 6gen110 → espérance et variance')
  egal(ou('exercice', '6gen111'), ['esperance-ecart-type×1'], 'plan : 6gen111 → espérance et variance')
  egal(ou('exercice', '6gen50'), ['bernoulli-binomiale×1'], 'plan : 6gen50 → loi binomiale')
  egal(ou('exercice', '6gen51'), ['calculer-avec-phi×1'], 'plan : 6gen51 → calculer avec Φ')
  egal(ou('exercice', '6gen116'), ['calculer-avec-phi×1'], 'plan : 6gen116 → calculer avec Φ')
  egal(ou('exercice', '6gen117'), ['courbe-de-gauss×1'], 'plan : 6gen117 → courbe de Gauss')
  egal(ou('exercice', '6gen120'), ['calculer-avec-phi×1'], 'plan : 6gen120 → calculer avec Φ')
  egal(ou('exercice', '6gen52'), ['epreuves-composees-bayes×1'], 'plan : 6gen52 → composées et Bayes')
  egal(ou('exercice', '6gen118'), ['binomiale-vers-normale×1'], 'plan : 6gen118 → binomiale vers normale')
  egal(ou('exercice', '6gen53'), [`${PO}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'variablesDiscretesEsperance'), ['esperance-ecart-type×1'], 'plan : vrai/faux « variables discrètes » → espérance')
  egal(ou('vraiFaux', 'loiBinomiale'), ['bernoulli-binomiale×1'], 'plan : vrai/faux « loi binomiale » → loi binomiale')
  egal(ou('vraiFaux', 'loiNormale'), ['calculer-avec-phi×1'], 'plan : vrai/faux « loi normale » → calculer avec Φ')
  egal(ou('vraiFaux', 'extensionsBinomialeNormaleBayes'), ['epreuves-composees-bayes×1'], 'plan : vrai/faux « extensions » → composées et Bayes')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[VD] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[VD].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » des variables discrètes retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: VD, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${VD}/blocks/34/text`), 's:bernoulli-binomiale/blocks/26/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${EX}/blocks/apres/17/0`), 's:binomiale-vers-normale/blocks/apres/3/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${VD}/cartes/2/question`), 's:loi-et-repartition/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${PO}/blocks/3/text`), `s:${PO}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
