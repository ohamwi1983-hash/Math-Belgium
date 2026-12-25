// Vérification du redécoupage du 6e (6h) « Nombres complexes » (15/12/2026, 9 → 15 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un
// chapitre : correspondance des anciens points »). Même méthode que `purs.mjs` (4e), pour TROIS anciens points :
// `operationsbase` (→ ensemble-c, addition, multiplication, inverse-quotient), `affixesracines` (→ plan-gauss, addition,
// racines-carrees) et `formetrigonometrique` (→ module-argument, forme-exponentielle, proprietes-trigo).
//
//   node scripts/verif-revision-points/purs-complexes.mjs [commit-de-reference]   (défaut : 3035b8fe, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '3035b8fe'
const SLUG = 'nombres-complexes'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const ANCIENS = {
  operationsbase: { principal: 'ensemble-c', heritiers: ['ensemble-c', 'addition', 'multiplication', 'inverse-quotient'] },
  affixesracines: { principal: 'plan-gauss', heritiers: ['plan-gauss', 'addition', 'racines-carrees'] },
  formetrigonometrique: { principal: 'module-argument', heritiers: ['module-argument', 'forme-exponentielle', 'proprietes-trigo'] },
}
const POINTS_APRES = ['ensemble-c', 'plan-gauss', 'addition', 'multiplication', 'inverse-quotient', 'racines-carrees', 'equationscomplexes', 'module-argument', 'forme-exponentielle', 'proprietes-trigo', 'formulemoivre', 'racinesniemes', 'transformationsplan', 'trianglescomplexes', 'problemesavances']

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques).
const RETOUCHES = new Map([
  ['operationsbase:5', '« Le sais-tu ? » Cardan / Bombelli : l\'exemple de Bombelli est « au point [[#multiplication]] »'],
  ['operationsbase:6', 'égalité : « la racine carrée, au point [[#racines-carrees]] »'],
  ['operationsbase:11', 'piège √ : « Bombelli (« Le sais-tu ? » de ce point) écrivait encore »'],
  ['affixesracines:6', 'milieu, distance : « au point [[#module-argument]] »'],
  ['affixesracines:17', 'autre chemin : « (point [[#forme-exponentielle]]) »'],
  ['formetrigonometrique:2', 'module : « la même longueur qu\'au point [[#addition]] »'],
  ['equationscomplexes:15', 'méthode : « point [[#racines-carrees]] »'],
  ['equationscomplexes:17', 'étiquette d\'étape : « (point [[#racines-carrees]]) »'],
  ['formulemoivre:4', 'formule d\'Euler : « (point [[#forme-exponentielle]]) »'],
  ['formulemoivre:5', 'produit : « vu au point [[#proprietes-trigo]] »'],
  ['formulemoivre:7', 'cycle de période 4 : « (point [[#multiplication]]) »'],
  ['transformationsplan:4', 'affixe d\'un vecteur : « (point [[#plan-gauss]]) »'],
  ['transformationsplan:7', 'formule du produit : « (point [[#proprietes-trigo]]) »'],
  ['transformationsplan:18', 'légende du tableau : « point [[#module-argument]] »'],
  ['trianglescomplexes:9', 'module d\'un produit : « (point [[#proprietes-trigo]]) »'],
  ['problemesavances:11', 'module au carré « (point [[#ensemble-c]]) », même module « (point [[#proprietes-trigo]]) »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = ['ensemble-c:3', 'plan-gauss:3', 'plan-gauss:4', 'plan-gauss:7', 'addition:0', 'addition:1', 'addition:2', 'addition:3', 'racines-carrees:0', 'equationscomplexes:19', 'module-argument:4', 'module-argument:10', 'forme-exponentielle:3', 'proprietes-trigo:0', 'proprietes-trigo:7', 'proprietes-trigo:8', 'proprietes-trigo:9', 'proprietes-trigo:10']
// Vidéos du professeur (playlist du 25/12/2026, une par point) : les vidéos d'avant sont remplacées À LEUR PLACE ; un point
// qui n'en avait pas reçoit la sienne À LA FIN de ses blocs (aucun rang ne bouge).
const VIDEOS_AJOUTEES = ['addition', 'multiplication', 'racines-carrees', 'forme-exponentielle', 'proprietes-trigo']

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
  egal(idsAvant, ['operationsbase', 'affixesracines', 'equationscomplexes', 'formetrigonometrique', 'formulemoivre', 'racinesniemes', 'transformationsplan', 'trianglescomplexes', 'problemesavances'], 'points d\'avant (9)')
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
      if (JSON.stringify(nouveau) === JSON.stringify(b) || (b.kind === 'video' && nouveau.kind === 'video' && /^[\w-]{11}$/.test(nouveau.youtubeId ?? ''))) {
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
      const ajout = s.id === 'equationscomplexes' ? 1 : 0
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      // Prérequis vers un AUTRE chapitre redécoupé depuis : cible suivie vers son héritier (6e 6h intégrales, 16/12/2026).
      const suivi = (u) => u?.map((x) => ({ ...x, cible: x.cible.replace(/^6e-6h\/primitives-integrales#primitives$/, '6e-6h/primitives-integrales#primitives-usuelles').replace(/^6e-6h\/analyse-combinatoire#binomenewton$/, '6e-6h/analyse-combinatoire#binome-newton').replace(/^6e-6h\/fonctions-reciproques-cyclometriques#cyclometriques$/, '6e-6h/fonctions-reciproques-cyclometriques#definir-arcfonctions') }))
      for (const champ of ['essentiel', 'enTroisPhrases', 'cartes', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], champ === 'utilise' ? suivi(s[champ]) : s[champ], `${s.id} : « ${champ} » inchangé`)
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
  const rangSection = (c) => POINTS_APRES.indexOf(c.slice(0, c.lastIndexOf(':')))
  const attendus = [...NOUVEAUX, ...VIDEOS_AJOUTEES.map((id) => `${id}:${sectionApres(id).blocks.length - 1}`)].sort((x, y) => rangSection(x) - rangSection(y) || Number(x.slice(x.lastIndexOf(':') + 1)) - Number(y.slice(y.lastIndexOf(':') + 1)))
  egal(ajoutes, attendus, 'blocs nouveaux : exactement ceux annoncés')
  for (const id of VIDEOS_AJOUTEES) egal(sectionApres(id).blocks.at(-1)?.kind, 'video', `${id} : vidéo du point ajoutée à la fin`)
  egal(apres.sections.map((x) => x.blocks.filter((b) => b.kind === 'video').length), POINTS_APRES.map(() => 1), 'une vidéo par point (15)')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    egal(cp.ancienPoint(apres, a)?.length, sectionAvant(a).blocks.length, `ancien point « ${a} » reconstitué (${sectionAvant(a).blocks.length} blocs)`)
    egal(cp.pointsActuels(apres, a), heritiers, `« ${a} » → ses héritiers`)
    egal(cp.pointActuel(apres, a), ANCIENS[a].principal, `« ${a} » → héritier principal`)
    // Ordre relatif des blocs gardé dans chaque héritier, sauf inverse-quotient (structure et ordre après la division : annoncé).
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      const trie = [...rangs].sort((x, y) => x - y)
      if (h === 'inverse-quotient') egal(rangs, [1, 18, 19, 20, 21, 13, 14, 27, 28], 'inverse-quotient : division puis structure de ℂ et « pas d\'ordre » (déplacés après la division, annoncé)')
      else egal(rangs, trie, `${h} : blocs de « ${a} » dans leur ordre d'avant`)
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
  egal(cp.pointActuel(apres, 'formulemoivre'), 'formulemoivre', 'point gardé')
  egal(cp.blocActuel(apres, 'operationsbase', 12), { section: 'multiplication', rang: 2 }, 'exemple de Bombelli → multiplication')
  egal(cp.blocActuel(apres, 'operationsbase', 14), { section: 'inverse-quotient', rang: 6 }, '« pas d\'ordre dans ℂ » → inverse et quotient')
  egal(cp.blocActuel(apres, 'affixesracines', 6), { section: 'addition', rang: 6 }, 'milieu, distance → addition')
  egal(cp.blocActuel(apres, 'affixesracines', 18), { section: 'racines-carrees', rang: 10 }, 'carte 6gen35 → racines carrées')
  egal(cp.blocActuel(apres, 'formetrigonometrique', 5), { section: 'forme-exponentielle', rang: 1 }, '« Le sais-tu ? » d\'Euler → forme exponentielle')
  egal(cp.blocActuel(apres, 'formetrigonometrique', 22), { section: 'proprietes-trigo', rang: 14 }, 'cos(π⁄12) → propriétés')
  egal(cp.blocActuel(apres, 'formetrigonometrique', 27), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, 'equationscomplexes', 19), { section: 'equationscomplexes', rang: 19 }, 'point gardé : bloc ajouté à la fin')
  egal(cp.traduireCleDiapo(apres, 'formetrigonometrique:titre'), 'module-argument:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, 'operationsbase:essentiel'), 'ensemble-c:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, 'formetrigonometrique:22~2'), 'proprietes-trigo:14~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, 'operationsbase:carte2'), 'multiplication:carte1', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'racinesniemes:3'), 'racinesniemes:3', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: ['operationsbase', 'affixesracines', 'formetrigonometrique', 'formulemoivre'], derniere: 'formetrigonometrique' }))
  const p = parcours.lireParcours(apres)
  egal(p.lues, ['ensemble-c', 'addition', 'multiplication', 'inverse-quotient', 'plan-gauss', 'racines-carrees', 'module-argument', 'forme-exponentielle', 'proprietes-trigo', 'formulemoivre'], 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'module-argument', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ 'operationsbase:3': 'su', 'affixesracines:1': 'revoir', 'formetrigonometrique:2': 'su', 'racinesniemes:0': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['ensemble-c:0'], cartes['racines-carrees:1'], cartes['proprietes-trigo:0'], cartes['racinesniemes:0']], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: 'operationsbase', quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'ensemble-c', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe('formetrigonometrique')]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 14, k: kind('formetrigonometrique', 14) }, { i: 12, k: kind('formetrigonometrique', 12) }] } }, s: [cleDe('formetrigonometrique')] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, 'formetrigonometrique', 14)
  const pB = cp.blocActuel(apres, 'formetrigonometrique', 12)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 14 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 12 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS.formetrigonometrique.heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS.formetrigonometrique.heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: 'operationsbase', reponse: 'exemple', bloc: 21, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['inverse-quotient', 4], 'signalement (exemple du quotient) → inverse et quotient, rang 4')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: 'affixesracines', reponse: 'mot', bloc: null }).section, 'plan-gauss', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#affixesracines`, `${SLUG}#equationscomplexes`]), [...ANCIENS.affixesracines.heritiers, 'equationscomplexes'].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#operationsbase`]), ANCIENS.operationsbase.heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: ['formetrigonometrique'], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS.formetrigonometrique.heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [['d:formetrigonometrique:22', [{ t: 1 }]], ['d:operationsbase:titre', [{ t: 2 }]], ['d:racinesniemes:9', [{ t: 3 }]]], blanches: { 'affixesracines:13': [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['racines-carrees:5'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:ensemble-c:titre', 'd:proprietes-trigo:14', 'd:racinesniemes:9'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: ['affixesracines', 'problemesavances'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS.affixesracines.heritiers, 'problemesavances'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, ['operationsbase', 'racinesniemes']), [...ANCIENS.operationsbase.heritiers, 'racinesniemes'], 'carnet : point entier → héritiers')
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
  const r = op.reglageTraduit({ ordre: ['formetrigonometrique', ...idsAvant.filter((x) => x !== 'formetrigonometrique')], masques: ['problemesavances'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 4), [...ANCIENS.formetrigonometrique.heritiers, 'ensemble-c'], 'ordre des points : héritiers à la place de l\'ancien point')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: ['operationsbase'] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS.operationsbase.heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: 'operationsbase', type: 'exercice', cle: '6gen34', parVariante: { a: 1 } }),
      L({ sectionId: 'affixesracines', type: 'exercice', cle: '6gen35' }),
      L({ sectionId: 'formetrigonometrique', type: 'exercice', cle: '6gen37' }),
      L({ sectionId: 'formetrigonometrique', type: 'exercice', cle: '6gen94' }),
      L({ sectionId: 'operationsbase', type: 'vraiFaux', cle: 'operationsBase' }),
      L({ sectionId: 'affixesracines', type: 'vraiFaux', cle: 'affixesRacines' }),
      L({ sectionId: 'formetrigonometrique', type: 'vraiFaux', cle: 'formeTrigonometrique' }),
      L({ sectionId: 'formetrigonometrique', type: 'demonstration', nombre: 1 }),
      L({ sectionId: 'operationsbase', type: 'formule', nombre: 2 }),
      L({ sectionId: 'affixesracines', type: 'comprehension', nombre: 2 }),
      L({ sectionId: 'equationscomplexes', type: 'exercice', cle: '6gen36' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen34'), ['inverse-quotient×1'], 'plan : 6gen34 → inverse et quotient (sa carte)')
  egal(ou('exercice', '6gen35'), ['racines-carrees×1'], 'plan : 6gen35 → racines carrées')
  egal(ou('exercice', '6gen37'), ['proprietes-trigo×1'], 'plan : 6gen37 → propriétés')
  egal(ou('exercice', '6gen94'), ['proprietes-trigo×1'], 'plan : 6gen94 → propriétés')
  egal(ou('exercice', '6gen36'), ['equationscomplexes×1'], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'operationsBase'), ['inverse-quotient×1'], 'plan : vrai/faux « opérations de base » → inverse et quotient')
  egal(ou('vraiFaux', 'affixesRacines'), ['racines-carrees×1'], 'plan : vrai/faux « affixes et racines » → racines carrées')
  egal(ou('vraiFaux', 'formeTrigonometrique'), ['proprietes-trigo×1'], 'plan : vrai/faux « forme trigonométrique » → propriétés')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 1, 'plan : démonstration au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsBanques = ANCIENS.operationsbase.heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id })))
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: 'operationsbase', type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, 's:formetrigonometrique/blocks/22/text'), 's:proprietes-trigo/blocks/14/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, 's:operationsbase/blocks/apres/12/0'), 's:multiplication/blocks/apres/2/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, 's:affixesracines/cartes/3/question'), 's:plan-gauss/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, 's:racinesniemes/blocks/3/text'), 's:racinesniemes/blocks/3/text', 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
