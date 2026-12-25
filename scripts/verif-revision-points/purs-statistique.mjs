// Vérification du redécoupage du 4e « Statistique descriptive à une variable » (17/12/2026 : introduction + 9 points → 15
// points), sur le mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`,
// `.claude/rules/content-authoring.md`, « Redécouper un chapitre : correspondance des anciens points »).
// L'INTRODUCTION « Avant de commencer » (6 blocs) devient le point 1 `vocabulaire` (origines « intro:n », plus d'introduction).
// Deux anciens points éclatés : `position` (→ mediane-quartiles, polygone-cumule, mode, valeur-centrale) et `dispersion`
// (→ etendue, variance-ecart-type, transformer-donnees). Les 7 autres points gardent leur id et leurs blocs aux mêmes rangs
// (blocs et cartes nouveaux à la fin seulement) ; `moyenne` et `boite` changent de partie.
//
//   node scripts/verif-revision-points/purs-statistique.mjs [commit-de-reference]   (défaut : 8ba53551, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant (introduction comprise) est retrouvé à sa place, IDENTIQUE (JSON), sauf
//     les textes retouchés à dessein (`RETOUCHES`, formules `$…$` gardées) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points (introduction comprise), plans d'évaluation, corrections du cours
//     (introduction comprise), signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '8ba53551'
const SLUG = 'statistique-descriptive'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const IN = 'intro'
const PO = 'position'
const DI = 'dispersion'
const ANCIENS = {
  [IN]: { principal: 'vocabulaire', heritiers: ['vocabulaire'] },
  [PO]: { principal: 'mediane-quartiles', heritiers: ['mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale'] },
  [DI]: { principal: 'variance-ecart-type', heritiers: ['etendue', 'variance-ecart-type', 'transformer-donnees'] },
}
const POINTS_APRES = ['vocabulaire', 'frequences', 'histogramme', 'moyenne', 'mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale', 'boite', 'etendue', 'variance-ecart-type', 'transformer-donnees', 'tchebychev', 'comparaison', 'revision']
const P1 = 'Organiser et représenter les données'
const P2 = 'Le centre d\'une série : moyenne, médiane, mode'
const P3 = 'Mesurer la dispersion'
const P4 = 'Comparer, puis réviser'
const GARDES = {
  frequences: { partie: P1, ajout: 0, cartes: 0 },
  histogramme: { partie: P1, ajout: 5, cartes: 1 },
  moyenne: { partie: P2, ajout: 4, cartes: 2 },
  boite: { partie: P3, ajout: 5, cartes: 1 },
  tchebychev: { partie: P3, ajout: 2, cartes: 1 },
  comparaison: { partie: P4, ajout: 1, cartes: 1 },
  revision: { partie: P4, ajout: 0, cartes: 2 },
}
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (formules identiques).
const RETOUCHES = new Map([
  ['intro:0', 'titre de la vidéo sans « Avant de commencer » (l\'introduction n\'existe plus)'],
  ['moyenne:14', 'carte gen109 : « règle du seuil, point [[#mediane-quartiles]] » au lieu de [[#position]]'],
  ['boite:3', '« la série des points [[#moyenne,#mediane-quartiles]] » au lieu de [[#moyenne,#position]]'],
  ['boite:4', 'idem dans la légende de la boîte'],
  ['position:12', 'atelier du seuil : « le cas-piège du point [[#mediane-quartiles]] » (le piège est dans un autre point)'],
  ['dispersion:1', 'intuition : « le sujet de ce point et des suivants » au lieu de « tout le sujet de ce point »'],
  ['dispersion:2', '« L\'étendue, la variance et l\'écart-type mesurent… » au lieu de « Ces trois paramètres » (titre changé)'],
  ['revision:4', 'astuce du quiz : « vu au point [[#mediane-quartiles]] » au lieu de [[#position]]'],
])
// Blocs nouveaux attendus (place après le redécoupage).
// Vidéos du professeur (playlist du 25/12/2026) : un point sans vidéo reçoit la sienne À LA FIN de ses blocs (aucun rang ne
// bouge) ; `revision` garde sa vidéo de synthèse (pas dans la playlist, décision du professeur).
const VIDEOS_AJOUTEES = ['mode', 'valeur-centrale', 'variance-ecart-type', 'transformer-donnees']
const NOUVEAUX = [
  'vocabulaire:2', 'vocabulaire:5',
  'histogramme:14', 'histogramme:15', 'histogramme:16', 'histogramme:17', 'histogramme:18',
  'moyenne:15', 'moyenne:16', 'moyenne:17', 'moyenne:18',
  'mediane-quartiles:6', 'mediane-quartiles:7',
  'polygone-cumule:7',
  'mode:5', 'mode:6',
  'valeur-centrale:1', 'valeur-centrale:4',
  'boite:14', 'boite:15', 'boite:16', 'boite:17', 'boite:18',
  'etendue:5', 'etendue:6',
  'variance-ecart-type:2', 'variance-ecart-type:12',
  'tchebychev:13', 'tchebychev:14',
  'comparaison:10',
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
// Ce chapitre ne cite aucun point d'un autre chapitre redécoupé : rien à ramener avant de comparer.
const versAvantSD = (texte) => texte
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
  egal(idsAvant, ['frequences', 'histogramme', 'moyenne', PO, 'boite', DI, 'tchebychev', 'comparaison', 'revision'], 'points d\'avant (9) + introduction')
  egal(avant.intro.blocks.length, 6, 'introduction d\'avant : 6 blocs')
  egal(apres.intro, undefined, 'le chapitre n\'a plus d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (15)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 15')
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
      // Vidéos du professeur (playlist du 25/12/2026, une par point) : une vidéo d'avant remplacée À SA PLACE.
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
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout, `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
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
  const rangSection = (c) => POINTS_APRES.indexOf(c.slice(0, c.lastIndexOf(':')))
  const attendus = [...NOUVEAUX, ...VIDEOS_AJOUTEES.map((id) => `${id}:${sectionApres(id).blocks.length - 1}`)].sort((x, y) => rangSection(x) - rangSection(y) || Number(x.slice(x.lastIndexOf(':') + 1)) - Number(y.slice(y.lastIndexOf(':') + 1)))
  egal(ajoutes, attendus, 'blocs nouveaux : exactement ceux annoncés')
  for (const id of VIDEOS_AJOUTEES) egal(sectionApres(id).blocks.at(-1)?.kind, 'video', `${id} : vidéo du point ajoutée à la fin`)
  egal(apres.sections.map((x) => x.blocks.filter((b) => b.kind === 'video').length), POINTS_APRES.map(() => 1), 'une vidéo par point')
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
    const compAvant = [PO, DI].flatMap((a) => payloadAvant.deriveQuestionsComprehension(SLUG, a).map((q) => JSON.stringify(q)))
    const compApres = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h).map((q) => JSON.stringify(q)))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const g of Object.keys(GARDES)) {
      egal(payload.deriveQuestionsComprehension(SLUG, g).map((q) => JSON.stringify(q)), payloadAvant.deriveQuestionsComprehension(SLUG, g).map((q) => JSON.stringify(q)), `compréhension du point gardé « ${g} » inchangée`)
      egal(QUESTIONS_FORMULES[SLUG][g], formulesAvant[SLUG][g], `« Formule » du point gardé « ${g} » inchangée`)
    }
  }
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')
  {
    const exemplesNouveaux = apres.sections.flatMap((s) => s.blocks.filter((b, i) => (b.kind === 'exemple' || b.kind === 'exempleLibre') && ajoutes.includes(`${s.id}:${i}`)))
    egal(exemplesNouveaux.length, EXEMPLES_NOUVEAUX, `${EXEMPLES_NOUVEAUX} exemples nouveaux, chacun avec son énoncé soigné`)
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, 'boite'), 'boite', 'point gardé « boite »')
  egal(cp.blocActuel(apres, IN, 0), { section: 'vocabulaire', rang: 0 }, 'vidéo de l\'introduction → vocabulaire, en tête')
  egal(cp.blocActuel(apres, IN, 2), { section: 'vocabulaire', rang: 3 }, 'rappel « population ou échantillon » → vocabulaire, après la définition nouvelle')
  egal(cp.blocActuel(apres, IN, 5), { section: 'vocabulaire', rang: 7 }, 'paragraphe final de l\'introduction → fin du vocabulaire')
  egal(cp.blocActuel(apres, IN, 6), null, 'rang au-delà de l\'ancienne introduction')
  egal(cp.blocActuel(apres, PO, 0), { section: 'mediane-quartiles', rang: 0 }, 'vidéo 1/2 → médiane et quartiles')
  egal(cp.blocActuel(apres, PO, 1), { section: 'polygone-cumule', rang: 0 }, 'vidéo 2/2 → polygone des cumulés')
  egal(cp.blocActuel(apres, PO, 4), { section: 'mediane-quartiles', rang: 3 }, 'règle du seuil → médiane et quartiles')
  egal(cp.blocActuel(apres, PO, 10), { section: 'polygone-cumule', rang: 4 }, 'lire la médiane sur le polygone → son point')
  egal(cp.blocActuel(apres, PO, 13), { section: 'mode', rang: 0 }, 'sous-titre du mode → point du mode, en tête')
  egal(cp.blocActuel(apres, PO, 21), { section: 'mode', rang: 7 }, 'carte gen33 → fin du point du mode')
  egal(cp.blocActuel(apres, PO, 18), { section: 'valeur-centrale', rang: 0 }, 'méthode « quelle valeur centrale » → son point')
  egal(cp.blocActuel(apres, PO, 23), { section: 'valeur-centrale', rang: 6 }, 'carte gen110 → valeur centrale')
  egal(cp.blocActuel(apres, DI, 0), { section: 'etendue', rang: 0 }, 'vidéo de la dispersion → étendue')
  egal(cp.blocActuel(apres, DI, 5), { section: 'variance-ecart-type', rang: 0 }, 'sous-titre « La variance et l\'écart-type » → en tête de son point')
  egal(cp.blocActuel(apres, DI, 10), { section: 'variance-ecart-type', rang: 6 }, 'exemple « la série des sections 3 et 4 » → variance, après l\'intuition nouvelle')
  egal(cp.blocActuel(apres, DI, 15), { section: 'variance-ecart-type', rang: 11 }, 'carte gen34 → variance')
  egal(cp.blocActuel(apres, DI, 22), { section: 'transformer-donnees', rang: 6 }, 'carte gen108 → transformer les données')
  egal(cp.blocActuel(apres, 'boite', 9), { section: 'boite', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${PO}:titre`), 'mediane-quartiles:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${DI}:essentiel`), 'variance-ecart-type:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${PO}:10~2`), 'polygone-cumule:4~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${DI}:carte2`), 'transformer-donnees:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'boite:5'), 'boite:5', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [PO, 'boite'], derniere: DI }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[PO].heritiers, 'boite'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'variance-ecart-type', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${PO}:0`]: 'su', [`${PO}:2`]: 'revoir', [`${PO}:3`]: 'su', [`${DI}:3`]: 'revoir', [`${DI}:0`]: 'su', 'boite:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['mediane-quartiles:0'], cartes['polygone-cumule:0'], cartes['valeur-centrale:0'], cartes['transformer-donnees:1'], cartes['variance-ecart-type:0'], cartes['boite:1']], ['su', 'revoir', 'su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['mediane-quartiles:2'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: PO, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'mediane-quartiles', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(PO)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 4, k: kind(PO, 4) }, { i: 10, k: kind(PO, 10) }] } }, s: [cleDe(PO)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, PO, 4)
  const pB = cp.blocActuel(apres, PO, 10)
  egal([pA.section, pB.section], ['mediane-quartiles', 'polygone-cumule'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 4 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 10 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[PO].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[PO].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: DI, reponse: 'exemple', bloc: 20, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], ['transformer-donnees', 4], 'signalement (exemple Fahrenheit) → transformer les données, rang 4')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: PO, reponse: 'mot', bloc: null }).section, 'mediane-quartiles', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#boite`, `${SLUG}#${DI}`]), ['boite', ...ANCIENS[DI].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${PO}`]), ANCIENS[PO].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [DI], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[DI].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${PO}:15`, [{ t: 1 }]], [`d:${DI}:titre`, [{ t: 2 }]], ['d:boite:3', [{ t: 3 }]], [`d:${DI}:20`, [{ t: 4 }]]], blanches: { [`${PO}:15`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['mode:2'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:mode:2', 'd:variance-ecart-type:titre', 'd:boite:3', 'd:transformer-donnees:4'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [PO, 'boite'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[PO].heritiers, 'boite'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PO, 'boite']), [...ANCIENS[PO].heritiers, 'boite'], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of [PO, DI, 'moyenne']) {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === a)
    verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${a} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
      if (/polygone/i.test(sp.titre)) egal(t[0].split('/')[0], 'polygone-cumule', 'carnet : « Données en classes : le polygone… » → son point')
      if (/^Le mode/.test(sp.titre)) egal(t[0].split('/')[0], 'mode', 'carnet : « Le mode, sans aucun calcul » → son point')
      if (/^L'étendue/.test(sp.titre)) egal(t[0].split('/')[0], 'etendue', 'carnet : « L\'étendue » → son point')
      if (/^La variance/.test(sp.titre)) egal(t[0].split('/')[0], 'variance-ecart-type', 'carnet : « La variance et l\'écart-type » → son point')
      if (/^Transformer/.test(sp.titre)) egal(t[0].split('/')[0], 'transformer-donnees', 'carnet : « Transformer toutes les données… » → son point')
      if (/valeur manquante/.test(sp.titre)) egal(t[0], sp.id, 'carnet : sous-partie du point gardé inchangée')
    }
  }

  // Ordre des points du professeur (0023) : l'introduction n'était pas dans l'ordre enregistré.
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['revision', 'frequences', PO, 'histogramme', 'moyenne', 'boite', DI, 'tchebychev', 'comparaison'], masques: ['boite'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['vocabulaire', 'revision', 'frequences', 'mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale', 'histogramme', 'moyenne', 'boite', 'etendue', 'variance-ecart-type', 'transformer-donnees', 'tchebychev', 'comparaison'], 'ordre des points : héritiers à la place de l\'ancien point, le vocabulaire en tête')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 15 points, chacun une fois')
  egal(r.masques, ['boite'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [DI] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[DI].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')
  egal(cp.placerHeritiersIntroduction(apres, ['histogramme', 'frequences']), ['vocabulaire', 'histogramme', 'frequences'], 'placement : le point né de l\'introduction en tête (rien ne le précède dans le site)')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: PO, type: 'exercice', cle: 'gen33', parVariante: { a: 1 } }),
      Lg({ sectionId: PO, type: 'exercice', cle: 'gen110' }),
      Lg({ sectionId: PO, type: 'vraiFaux', cle: 'medianeQuartiles' }),
      Lg({ sectionId: PO, type: 'vraiFaux', cle: 'mode' }),
      Lg({ sectionId: DI, type: 'exercice', cle: 'gen34' }),
      Lg({ sectionId: DI, type: 'exercice', cle: 'gen108' }),
      Lg({ sectionId: DI, type: 'vraiFaux', cle: 'dispersion' }),
      Lg({ sectionId: DI, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: PO, type: 'formule', nombre: 2 }),
      Lg({ sectionId: DI, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'revision', type: 'vraiFaux', cle: 'vocabulaire' }),
      Lg({ sectionId: 'boite', type: 'exercice', cle: 'gen36' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen33'), ['mode×1'], 'plan : gen33 → mode (sa carte)')
  egal(lignes.find((l) => l.cle === 'gen33')?.parVariante, { a: 1 }, 'plan : gen33, variantes choisies gardées')
  egal(ou('exercice', 'gen110'), ['valeur-centrale×1'], 'plan : gen110 → valeur centrale')
  egal(ou('vraiFaux', 'medianeQuartiles'), ['mediane-quartiles×1'], 'plan : vrai/faux « médiane et quartiles » → son point')
  egal(ou('vraiFaux', 'mode'), ['mode×1'], 'plan : vrai/faux « mode » → mode')
  egal(ou('exercice', 'gen34'), ['variance-ecart-type×1'], 'plan : gen34 → variance')
  egal(ou('exercice', 'gen108'), ['transformer-donnees×1'], 'plan : gen108 → transformer les données')
  egal(ou('vraiFaux', 'dispersion'), ['variance-ecart-type×1'], 'plan : vrai/faux « dispersion » → variance')
  egal(ou('vraiFaux', 'vocabulaire'), ['revision×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', 'gen36'), ['boite×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  for (const a of [PO, DI]) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
  }
  for (const a of [PO, DI]) {
    // Démonstrations / exemples choisis un par un : chacun retrouvé dans le point de son bloc.
    const av = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(a)).filter((q) => q.id)
    const { lignes: ld } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'demonstration', nombre: av.length, choix: av.map((q) => q.id) })], [apres])
    egal(somme(ld.map((l) => l.choix?.length ?? 0)), av.length, `plan : exemples choisis de « ${a} », tous gardés`)
  }

  // Corrections du cours (0018) : anciens points ET ancienne introduction.
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${PO}/blocks/10/blocks/0/text`), 's:polygone-cumule/blocks/4/blocks/0/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${DI}/blocks/apres/16/0`), 's:transformer-donnees/blocks/apres/0/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${DI}/cartes/3/question`), 's:transformer-donnees/cartes/1/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${PO}/essentiel/0`), 's:mediane-quartiles/essentiel/0', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/1/text'), 's:vocabulaire/blocks/1/text', 'correction : paragraphe de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/2/items/0'), 's:vocabulaire/blocks/3/items/0', 'correction : rappel de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/apres/4/0'), 's:vocabulaire/blocks/apres/6/0', 'correction : ajout dans l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/apres/-1/0'), 's:vocabulaire/blocks/apres/-1/0', 'correction : ajout au début de l\'introduction → début du principal')
  egal(cc.traduireCibleCorrection(apres, 'intro/blocks/3/masque'), 's:vocabulaire/blocks/4/masque', 'correction : bloc masqué de l\'introduction')
  egal(cc.traduireCibleCorrection(apres, 's:boite/blocks/3/text'), 's:boite/blocks/3/text', 'correction : point gardé')
  egal(cc.traduireCibleCorrection(avant, 'intro/blocks/1/text'), 'intro/blocks/1/text', 'correction : chapitre qui a encore une introduction → cible inchangée')
  {
    const texte = cc.lireTexte(avant, 'intro/blocks/1/text')
    verifier(typeof texte === 'string' && texte.length > 20, 'correction : texte d\'origine du paragraphe de l\'introduction lu')
    const res = cc.appliquerCorrections(apres, [{ id: 'x', cible: 'intro/blocks/1/text', nature: 'texte', empreinte: cc.empreinteTexte(texte), valeur: 'Texte corrigé.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.appliquees.map((a) => a.cibleReelle), ['s:vocabulaire/blocks/1/text'], 'correction de l\'introduction appliquée à sa nouvelle place')
    egal(res.misesDeCote.length, 0, 'correction de l\'introduction : rien de mis de côté')
    egal(res.chapitre.sections.find((s) => s.id === 'vocabulaire').blocks[1].text, 'Texte corrigé.', 'correction de l\'introduction : texte remplacé')
    const texteEss = cc.lireTexte(avant, `s:${PO}/essentiel/0`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${PO}/essentiel/0`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Seuil corrigé.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.misesDeCote.length, 0, 'correction de « L\'essentiel » de position : appliquée (phrase gardée telle quelle)')
    const liste = await charger('/src/lib/correctionsCoursListe.ts')
    const lieu = liste.decrireCible(apres, 'intro/blocks/1/text', 'texte')
    verifier(/^Point 1/.test(lieu.titre) && lieu.ancre === '#vocabulaire', `correction de l'introduction décrite à sa place (${lieu.titre}, ${lieu.ancre})`)
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of [PO, DI]) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  verifier((textes.match(new RegExp(`${NIVEAU}/${SLUG}#variance-ecart-type\\]`, 'g')) ?? []).length === 4, 'les 4 liens « dispersion » des 5e et 6e (4h) visent la variance et l\'écart-type')
  verifier(textes.includes(`${NIVEAU}/${SLUG}#valeur-centrale]`), 'le lien « moyenne, mode et médiane » de la loi normale (6e 4h) vise « quelle valeur centrale »')
  verifier(textes.includes(`${NIVEAU}/${SLUG}#frequences]`) && textes.includes(`${NIVEAU}/${SLUG}#moyenne]`), 'les liens vers les points gardés ne changent pas')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
