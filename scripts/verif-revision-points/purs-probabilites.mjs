// Vérification du redécoupage du 6e (6h) « Les probabilités » (15/12/2026, 4 → 12 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un
// chapitre : correspondance des anciens points »). Même méthode que `purs-complexes.mjs`, pour TROIS anciens points éclatés :
// `probabilitesensembles` (→ 8 points), `tiragesarbres` (→ 4 points) et `independancebayes` (→ 4 points) ;
// `probabilitesproblemes` garde son id (3 renvois retouchés).
//
//   node scripts/verif-revision-points/purs-probabilites.mjs [commit-de-reference]   (défaut : c249e7d2, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'c249e7d2'
const SLUG = 'probabilites'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const ANCIENS = {
  probabilitesensembles: { principal: 'experience-aleatoire', heritiers: ['experience-aleatoire', 'operations-evenements', 'frequence-probabilite', 'proprietes', 'equiprobabilite', 'venn-tableau', 'probabilite-conditionnelle', 'independance'] },
  tiragesarbres: { principal: 'arbre-pondere', heritiers: ['arbre-pondere', 'venn-tableau', 'denombrement', 'probabilite-conditionnelle'] },
  independancebayes: { principal: 'probabilites-totales-bayes', heritiers: ['venn-tableau', 'probabilite-conditionnelle', 'independance', 'probabilites-totales-bayes'] },
}
const POINTS_APRES = ['experience-aleatoire', 'operations-evenements', 'frequence-probabilite', 'proprietes', 'equiprobabilite', 'arbre-pondere', 'venn-tableau', 'denombrement', 'probabilite-conditionnelle', 'independance', 'probabilites-totales-bayes', 'probabilitesproblemes']

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point, « a priori ⁄ a posteriori » ; formules identiques).
const RETOUCHES = new Map([
  ['probabilitesensembles:6', 'définition de la probabilité : « équiprobabilité (point [[#equiprobabilite]]) »'],
  ['probabilitesensembles:12', 'deux façons : « (on dit aussi a priori) », « ou a posteriori », « (point [[#equiprobabilite]]) »'],
  ['probabilitesensembles:37', 'méthode du tableau : « l\'exemple des 40 personnes (point [[#proprietes]]) »'],
  ['probabilitesensembles:40', 'atelier du tableau : « pour les deux pièges du tableau » (le premier piège est au point 4)'],
  ['probabilitesensembles:42', 'probabilité conditionnelle : « l\'exemple des 40 personnes (point [[#proprietes]]) »'],
  ['probabilitesensembles:46', 'indépendants : « l\'exemple des 40 personnes (point [[#proprietes]]) »'],
  ['tiragesarbres:1', 'arbre pondéré : probabilités totales « (point [[#probabilites-totales-bayes]]) »'],
  ['tiragesarbres:4', 'démonstration du produit : « P(B|A), définie plus haut dans ce point », « l\'urne du point [[#arbre-pondere]] »'],
  ['independancebayes:16', 'rappel P(A|B) dans un tableau : « (point [[#venn-tableau]]) »'],
  ['independancebayes:19', 'école de musique : « Reprends l\'école de musique du point [[#venn-tableau]]. »'],
  ['independancebayes:20', 'incompatibles ou indépendants : « (point [[#operations-evenements]]) »'],
  ['probabilitesproblemes:1', 'épreuves répétées : « l\'arbre du point [[#arbre-pondere]] »'],
  ['probabilitesproblemes:2', 'Bernoulli : « au point [[#frequence-probabilite]] »'],
  ['probabilitesproblemes:4', 'démonstration : « règle du produit (point [[#arbre-pondere]]) »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = ['experience-aleatoire:3', 'experience-aleatoire:5', 'experience-aleatoire:6', 'experience-aleatoire:7', 'operations-evenements:1', 'operations-evenements:4', 'operations-evenements:5', 'frequence-probabilite:2', 'frequence-probabilite:3', 'frequence-probabilite:10', 'proprietes:1', 'proprietes:2', 'proprietes:9', 'equiprobabilite:0', 'equiprobabilite:1', 'equiprobabilite:12', 'arbre-pondere:4', 'venn-tableau:0', 'venn-tableau:4', 'venn-tableau:18', 'venn-tableau:19', 'probabilite-conditionnelle:2', 'probabilite-conditionnelle:4', 'probabilite-conditionnelle:7', 'probabilite-conditionnelle:9', 'probabilite-conditionnelle:10', 'probabilite-conditionnelle:11', 'independance:11']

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
  egal(idsAvant, ['probabilitesensembles', 'tiragesarbres', 'independancebayes', 'probabilitesproblemes'], 'points d\'avant (4)')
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
      const ajout = 0
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'cartes', 'utilise', 'title', 'kicker', 'titreCourt', 'partie']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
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
  const PS = 'probabilitesensembles'
  const TS = 'tiragesarbres'
  const IB = 'independancebayes'
  const PP = 'probabilitesproblemes'
  egal(cp.pointActuel(apres, PP), PP, 'point gardé')
  egal(cp.blocActuel(apres, PS, 8), { section: 'equiprobabilite', rang: 3 }, '« Le sais-tu ? » Galilée ⁄ Pascal → équiprobabilité')
  egal(cp.blocActuel(apres, PS, 31), { section: 'proprietes', rang: 7 }, 'exemple des 40 personnes → propriétés')
  egal(cp.blocActuel(apres, TS, 4), { section: 'probabilite-conditionnelle', rang: 12 }, 'démonstration « on multiplie le long d\'un chemin » → probabilité conditionnelle')
  egal(cp.blocActuel(apres, TS, 23), { section: 'denombrement', rang: 4 }, '4 lettres, 4 enveloppes → dénombrement')
  egal(cp.blocActuel(apres, IB, 17), { section: 'venn-tableau', rang: 16 }, 'école de musique → Venn et tableau')
  egal(cp.blocActuel(apres, IB, 21), { section: 'independance', rang: 10 }, 'exemple des 200 élèves → indépendance')
  egal(cp.blocActuel(apres, PS, 56), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, PP, 27), { section: PP, rang: 27 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${PS}:titre`), 'experience-aleatoire:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${TS}:essentiel`), 'arbre-pondere:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${PS}:31~2`), 'proprietes:7~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${PS}:carte3`), 'independance:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${IB}:carte2`), 'probabilites-totales-bayes:carte2', 'diapo d\'une carte (héritier principal)')
  egal(cp.traduireCleDiapo(apres, `${PP}:9`), `${PP}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [TS, PP], derniere: TS }))
  const p = parcours.lireParcours(apres)
  egal(p.lues, [...ANCIENS[TS].heritiers, PP], 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'arbre-pondere', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${PS}:3`]: 'su', [`${TS}:2`]: 'revoir', [`${IB}:1`]: 'su', [`${PP}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['independance:0'], cartes['venn-tableau:0'], cartes['probabilites-totales-bayes:1'], cartes[`${PP}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: IB, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'probabilites-totales-bayes', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(PS)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 31, k: kind(PS, 31) }, { i: 42, k: kind(PS, 42) }] } }, s: [cleDe(PS)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, PS, 31)
  const pB = cp.blocActuel(apres, PS, 42)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 31 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 42 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[PS].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[PS].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: TS, reponse: 'exemple', bloc: 23, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['denombrement', 4], 'signalement (4 lettres, 4 enveloppes) → dénombrement, rang 4')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: IB, reponse: 'mot', bloc: null }).section, 'probabilites-totales-bayes', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${IB}`, `${SLUG}#${PP}`]), [...ANCIENS[IB].heritiers, PP].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${TS}`]), ANCIENS[TS].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [TS], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[TS].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${PS}:31`, [{ t: 1 }]], [`d:${TS}:titre`, [{ t: 2 }]], [`d:${PP}:9`, [{ t: 3 }]]], blanches: { [`${IB}:17`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['venn-tableau:16'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:arbre-pondere:titre', 'd:proprietes:7', `d:${PP}:9`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [IB, PP] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[IB].heritiers, PP], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PS, PP]), [...ANCIENS[PS].heritiers, PP], 'carnet : point entier → héritiers')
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
  const r = op.reglageTraduit({ ordre: [TS, PS, IB, PP], masques: [PP] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 5), [...ANCIENS[TS].heritiers, 'experience-aleatoire'], 'ordre des points : héritiers à la place de l\'ancien point')
  egal(r.ordre.length, 12, 'ordre des points : les 12 points, chacun une fois')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [PS] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[PS].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: PS, type: 'exercice', cle: '6gen30', parVariante: { a: 1 } }),
      L({ sectionId: PS, type: 'exercice', cle: '6gen75' }),
      L({ sectionId: PS, type: 'exercice', cle: '6gen162' }),
      L({ sectionId: TS, type: 'exercice', cle: '6gen31' }),
      L({ sectionId: IB, type: 'exercice', cle: '6gen32' }),
      L({ sectionId: IB, type: 'exercice', cle: '6gen74' }),
      L({ sectionId: IB, type: 'exercice', cle: '6gen160' }),
      L({ sectionId: PS, type: 'vraiFaux', cle: 'probabilitesEnsembles' }),
      L({ sectionId: TS, type: 'vraiFaux', cle: 'tiragesArbres' }),
      L({ sectionId: IB, type: 'vraiFaux', cle: 'independanceBayes' }),
      L({ sectionId: PS, type: 'demonstration', nombre: 2 }),
      L({ sectionId: TS, type: 'formule', nombre: 2 }),
      L({ sectionId: IB, type: 'comprehension', nombre: 2 }),
      L({ sectionId: PP, type: 'exercice', cle: '6gen33' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen30'), ['venn-tableau×1'], 'plan : 6gen30 → Venn et tableau (sa carte)')
  egal(ou('exercice', '6gen75'), ['frequence-probabilite×1'], 'plan : 6gen75 → fréquence')
  egal(ou('exercice', '6gen162'), ['equiprobabilite×1'], 'plan : 6gen162 → équiprobabilité')
  egal(ou('exercice', '6gen31'), ['arbre-pondere×1'], 'plan : 6gen31 → arbres')
  egal(ou('exercice', '6gen32'), ['probabilites-totales-bayes×1'], 'plan : 6gen32 → Bayes')
  egal(ou('exercice', '6gen74'), ['probabilite-conditionnelle×1'], 'plan : 6gen74 → probabilité conditionnelle')
  egal(ou('exercice', '6gen160'), ['independance×1'], 'plan : 6gen160 → indépendance')
  egal(ou('exercice', '6gen33'), [`${PP}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'probabilitesEnsembles'), ['venn-tableau×1'], 'plan : vrai/faux « probabilités et ensembles » → Venn et tableau')
  egal(ou('vraiFaux', 'tiragesArbres'), ['arbre-pondere×1'], 'plan : vrai/faux « tirages et arbres » → arbres')
  egal(ou('vraiFaux', 'independanceBayes'), ['probabilites-totales-bayes×1'], 'plan : vrai/faux « indépendance et Bayes » → Bayes')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsBanques = ANCIENS[PS].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id })))
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: PS, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${PS}/blocks/31/text`), 's:proprietes/blocks/7/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${TS}/blocks/apres/4/0`), 's:probabilite-conditionnelle/blocks/apres/12/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${IB}/cartes/3/question`), 's:probabilites-totales-bayes/cartes/3/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${PP}/blocks/3/text`), `s:${PP}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
