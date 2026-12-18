// Vérification du redécoupage du 5e (4h) « Limites et asymptotes » (18/12/2026 : 5 points → 14 points), sur le mécanisme
// générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »). Premier redécoupage d'un chapitre de 5e (4h).
// Deux anciens points éclatés : `limites-calcul` (→ bornes-domaine, limite-en-un-reel, gauche-droite, limites-en-infini,
// operations-limites (principal), limites-polynome, rationnelle-en-un-reel, rationnelle-en-infini, expression-conjuguee) et
// `asymptote-oblique` (→ definir-asymptote, calcul-asymptote-oblique (principal)). Les 3 autres points gardent leur id et
// leurs blocs aux mêmes rangs (`etude-complete` : textes corrigés, règle exacte du point vide).
//
//   node scripts/verif-revision-points/purs-limites.mjs [commit-de-reference]   (défaut : ea327e1c, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements, liens des
//     autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'ea327e1c'
const SLUG = 'limites-asymptotes'
const NIVEAU = '5e-4h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const LC = 'limites-calcul'
const AO = 'asymptote-oblique'
const ANCIENS = {
  [LC]: {
    principal: 'operations-limites',
    heritiers: ['bornes-domaine', 'limite-en-un-reel', 'gauche-droite', 'limites-en-infini', 'operations-limites', 'limites-polynome', 'rationnelle-en-un-reel', 'rationnelle-en-infini', 'expression-conjuguee'],
  },
  [AO]: { principal: 'calcul-asymptote-oblique', heritiers: ['definir-asymptote', 'calcul-asymptote-oblique'] },
}
const POINTS_APRES = [...ANCIENS[LC].heritiers, ...ANCIENS[AO].heritiers, 'lecture-graphique', 'limites-contexte', 'etude-complete']
const P4 = 'Lire, interpréter, étudier'
const GARDES = {
  'lecture-graphique': { partie: P4, ajout: 0, cartes: 0 },
  'limites-contexte': { partie: P4, ajout: 0, cartes: 0 },
  'etude-complete': { partie: P4, ajout: 0, cartes: 0 },
}
// Champs d'en-tête d'un point gardé changés à dessein.
const CHAMPS_CHANGES = new Set(['etude-complete:essentiel'])
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (formules identiques).
const RETOUCHES = new Map([
  [`${LC}:12`, 'rappel « gauche ⁄ droite » : « les deux exemples d\'asymptote verticale du point [[#rationnelle-en-un-reel]] »'],
  [`${LC}:27`, 'démonstration « degrés égaux » : « le tableau du quotient (point [[#operations-limites]]) »'],
  [`${LC}:33`, 'intuition « point vide ou gouffre » : règle exacte (simplifier, puis la limite décide)'],
  ['lecture-graphique:8', 'démonstration : « comparaison des degrés, point [[#rationnelle-en-infini]] » au lieu de [[#limites-calcul]]'],
  ['etude-complete:2', 'méthode : « si oui, simplifie, puis calcule la limite : finie … point vide ; infinie … asymptote verticale »'],
  ['etude-complete:12', 'piège : un facteur peut rester au dénominateur après la simplification (renvoi au point [[#rationnelle-en-un-reel]])'],
  ['etude-complete:13', 'astuce : « point [[#calcul-asymptote-oblique]] » au lieu de [[#asymptote-oblique]]'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'bornes-domaine:4',
  'limite-en-un-reel:5',
  'gauche-droite:3',
  'limites-en-infini:0', 'limites-en-infini:1', 'limites-en-infini:3', 'limites-en-infini:4', 'limites-en-infini:5',
  'operations-limites:8', 'operations-limites:10',
  'limites-polynome:2', 'limites-polynome:3',
  'rationnelle-en-un-reel:1', 'rationnelle-en-un-reel:2', 'rationnelle-en-un-reel:3', 'rationnelle-en-un-reel:11', 'rationnelle-en-un-reel:12',
  'rationnelle-en-infini:1',
  'expression-conjuguee:0',
  'definir-asymptote:5', 'definir-asymptote:6', 'definir-asymptote:7', 'definir-asymptote:8',
  'calcul-asymptote-oblique:13',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 7
// Corrigés de compréhension corrigés à dessein (règle exacte du point vide) : repérés par le début de l'énoncé.
const COMPREHENSION_CORRIGEES = ['Quelle est la différence entre un « point vide »', 'Pourquoi faut-il tester le numérateur']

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
const sansCorrigesRetouches = (q) => (COMPREHENSION_CORRIGEES.some((d) => JSON.stringify(q.enonce).includes(d)) ? { enonce: q.enonce, corrige: '<retouché>' } : q)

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
copier('src/lib/questionsFormules/__ancien__niveau5e.ts', git('src/lib/questionsFormules/niveau5e.ts'))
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
  const formulesModule = await charger('/src/lib/questionsFormules/__ancien__niveau5e.ts')
  const formulesAvant = Object.values(formulesModule).find((v) => v && v[SLUG])
  const payloadAvant = await charger('/src/lib/__ancien__evaluationPayload.ts')
  const anciensPoints = avant.sections
  const sectionAvant = (id) => anciensPoints.find((s) => s.id === id)
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, [LC, AO, 'lecture-graphique', 'limites-contexte', 'etude-complete'], 'points d\'avant (5)')
  egal(avant.intro, undefined, 'le chapitre d\'avant n\'avait pas d\'introduction')
  egal(apres.intro, undefined, 'le chapitre n\'a pas d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (14)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 14')
  egal([...new Set(apres.sections.map((s) => s.partie))], ['Qu\'est-ce qu\'une limite ?', 'Calculer une limite', 'Les asymptotes', P4], 'quatre parties, dans l\'ordre')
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
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) {
        if (CHAMPS_CHANGES.has(`${s.id}:${champ}`)) {
          verifier(JSON.stringify(sectionBrute(s.id)[champ]) !== JSON.stringify(s[champ]), `${s.id} : « ${champ} » changé à dessein`)
          continue
        }
        egal(sectionBrute(s.id)[champ] ?? null, s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      }
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
    }
  }
  {
    const ess = sectionBrute('etude-complete').essentiel
    const essAvant = sectionAvant('etude-complete').essentiel
    egal([ess[0], ess[2]], [essAvant[0], essAvant[2]], 'etude-complete : phrases 1 et 3 de « L\'essentiel » inchangées')
    verifier(/infinie, c'est une asymptote verticale/.test(ess[1]) && !/la limite est finie\.$/.test(ess[1]), 'etude-complete : « L\'essentiel » 2 dit la règle exacte du point vide')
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
  egal(ajoutes, NOUVEAUX, 'blocs nouveaux : exactement ceux annoncés')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    egal(cp.ancienPoint(apres, a)?.length, sectionAvant(a).blocks.length, `ancien point « ${a} » reconstitué (${sectionAvant(a).blocks.length} blocs)`)
    egal(cp.pointsActuels(apres, a), heritiers, `« ${a} » → ses héritiers`)
    egal(cp.pointActuel(apres, a), ANCIENS[a].principal, `« ${a} » → héritier principal`)
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      verifier(rangs.length > 0, `${h} : reprend au moins un bloc de « ${a} »`)
      if (!ORDRE_CHANGE.has(h)) egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
    }
  }
  // L'héritier principal reprend des phrases de « L'essentiel » d'avant mot pour mot quand il le peut.
  egal(sectionBrute('calcul-asymptote-oblique').essentiel.slice(1), sectionAvant(AO).essentiel.slice(1), 'asymptote oblique : phrases 2 et 3 de « L\'essentiel » gardées à leur rang')
  egal(sectionBrute('definir-asymptote').essentiel[0], sectionAvant(AO).essentiel[0], 'définir une asymptote : phrase 1 de « L\'essentiel » de l\'ancien point reprise')

  // Questions « Formule », démonstrations, compréhension : toutes retrouvées dans un héritier.
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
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
  {
    const tousHeritiers = [...new Set(Object.values(ANCIENS).flatMap((x) => x.heritiers))]
    const comp = (pl, sec) => pl.deriveQuestionsComprehension(SLUG, sec).map((q) => JSON.stringify(sansCorrigesRetouches(q)))
    const compAvant = [LC, AO].flatMap((a) => comp(payloadAvant, a))
    const compApres = tousHeritiers.flatMap((h) => comp(payload, h))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const g of Object.keys(GARDES)) {
      egal(comp(payload, g), comp(payloadAvant, g), `compréhension du point gardé « ${g} » inchangée (corrigé du point vide mis à part)`)
      egal(QUESTIONS_FORMULES[SLUG][g], formulesAvant[SLUG][g], `« Formule » du point gardé « ${g} » inchangée`)
    }
    const corriges = [...tousHeritiers, ...Object.keys(GARDES)].flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h)).filter((q) => COMPREHENSION_CORRIGEES.some((d) => JSON.stringify(q.enonce).includes(d)))
    egal(corriges.length, 2, 'deux corrigés de compréhension retouchés (point vide)')
    verifier(corriges.every((q) => /reste au dénominateur/.test(JSON.stringify(q.corrige))), 'corrigés retouchés : un facteur peut rester au dénominateur')
  }
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')
  {
    const exemplesNouveaux = apres.sections.flatMap((s) => s.blocks.filter((b, i) => (b.kind === 'exemple' || b.kind === 'exempleLibre') && ajoutes.includes(`${s.id}:${i}`)))
    egal(exemplesNouveaux.length, EXEMPLES_NOUVEAUX, `${EXEMPLES_NOUVEAUX} exemples nouveaux, chacun avec son énoncé soigné`)
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, 'etude-complete'), 'etude-complete', 'point gardé « etude-complete »')
  egal(cp.blocActuel(apres, LC, 0), { section: 'bornes-domaine', rang: 0 }, 'vidéo d\'introduction → bornes du domaine')
  egal(cp.blocActuel(apres, LC, 1), { section: 'limite-en-un-reel', rang: 0 }, 'vidéo « notion de limite » → limite en un réel')
  egal(cp.blocActuel(apres, LC, 2), { section: 'operations-limites', rang: 0 }, 'vidéo des formes indéterminées → opérations')
  egal(cp.blocActuel(apres, LC, 3), { section: 'rationnelle-en-infini', rang: 0 }, 'vidéo « ∞⁄∞ » → rationnelle en l\'infini')
  egal(cp.blocActuel(apres, LC, 4), { section: 'rationnelle-en-un-reel', rang: 0 }, 'vidéo « point vide ou asymptote » → rationnelle en un réel')
  egal(cp.blocActuel(apres, LC, 15), { section: 'limites-en-infini', rang: 2 }, 'parachutiste → limite en l\'infini, après les blocs nouveaux')
  egal(cp.blocActuel(apres, LC, 22), { section: 'operations-limites', rang: 7 }, 'tableau du quotient → opérations')
  egal(cp.blocActuel(apres, LC, 23), { section: 'rationnelle-en-un-reel', rang: 4 }, 'exemple 0⁄0 → rationnelle en un réel, après la méthode et le tableau')
  egal(cp.blocActuel(apres, LC, 31), { section: 'gauche-droite', rang: 1 }, 'exemple du saut → gauche et droite')
  egal(cp.blocActuel(apres, LC, 40), { section: 'limite-en-un-reel', rang: 6 }, 'Weierstrass → fin de la limite en un réel')
  egal(cp.blocActuel(apres, LC, 41), { section: 'rationnelle-en-infini', rang: 6 }, 'carte 5gen20 → rationnelle en l\'infini')
  egal(cp.blocActuel(apres, LC, 43), { section: 'expression-conjuguee', rang: 5 }, 'carte 5gen64 → expression conjuguée')
  egal(cp.blocActuel(apres, LC, 44), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, AO, 0), { section: 'definir-asymptote', rang: 0 }, 'vidéo « définir une asymptote » → son point')
  egal(cp.blocActuel(apres, AO, 1), { section: 'calcul-asymptote-oblique', rang: 0 }, 'vidéo de l\'asymptote oblique → son point')
  egal(cp.blocActuel(apres, AO, 18), { section: 'calcul-asymptote-oblique', rang: 14 }, 'carte 5gen21 → fin de l\'asymptote oblique')
  egal(cp.blocActuel(apres, 'etude-complete', 9), { section: 'etude-complete', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${LC}:titre`), 'operations-limites:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${AO}:essentiel`), 'calcul-asymptote-oblique:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${LC}:25~2`), 'rationnelle-en-infini:3~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${LC}:carte3`), 'expression-conjuguee:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'etude-complete:5'), 'etude-complete:5', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [LC, 'lecture-graphique'], derniere: AO }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[LC].heritiers, 'lecture-graphique'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'calcul-asymptote-oblique', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${LC}:0`]: 'su', [`${LC}:1`]: 'revoir', [`${LC}:2`]: 'su', [`${LC}:3`]: 'revoir', [`${AO}:2`]: 'su', 'etude-complete:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['rationnelle-en-un-reel:0'], cartes['rationnelle-en-infini:0'], cartes['rationnelle-en-un-reel:1'], cartes['expression-conjuguee:0'], cartes['calcul-asymptote-oblique:2'], cartes['etude-complete:1']], ['su', 'revoir', 'su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['operations-limites:0'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: LC, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'operations-limites', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(LC)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 18, k: kind(LC, 18) }, { i: 36, k: kind(LC, 36) }] } }, s: [cleDe(LC)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, LC, 18)
  const pB = cp.blocActuel(apres, LC, 36)
  egal([pA.section, pB.section], ['operations-limites', 'rationnelle-en-un-reel'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 18 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 36 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[LC].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[LC].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: AO, reponse: 'exemple', bloc: 13, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['calcul-asymptote-oblique', 8], 'signalement (exemple « dénominateur de degré 2 ») → asymptote oblique, rang 8')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: LC, reponse: 'mot', bloc: null }).section, 'operations-limites', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#etude-complete`, `${SLUG}#${AO}`]), ['etude-complete', ...ANCIENS[AO].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${LC}`]), ANCIENS[LC].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [AO], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[AO].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${LC}:34`, [{ t: 1 }]], [`d:${AO}:titre`, [{ t: 2 }]], ['d:etude-complete:4', [{ t: 3 }]], [`d:${AO}:8`, [{ t: 4 }]]], blanches: { [`${LC}:34`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['rationnelle-en-un-reel:6'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:rationnelle-en-un-reel:6', 'd:calcul-asymptote-oblique:titre', 'd:etude-complete:4', 'd:calcul-asymptote-oblique:3'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [AO, 'etude-complete'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[AO].heritiers, 'etude-complete'], 'impression : points cochés')

  // Carnet (séances) : point entier. Les anciens points n'avaient aucun sous-titre (pas de sous-partie à suivre).
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [LC, 'etude-complete']), [...ANCIENS[LC].heritiers, 'etude-complete'], 'carnet : point entier → héritiers')
  for (const a of [LC, AO]) egal(carnet.structureChapitre(avant, null).find((x) => x.id === a)?.sousParties.length ?? 0, 0, `carnet : « ${a} » n'avait aucune sous-partie`)
  egal(carnet.traduireParties(NIVEAU, SLUG, [AO]), ANCIENS[AO].heritiers, 'carnet : asymptote oblique → ses deux héritiers')

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['etude-complete', AO, LC, 'lecture-graphique', 'limites-contexte'], masques: ['lecture-graphique'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['etude-complete', ...ANCIENS[AO].heritiers, ...ANCIENS[LC].heritiers, 'lecture-graphique', 'limites-contexte'], 'ordre des points : héritiers à la place de l\'ancien point')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 14 points, chacun une fois')
  egal(r.masques, ['lecture-graphique'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [LC] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[LC].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: LC, type: 'exercice', cle: '5gen20', parVariante: { a: 1 } }),
      Lg({ sectionId: LC, type: 'exercice', cle: '5gen64' }),
      Lg({ sectionId: LC, type: 'vraiFaux', cle: 'reconnaissanceEtCalcul' }),
      Lg({ sectionId: LC, type: 'vraiFaux', cle: 'operationsEtFormes' }),
      Lg({ sectionId: LC, type: 'vraiFaux', cle: 'gaucheDroiteExistence' }),
      Lg({ sectionId: AO, type: 'exercice', cle: '5gen21' }),
      Lg({ sectionId: AO, type: 'vraiFaux', cle: 'asymptoteOblique' }),
      Lg({ sectionId: LC, type: 'demonstration', nombre: 3 }),
      Lg({ sectionId: LC, type: 'formule', nombre: 2 }),
      Lg({ sectionId: AO, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'etude-complete', type: 'vraiFaux', cle: 'piegesClassiques' }),
      Lg({ sectionId: 'etude-complete', type: 'exercice', cle: '5gen24' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '5gen20'), ['rationnelle-en-infini×1'], 'plan : 5gen20 → rationnelle en l\'infini (sa carte)')
  egal(lignes.find((l) => l.cle === '5gen20')?.parVariante, { a: 1 }, 'plan : 5gen20, variantes choisies gardées')
  egal(ou('exercice', '5gen64'), ['expression-conjuguee×1'], 'plan : 5gen64 → expression conjuguée')
  egal(ou('vraiFaux', 'reconnaissanceEtCalcul'), ['rationnelle-en-infini×1'], 'plan : vrai/faux « reconnaissance et calcul » → point de 5gen20')
  egal(ou('vraiFaux', 'operationsEtFormes'), ['operations-limites×1'], 'plan : vrai/faux « opérations et formes » → opérations')
  egal(ou('vraiFaux', 'gaucheDroiteExistence'), ['gauche-droite×1'], 'plan : vrai/faux « gauche, droite et existence » → gauche et droite')
  egal(ou('exercice', '5gen21'), ['calcul-asymptote-oblique×1'], 'plan : 5gen21 → asymptote oblique')
  egal(ou('vraiFaux', 'asymptoteOblique'), ['calcul-asymptote-oblique×1'], 'plan : vrai/faux « asymptote oblique » → asymptote oblique')
  egal(ou('vraiFaux', 'piegesClassiques'), ['etude-complete×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', '5gen24'), ['etude-complete×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 3, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const labels = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && ['reconnaissanceEtCalcul', 'asymptoteOblique'].includes(t.quizTheme)).map((t) => t.label)
    egal(labels, ['Reconnaissance et calcul', 'Asymptote oblique'], 'thèmes vrai ⁄ faux déplacés : libellé explicite (plus le titre du nouveau point)')
  }
  for (const a of [LC, AO]) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
  }
  for (const a of [LC, AO]) {
    // Démonstrations / exemples choisis un par un : chacun retrouvé dans le point de son bloc.
    const av = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(a)).filter((q) => q.id)
    const { lignes: ld } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'demonstration', nombre: av.length, choix: av.map((q) => q.id) })], [apres])
    egal(somme(ld.map((l) => l.choix?.length ?? 0)), av.length, `plan : exemples choisis de « ${a} », tous gardés`)
  }

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${LC}/blocks/9/items/0`), 's:limite-en-un-reel/blocks/2/items/0', 'correction : rappel « définition intuitive » déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${LC}/blocks/apres/36/0`), 's:rationnelle-en-un-reel/blocks/apres/8/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${LC}/cartes/1/question`), 's:rationnelle-en-infini/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${AO}/essentiel/1`), 's:calcul-asymptote-oblique/essentiel/1', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, `s:${AO}/blocks/3/items/2`), 's:definir-asymptote/blocks/2/items/2', 'correction : définition d\'une asymptote')
  egal(cc.traduireCibleCorrection(apres, 's:lecture-graphique/blocks/3/text'), 's:lecture-graphique/blocks/3/text', 'correction : point gardé')
  {
    const texteEss = cc.lireTexte(avant, `s:${AO}/essentiel/1`)
    const res = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${AO}/essentiel/1`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Phrase corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.misesDeCote.length, 0, 'correction de « L\'essentiel » de l\'asymptote oblique : appliquée (phrase gardée telle quelle)')
    const texteBloc = cc.lireTexte(avant, `s:${LC}/blocks/9/items/0`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'z', cible: `s:${LC}/blocks/9/items/0`, nature: 'texte', empreinte: cc.empreinteTexte(texteBloc), valeur: 'Définition corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.appliquees.map((a) => a.cibleReelle), ['s:limite-en-un-reel/blocks/2/items/0'], 'correction d\'un bloc déplacé appliquée à sa nouvelle place')
    egal(res2.chapitre.sections.find((s) => s.id === 'limite-en-un-reel').blocks[2].items[0], 'Définition corrigée.', 'correction : texte remplacé')
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of [LC, AO]) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  const compte = (id) => (textes.match(new RegExp(`${NIVEAU}/${SLUG}#${id}[\\]"|]`, 'g')) ?? []).length
  egal(compte('limite-en-un-reel'), 4, 'dérivées : 4 liens vers « limite en un réel » (définition de la limite)')
  egal(compte('operations-limites'), 4, 'dérivées, suites, 6e (4h) : 4 liens vers « opérations et formes indéterminées »')
  egal(compte('expression-conjuguee'), 1, 'dérivées : 1 lien vers « expression conjuguée »')
  egal(compte('calcul-asymptote-oblique'), 2, 'dérivées : 2 liens vers l\'asymptote oblique')
  verifier(compte('etude-complete') >= 4 && compte('lecture-graphique') >= 1, 'les liens vers les points gardés ne changent pas')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
