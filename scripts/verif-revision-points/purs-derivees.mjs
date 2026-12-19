// Vérification du redécoupage du 5e (4h) « Dérivées et applications » (19/12/2026 : 11 points → 18 points), sur le
// mécanisme générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »). Deuxième redécoupage d'un chapitre de 5e (4h).
// Quatre anciens points éclatés : `definition-derivee` (→ taux-moyen, derivee-en-un-point (principal)), `tangentes`
// (→ tangente-equation (principal), approximation-affine), `fonction-derivee` (→ taux-moyen, derivabilite (principal),
// interpreter-derivee, derivees-de-reference, somme-produit-quotient, regle-chaine) et `signe-derivees` (→ derivabilite,
// sens-variation (principal), concavite). Les 7 autres points gardent leur id et leurs blocs aux mêmes rangs.
//
//   node scripts/verif-revision-points/purs-derivees.mjs [commit-de-reference]   (défaut : e091cc22, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet (points et sous-parties), ordre des points, plans d'évaluation, corrections du cours,
//     signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'e091cc22'
const SLUG = 'derivees-applications'
const NIVEAU = '5e-4h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const DD = 'definition-derivee'
const TG = 'tangentes'
const FD = 'fonction-derivee'
const SD = 'signe-derivees'
const ANCIENS = {
  [DD]: { principal: 'derivee-en-un-point', heritiers: ['taux-moyen', 'derivee-en-un-point'] },
  [TG]: { principal: 'tangente-equation', heritiers: ['tangente-equation', 'approximation-affine'] },
  [FD]: { principal: 'derivabilite', heritiers: ['taux-moyen', 'derivabilite', 'interpreter-derivee', 'derivees-de-reference', 'somme-produit-quotient', 'regle-chaine'] },
  [SD]: { principal: 'sens-variation', heritiers: ['derivabilite', 'sens-variation', 'concavite'] },
}
const P3 = 'Signe de f′ et de f″ : étudier une fonction'
const P4 = 'Optimiser et modéliser'
const GARDES = {
  'etude-locale': { partie: P3, ajout: 1, cartes: 0 },
  'lecture-graphique-derivees': { partie: P3, ajout: 1, cartes: 0 },
  'etudier-fonction': { partie: P3, ajout: 0, cartes: 0 },
  'optimisation-geometrique': { partie: P4, ajout: 1, cartes: 0 },
  'contexte-economique': { partie: P4, ajout: 0, cartes: 0 },
  'extrema-bornes': { partie: P4, ajout: 0, cartes: 0 },
  'vitesse-position': { partie: P4, ajout: 0, cartes: 0 },
}
const POINTS_APRES = ['taux-moyen', 'derivee-en-un-point', 'tangente-equation', 'approximation-affine', 'derivabilite', 'interpreter-derivee', 'derivees-de-reference', 'somme-produit-quotient', 'regle-chaine', 'sens-variation', 'concavite', ...Object.keys(GARDES)]
const PARTIES = ['Le nombre dérivé et la tangente', 'La fonction dérivée et ses règles', P3, P4]
const CHAMPS_CHANGES = new Set()
// « Fonctions : rappels et compléments » redécoupé après ce chapitre (19/12/2026) : ses nouveaux ids, cités par les `utilise`
// des points gardés, sont ramenés à l'ancien point (`contexte`) avant de comparer.
const VERS_AVANT_COMP = { 'isoler-reinjecter': 'contexte', 'cout-recette-profit': 'contexte' }
// « Trigonométrie » redécoupé à son tour (19/12/2026) : le lien vers `#arcs-secteurs` suit le point du radian.
const VERS_AVANT_TRIGO = { radian: 'arcs-secteurs' }
const versAvantComp = (u) =>
  u?.map((e) => ({
    ...e,
    cible: e.cible
      .replace(/(5e-4h\/fonctions-composees#)([a-z-]+)/, (m, d, id) => d + (VERS_AVANT_COMP[id] ?? id))
      .replace(/(5e-4h\/trigonometrie#)([a-z-]+)/, (m, d, id) => d + (VERS_AVANT_TRIGO[id] ?? id)),
  }))

// Textes retouchés à dessein (formules identiques) : renvois `[[#…]]` vers les nouveaux points, règle exacte du point vide.
const RETOUCHES = new Map([
  [`${DD}:13`, 'contrôle par la règle de la chaîne : « point [[#regle-chaine]] »'],
  [`${TG}:3`, 'rappel « équation de la tangente » : « point [[#derivee-en-un-point]] »'],
  [`${TG}:4`, 'rappel « dériver un polynôme dès maintenant » : points [[#somme-produit-quotient]] et [[#derivee-en-un-point]]'],
  [`${TG}:9`, 'attention « tangente ≠ sécante » : taux d\'accroissement du point [[#taux-moyen]]'],
  [`${FD}:3`, 'rappel « fonction dérivée » : « point [[#derivee-en-un-point]] »'],
  [`${FD}:12`, 'démonstration 1⁄x et √x : « méthode du point [[#derivee-en-un-point]] »'],
  [`${FD}:16`, 'démonstration du produit : « dérivable donc continue (point [[#derivabilite]]) »'],
  [`${FD}:18`, 'démonstration du quotient : « tableau de la règle de la chaîne, point [[#regle-chaine]] » au lieu de « plus bas »'],
  [`${SD}:1`, 'paragraphe d\'entrée : renvois aux points 2, 3, 8 et 9'],
  [`${SD}:3`, 'rappel « signe de f′ » : « vus au point [[#derivabilite]] » au lieu de « vus plus bas »'],
  ['etude-locale:2', 'exemple « tableau complet » : la cubique x³ − 3x est au point [[#concavite]]'],
  ['lecture-graphique-derivees:1', 'paragraphe : « points [[#sens-variation,#concavite,#etude-locale]] »'],
  ['lecture-graphique-derivees:2', 'méthode : point anguleux au point [[#derivabilite]]'],
  ['etudier-fonction:5', 'astuce : règle exacte du point vide (simplifier, puis la limite décide) au lieu du « test du numérateur »'],
  ['contexte-economique:9', 'démonstration Rm = Cm : « B′(x) = 0 (point [[#sens-variation]]) »'],
  ['vitesse-position:1', 'rappel : « sens de variation (point [[#sens-variation]]) »'],
  ['vitesse-position:6', 'tableau « fonction ⁄ variable ⁄ dérivée » : « (point [[#contexte-economique]]) » au lieu de « (section 9) » écrit en clair'],
  ['vitesse-position:9', 'astuce : « comme pour tout extremum (point [[#sens-variation]]) »'],
])
// Figures retouchées le 19/12/2026 (étiquettes posées à la main par `textLabels`, courbes bornées par `xMin` ⁄ `xMax`, fenêtre) :
// SEULS les champs de l'illustration changent — le reste du bloc (texte, formules, rang) est comparé à l'identique.
const FIGURES_RETOUCHEES = new Set([
  'definition-derivee:4', 'tangentes:5', 'tangentes:11', 'signe-derivees:5', 'signe-derivees:13', 'etude-locale:4', 'etude-locale:11',
  'lecture-graphique-derivees:3', 'lecture-graphique-derivees:5', 'lecture-graphique-derivees:7', 'etudier-fonction:3', 'etudier-fonction:6',
  'optimisation-geometrique:2', 'optimisation-geometrique:9', 'contexte-economique:5', 'extrema-bornes:3', 'vitesse-position:3', 'vitesse-position:4',
])
const sansFigure = (b) => JSON.stringify({ ...b, illustration: undefined, illustrations: undefined })
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'taux-moyen:0', 'taux-moyen:2', 'taux-moyen:3', 'taux-moyen:4', 'taux-moyen:5',
  'tangente-equation:6', 'tangente-equation:7', 'tangente-equation:17',
  'interpreter-derivee:5',
  'derivees-de-reference:0', 'derivees-de-reference:4', 'derivees-de-reference:5',
  'somme-produit-quotient:14',
  'regle-chaine:0', 'regle-chaine:7', 'regle-chaine:8', 'regle-chaine:9',
  'sens-variation:4',
  'concavite:3', 'concavite:5', 'concavite:6', 'concavite:7',
  'etude-locale:16', 'lecture-graphique-derivees:11', 'optimisation-geometrique:16',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 10
// Question « Formule » nouvelle (point né du découpage).
const FORMULES_NOUVELLES = ['taux-moyen']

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
  egal(idsAvant, [DD, TG, FD, SD, ...Object.keys(GARDES)], 'points d\'avant (11)')
  egal(apres.intro, undefined, 'le chapitre n\'a pas d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (18)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 18')
  egal([...new Set(apres.sections.map((s) => s.partie))], PARTIES, 'quatre parties, dans l\'ordre')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  const figuresRetouchees = []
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
        verifier(!FIGURES_RETOUCHEES.has(cle), `${cle} : figure retouchée annoncée mais bloc identique`)
      } else if (FIGURES_RETOUCHEES.has(cle) && !RETOUCHES.has(cle)) {
        egal(sansFigure(nouveau), sansFigure(b), `${cle} : seule la figure change`)
        figuresRetouchees.push(cle)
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
        const apresChamp = champ === 'utilise' ? versAvantComp(sectionBrute(s.id)[champ]) : sectionBrute(s.id)[champ]
        egal(apresChamp ?? null, s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      }
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
  egal(FIGURES_RETOUCHEES.size, figuresRetouchees.length, 'toutes les figures retouchées annoncées le sont')
  {
    const astuce = JSON.stringify(sectionBrute('etudier-fonction').blocks[5])
    verifier(!/test du numérateur/.test(astuce) && /infinie, c'est une asymptote verticale/.test(astuce.replace(/\\'/g, "'")), 'étudier une fonction : l\'astuce dit la règle exacte du point vide')
    verifier(!/section [0-9]/.test(JSON.stringify(apresBrut.sections)), 'plus aucun « section n » écrit en clair dans les points')
  }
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
      egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
    }
  }
  // Les héritiers reprennent les phrases de « L'essentiel » d'avant mot pour mot (les principaux à leur rang).
  egal(sectionBrute('derivee-en-un-point').essentiel, sectionAvant(DD).essentiel, 'nombre dérivé : « L\'essentiel » d\'avant gardé en entier')
  egal(sectionBrute('tangente-equation').essentiel, sectionAvant(TG).essentiel.slice(0, 2), 'tangente : phrases 1 et 2 de « L\'essentiel » à leur rang')
  egal(sectionBrute('approximation-affine').essentiel[0], sectionAvant(TG).essentiel[2], 'approximation affine : phrase 3 de « L\'essentiel » des tangentes reprise')
  egal(sectionBrute('derivabilite').essentiel[0], sectionAvant(FD).essentiel[0], 'dérivabilité : phrase 1 de « L\'essentiel » de la fonction dérivée, à son rang')
  egal(sectionBrute('derivabilite').essentiel[1], sectionAvant(SD).essentiel[2], 'dérivabilité : phrase 3 de « L\'essentiel » du signe des dérivées reprise')
  egal(sectionBrute('interpreter-derivee').essentiel[1], sectionAvant(FD).essentiel[2], 'interpréter : phrase 3 de « L\'essentiel » de la fonction dérivée reprise')
  egal(sectionBrute('sens-variation').essentiel[0], sectionAvant(SD).essentiel[0], 'sens de variation : phrase 1 de « L\'essentiel », à son rang')
  egal(sectionBrute('concavite').essentiel[0], sectionAvant(SD).essentiel[1], 'concavité : phrase 2 de « L\'essentiel » du signe des dérivées reprise')

  // Questions « Formule », démonstrations, compréhension : toutes retrouvées dans un héritier.
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    const ids = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    verifier(ids.length > 0, `questions « Formule » de « ${a} » lues`)
    for (const id of ids) {
      const trouve = heritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => q.id === id))
      verifier(trouve.length === 1, `question « Formule » ${id} : dans ${trouve.length} héritier(s)`)
    }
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
    const formulesEnPlus = tousHeritiers.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => !Object.keys(ANCIENS).some((a) => (formulesAvant[SLUG]?.[a] ?? []).some((x) => x.id === q.id))))
    egal(formulesEnPlus, FORMULES_NOUVELLES, 'une seule question « Formule » nouvelle : le taux moyen')
    const comp = (pl, sec) => pl.deriveQuestionsComprehension(SLUG, sec).map((q) => JSON.stringify(q))
    const compAvant = Object.keys(ANCIENS).flatMap((a) => comp(payloadAvant, a))
    const compApres = tousHeritiers.flatMap((h) => comp(payload, h))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const g of Object.keys(GARDES)) {
      egal(comp(payload, g), comp(payloadAvant, g), `compréhension du point gardé « ${g} » inchangée`)
      egal(QUESTIONS_FORMULES[SLUG][g] ?? null, formulesAvant[SLUG][g] ?? null, `« Formule » du point gardé « ${g} » inchangée`)
    }
  }
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')
  {
    const exemplesNouveaux = apres.sections.flatMap((s) => s.blocks.filter((b, i) => (b.kind === 'exemple' || b.kind === 'exempleLibre') && ajoutes.includes(`${s.id}:${i}`)))
    egal(exemplesNouveaux.length, EXEMPLES_NOUVEAUX, `${EXEMPLES_NOUVEAUX} exemples nouveaux, chacun avec son énoncé soigné`)
  }

  // ------------------------------------------------------------------ (b) correspondance des clés
  for (const g of Object.keys(GARDES)) egal(cp.pointActuel(apres, g), g, `point gardé « ${g} »`)
  egal(cp.blocActuel(apres, DD, 0), { section: 'derivee-en-un-point', rang: 0 }, 'vidéo du nombre dérivé → son point, même rang')
  egal(cp.blocActuel(apres, DD, 15), { section: 'derivee-en-un-point', rang: 15 }, 'carte 5gen26 → nombre dérivé, même rang')
  egal(cp.blocActuel(apres, DD, 16), { section: 'taux-moyen', rang: 6 }, 'radar fixe ⁄ radar-tronçon → taux de variation')
  egal(cp.blocActuel(apres, DD, 17), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, TG, 13), { section: 'tangente-equation', rang: 15 }, 'démonstration « racine double » → tangente, après la méthode du tracé')
  egal(cp.blocActuel(apres, TG, 14), { section: 'approximation-affine', rang: 0 }, 'sous-titre « meilleure approximation » → approximation affine')
  egal(cp.blocActuel(apres, TG, 19), { section: 'tangente-equation', rang: 16 }, 'Barrow → tangente')
  egal(cp.blocActuel(apres, TG, 21), { section: 'approximation-affine', rang: 5 }, 'carte 5gen68 → approximation affine')
  egal(cp.blocActuel(apres, TG, 22), { section: 'tangente-equation', rang: 19 }, 'carte 5gen73 → tangente')
  egal(cp.blocActuel(apres, FD, 0), { section: 'derivabilite', rang: 0 }, 'vidéo « la fonction dérivée » → dérivabilité')
  egal(cp.blocActuel(apres, FD, 1), { section: 'somme-produit-quotient', rang: 0 }, 'vidéo « règles de dérivation » → somme, produit, quotient')
  egal(cp.blocActuel(apres, FD, 2), { section: 'taux-moyen', rang: 1 }, 'intuition « tu connais déjà ça » → taux de variation')
  egal(cp.blocActuel(apres, FD, 9), { section: 'interpreter-derivee', rang: 4 }, 'exemple de la serre → interpréter')
  egal(cp.blocActuel(apres, FD, 12), { section: 'derivees-de-reference', rang: 3 }, 'démonstration 1⁄x et √x → dérivées de référence')
  egal(cp.blocActuel(apres, FD, 24), { section: 'somme-produit-quotient', rang: 8 }, 'exemple du produit → somme, produit, quotient')
  egal(cp.blocActuel(apres, FD, 30), { section: 'regle-chaine', rang: 5 }, 'exemple (2x − 1)³ → règle de la chaîne')
  egal(cp.blocActuel(apres, FD, 35), { section: 'regle-chaine', rang: 13 }, 'carte 5gen27 → règle de la chaîne')
  egal(cp.blocActuel(apres, FD, 36), { section: 'interpreter-derivee', rang: 6 }, 'carte 5gen70 → interpréter')
  egal(cp.blocActuel(apres, SD, 5), { section: 'concavite', rang: 1 }, 'exemple de la cubique → concavité')
  egal(cp.blocActuel(apres, SD, 8), { section: 'sens-variation', rang: 6 }, 'démonstration « extremum ⟹ f′ = 0 » → sens de variation')
  egal(cp.blocActuel(apres, SD, 16), { section: 'derivabilite', rang: 7 }, 'carte 5gen75 → dérivabilité')
  egal(cp.blocActuel(apres, 'etude-locale', 9), { section: 'etude-locale', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${DD}:titre`), 'derivee-en-un-point:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${FD}:essentiel`), 'derivabilite:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${FD}:24~2`), 'somme-produit-quotient:8~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${FD}:carte2`), 'regle-chaine:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'etude-locale:5'), 'etude-locale:5', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [DD, 'etude-locale'], derniere: FD }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[DD].heritiers, 'etude-locale'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'derivabilite', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${DD}:0`]: 'su', [`${TG}:3`]: 'revoir', [`${FD}:2`]: 'su', [`${SD}:3`]: 'revoir', 'etude-locale:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['derivee-en-un-point:0'], cartes['approximation-affine:0'], cartes['regle-chaine:0'], cartes['derivabilite:1'], cartes['etude-locale:1']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['taux-moyen:0'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: SD, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'sens-variation', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(FD)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 24, k: kind(FD, 24) }, { i: 30, k: kind(FD, 30) }] } }, s: [cleDe(FD)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, FD, 24)
  const pB = cp.blocActuel(apres, FD, 30)
  egal([pA.section, pB.section], ['somme-produit-quotient', 'regle-chaine'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 24 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 30 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[FD].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[FD].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: SD, reponse: 'exemple', bloc: 5, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['concavite', 1], 'signalement (exemple de la cubique) → concavité, rang 1')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: SD, reponse: 'mot', bloc: null }).section, 'sens-variation', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#etude-locale`, `${SLUG}#${TG}`]), ['etude-locale', ...ANCIENS[TG].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${FD}`]), ANCIENS[FD].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [TG], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[TG].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${FD}:24`, [{ t: 1 }]], [`d:${TG}:titre`, [{ t: 2 }]], ['d:etude-locale:4', [{ t: 3 }]], [`d:${SD}:5`, [{ t: 4 }]]], blanches: { [`${FD}:24`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['somme-produit-quotient:8'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:somme-produit-quotient:8', 'd:tangente-equation:titre', 'd:etude-locale:4', 'd:concavite:1'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [TG, 'etude-locale'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[TG].heritiers, 'etude-locale'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties (les trois sous-titres de la fonction dérivée, celui des tangentes).
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [FD, 'etude-locale']), [...ANCIENS[FD].heritiers, 'etude-locale'], 'carnet : point entier → héritiers')
  const structAvant = carnet.structureChapitre(avant, null)
  const structApres = carnet.structureChapitre(apres, null)
  const sousPartiesAvant = [TG, FD].flatMap((a) => structAvant.find((x) => x.id === a).sousParties.map((sp) => sp.id))
  egal(sousPartiesAvant.length, 4, 'carnet : 4 sous-parties dans les anciens points (1 des tangentes, 3 de la fonction dérivée)')
  const attendus = { [TG]: ['approximation-affine'], [FD]: ['derivees-de-reference', 'somme-produit-quotient', 'regle-chaine'] }
  for (const a of [TG, FD]) {
    const sps = structAvant.find((x) => x.id === a).sousParties
    sps.forEach((sp, k) => {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      egal(t.length, 1, `carnet : sous-partie « ${sp.titre} » traduite en une seule`)
      verifier(t[0].startsWith(`${attendus[a][k]}/`), `carnet : « ${sp.titre} » → ${attendus[a][k]} (obtenu ${t[0]})`)
      const existe = structApres.some((x) => x.sousParties.some((q) => q.id === t[0]) || x.id === t[0])
      verifier(existe, `carnet : « ${t[0]} » existe dans le chapitre d'après`)
    })
  }
  {
    const sp = structAvant.find((x) => x.id === 'contexte-economique').sousParties[0].id
    egal(carnet.traduireParties(NIVEAU, SLUG, [sp]), [sp], 'carnet : sous-partie d\'un point gardé intacte')
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['etude-locale', SD, FD, DD, TG, 'lecture-graphique-derivees', 'etudier-fonction', 'optimisation-geometrique', 'contexte-economique', 'extrema-bornes', 'vitesse-position'], masques: ['extrema-bornes'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['etude-locale', 'derivabilite', 'sens-variation', 'concavite', 'taux-moyen', 'interpreter-derivee', 'derivees-de-reference', 'somme-produit-quotient', 'regle-chaine', 'derivee-en-un-point', 'tangente-equation', 'approximation-affine', 'lecture-graphique-derivees', 'etudier-fonction', 'optimisation-geometrique', 'contexte-economique', 'extrema-bornes', 'vitesse-position'], 'ordre des points : héritiers à la place de l\'ancien point, sans doublon')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 18 points, chacun une fois')
  egal(r.masques, ['extrema-bornes'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [SD] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[SD].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: SD, type: 'exercice', cle: '5gen25', parVariante: { a: 1 } }),
      Lg({ sectionId: SD, type: 'exercice', cle: '5gen75' }),
      Lg({ sectionId: DD, type: 'exercice', cle: '5gen26' }),
      Lg({ sectionId: FD, type: 'exercice', cle: '5gen27' }),
      Lg({ sectionId: FD, type: 'exercice', cle: '5gen70' }),
      Lg({ sectionId: TG, type: 'exercice', cle: '5gen28' }),
      Lg({ sectionId: TG, type: 'exercice', cle: '5gen68' }),
      Lg({ sectionId: TG, type: 'exercice', cle: '5gen73' }),
      Lg({ sectionId: SD, type: 'vraiFaux', cle: 'reconnaissanceGraphique' }),
      Lg({ sectionId: DD, type: 'vraiFaux', cle: 'calculParDefinition' }),
      Lg({ sectionId: FD, type: 'vraiFaux', cle: 'fonctionDerivee' }),
      Lg({ sectionId: TG, type: 'vraiFaux', cle: 'tangentes' }),
      Lg({ sectionId: FD, type: 'demonstration', nombre: 4 }),
      Lg({ sectionId: TG, type: 'formule', nombre: 2 }),
      Lg({ sectionId: SD, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'etude-locale', type: 'vraiFaux', cle: 'etudeLocaleEtGraphique' }),
      Lg({ sectionId: 'etude-locale', type: 'exercice', cle: '5gen29' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '5gen25'), ['concavite×1'], 'plan : 5gen25 → concavité (sa carte)')
  egal(lignes.find((l) => l.cle === '5gen25')?.parVariante, { a: 1 }, 'plan : 5gen25, variantes choisies gardées')
  egal(ou('exercice', '5gen75'), ['derivabilite×1'], 'plan : 5gen75 → dérivabilité')
  egal(ou('exercice', '5gen26'), ['derivee-en-un-point×1'], 'plan : 5gen26 → nombre dérivé')
  egal(ou('exercice', '5gen27'), ['regle-chaine×1'], 'plan : 5gen27 → règle de la chaîne (sa carte)')
  egal(ou('exercice', '5gen70'), ['interpreter-derivee×1'], 'plan : 5gen70 → interpréter')
  egal(ou('exercice', '5gen28'), ['tangente-equation×1'], 'plan : 5gen28 → tangente')
  egal(ou('exercice', '5gen68'), ['approximation-affine×1'], 'plan : 5gen68 → approximation affine')
  egal(ou('exercice', '5gen73'), ['tangente-equation×1'], 'plan : 5gen73 → tangente')
  egal(ou('vraiFaux', 'reconnaissanceGraphique'), ['concavite×1'], 'plan : vrai/faux « signe de f′ et de f″ » → point de 5gen25')
  egal(ou('vraiFaux', 'calculParDefinition'), ['derivee-en-un-point×1'], 'plan : vrai/faux « calcul par la définition » → nombre dérivé')
  egal(ou('vraiFaux', 'fonctionDerivee'), ['regle-chaine×1'], 'plan : vrai/faux « fonction dérivée » → point de 5gen27')
  egal(ou('vraiFaux', 'tangentes'), ['tangente-equation×1'], 'plan : vrai/faux « tangentes » → tangente')
  egal(ou('vraiFaux', 'etudeLocaleEtGraphique'), ['etude-locale×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', '5gen29'), ['etude-locale×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 4, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const labels = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && ['reconnaissanceGraphique', 'fonctionDerivee'].includes(t.quizTheme)).map((t) => t.label)
    egal(labels, ['Signe de f′ et de f″ : variations et concavité', 'Fonction dérivée'], 'thèmes vrai ⁄ faux déplacés : libellé explicite (l\'ancien titre du point)')
  }
  for (const a of Object.keys(ANCIENS)) {
    const idsAnciens = (formulesAvant[SLUG]?.[a] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[a].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, `plan : toutes les anciennes questions « Formule » de « ${a} » retrouvées`)
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
    const av = payloadAvant.deriveQuestionsOuvertes(SLUG, sectionAvant(a)).filter((q) => q.id)
    const { lignes: ld } = payload.traduireLignesAnciennes([Lg({ sectionId: a, type: 'demonstration', nombre: av.length, choix: av.map((q) => q.id) })], [apres])
    egal(somme(ld.map((l) => l.choix?.length ?? 0)), av.length, `plan : exemples choisis de « ${a} », tous gardés`)
    for (const l of ld) {
      const banque = payload.deriveQuestionsOuvertes(SLUG, sectionApres(l.sectionId)).map((q) => q.id)
      verifier(l.choix.every((id) => banque.includes(id)), `plan : exemples de « ${a} » retrouvés dans la banque de ${l.sectionId}`)
    }
  }

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${FD}/blocks/14/items/2`), 's:somme-produit-quotient/blocks/2/items/2', 'correction : méthode des 5 règles déplacée')
  egal(cc.traduireCibleCorrection(apres, `s:${SD}/blocks/apres/10/0`), 's:derivabilite/blocks/apres/3/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${FD}/cartes/1/question`), 's:somme-produit-quotient/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${DD}/essentiel/1`), 's:derivee-en-un-point/essentiel/1', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 's:etude-locale/blocks/3/text'), 's:etude-locale/blocks/3/text', 'correction : point gardé')
  for (const [a, n] of [[DD, 1], [TG, 1], [FD, 0], [SD, 0]]) {
    const texteEss = cc.lireTexte(avant, `s:${a}/essentiel/${n}`)
    const res = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${a}/essentiel/${n}`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Phrase corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.misesDeCote.length, 0, `correction de « L'essentiel » ${n + 1} de « ${a} » : appliquée (phrase gardée à son rang)`)
  }
  {
    const texteBloc = cc.lireTexte(avant, `s:${FD}/blocks/14/items/2`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'z', cible: `s:${FD}/blocks/14/items/2`, nature: 'texte', empreinte: cc.empreinteTexte(texteBloc), valeur: 'Règle corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.appliquees.map((a) => a.cibleReelle), ['s:somme-produit-quotient/blocks/2/items/2'], 'correction d\'un bloc déplacé appliquée à sa nouvelle place')
    egal(res2.chapitre.sections.find((s) => s.id === 'somme-produit-quotient').blocks[2].items[2], 'Règle corrigée.', 'correction : texte remplacé')
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  for (const a of Object.keys(ANCIENS)) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  const compte = (id) => (textes.match(new RegExp(`${NIVEAU}/${SLUG}#${id}[\\]"|]`, 'g')) ?? []).length
  egal(compte('derivee-en-un-point'), 2, 'limites, 6e (4h) intégrales : 2 liens vers le nombre dérivé')
  egal(compte('regle-chaine'), 2, '6e (4h) exponentielles, primitives : 2 liens vers la règle de la chaîne')
  egal(compte('derivees-de-reference'), 1, '6e (4h) primitives : 1 lien vers les dérivées de référence')
  verifier(compte('optimisation-geometrique') === 1 && compte('vitesse-position') === 1 && compte('contexte-economique') === 1, 'les liens vers les points gardés ne changent pas')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
