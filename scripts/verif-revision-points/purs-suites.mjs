// Vérification du redécoupage du 5e (4h) « Suites » (19/12/2026 : 6 points → 14 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un
// chapitre : correspondance des anciens points »). Quatrième redécoupage d'un chapitre de 5e (4h). Trois anciens points éclatés :
// `suites-arithmetiques` (→ suite-numerique, arithmetique-formule (principal), somme-arithmetique, inconnue-arithmetique),
// `suites-geometriques` (→ suite-numerique, geometrique-formule (principal), pourcentages-raison, somme-geometrique,
// inconnue-geometrique) et `convergence` (→ limite-convergence (principal), somme-infinie-geometrique, comparer-degres).
// `problemes-classiques`, `comparaison-suites` et `recurrente-affine` gardent leur id et leurs blocs aux mêmes rangs.
//
//   node scripts/verif-revision-points/purs-suites.mjs [commit-de-reference]   (défaut : dd2ba21f, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`) ; « Formule », démonstrations, compréhension.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet (points et sous-parties), ordre des points, plans d'évaluation, corrections du cours,
//     signalements, liens des autres chapitres.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'dd2ba21f'
const SLUG = 'suites'
const NIVEAU = '5e-4h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const SA = 'suites-arithmetiques'
const SG = 'suites-geometriques'
const CV = 'convergence'
const ANCIENS = {
  [SA]: { principal: 'arithmetique-formule', heritiers: ['suite-numerique', 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique'] },
  [SG]: { principal: 'geometrique-formule', heritiers: ['suite-numerique', 'geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique'] },
  [CV]: { principal: 'limite-convergence', heritiers: ['limite-convergence', 'somme-infinie-geometrique', 'comparer-degres'] },
}
const P3 = 'Limites et problèmes classiques'
const P4 = 'Comparer et prévoir le long terme'
const GARDES = {
  'problemes-classiques': { partie: P3, ajout: 1, cartes: 0 },
  'comparaison-suites': { partie: P4, ajout: 1, cartes: 0 },
  'recurrente-affine': { partie: P4, ajout: 0, cartes: 0 },
}
const POINTS_APRES = ['suite-numerique', 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique', 'geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique', 'limite-convergence', 'somme-infinie-geometrique', 'comparer-degres', ...Object.keys(GARDES)]
const PARTIES = ['Suites numériques et suites arithmétiques', 'Suites géométriques', P3, P4]
const CHAMPS_CHANGES = new Set()

// Textes retouchés à dessein : renvois `[[#…]]` vers les nouveaux points ; moyenne géométrique juste pour tous les signes.
const RETOUCHES = new Map([
  [`${SG}:15`, 'moyenne géométrique : « à termes positifs », et $u_n^2 = u_{n-1}\\times u_{n+1}$ pour des termes de signes quelconques'],
  [`${SG}:29`, 'astuce « et si |q| < 1 ? » : « au point [[#somme-infinie-geometrique]] » au lieu de « juste après, au point [[#convergence]] »'],
  [`${SG}:30`, 'Zénon : « expliquée au point [[#somme-infinie-geometrique]] » au lieu de « au point suivant »'],
  [`${CV}:12`, 'paragraphe de la somme infinie : « le tableau du point [[#limite-convergence]] », Achille « (point [[#somme-geometrique]]) »'],
  ['recurrente-affine:2', 'intuition « le même mot » : « au point [[#limite-convergence]] »'],
  ['recurrente-affine:10', 'démonstration des écarts : « (point [[#limite-convergence]]) »'],
])
// Retouches qui ajoutent une formule (les autres gardent exactement leurs formules).
// (écrites comme `formules()` les lit : dans le JSON du bloc, barres obliques doublées)
const FORMULES_CHANGEES = new Map([[`${SG}:15`, ['u_n^2 = u_{n-1} \\\\times u_{n+1}']]])
// Retouches VISUELLES (19/12/2026, finitions) : formules longues coupées en plusieurs $…$ aux signes =, ⟹ (elles défilaient
// sur le côté à 390 px) et tableau du sens de variation retourné (une ligne par cas de q : à 5 colonnes, il défilait).
// Même sorte de bloc, mêmes formules une fois recollées ; aucun mot changé.
const RETOUCHES_VISUELLES = new Map([
  [`${SA}:17`, 'double échelle : 2Sₙ = … et uₖ + uₙ₊₁₋ₖ = … coupées'],
  [`${SA}:21`, 'somme des 20 premiers termes : u₂₀ = … coupée'],
  [`${SA}:29`, 'isoler x entre deux termes : relier, isoler x coupées'],
  [`${SA}:30`, 'isoler x dans une somme : 175 = … coupée'],
  [`${SA}:31`, 'isoler le rang n : 5 + (n − 1) × 3 = 302 ⟹ … coupée'],
  [`${SG}:2`, 'tableau du sens de variation : une ligne par cas de q, une colonne par signe de u₁'],
  [`${SG}:16`, 'démonstration de la somme : Sₙ = … et qSₙ = … coupées'],
  [`${SG}:18`, 'somme des 8 premiers termes : S₈ = … coupée'],
  [`${SG}:23`, 'isoler x entre deux termes : relier, isoler x coupées'],
  [`${SG}:25`, 'trois termes consécutifs : relation b² = a × c et équation réduite coupées'],
  [`${SG}:27`, 'isoler le rang n : isoler la puissance, même base coupées'],
  [`${SG}:33`, 'uₙ₊₁ n\'est pas uₙ + 1 : uₙ₊₁ = … coupée'],
  [`${CV}:16`, '0,999… = 0,9 + 0,09 + … coupée'],
  ['problemes-classiques:3', 'échiquier : S₆₄ = … coupée'],
  ['recurrente-affine:10', 'démonstration des écarts : vₙ₊₁ = … coupée (renvoi déjà retouché, voir RETOUCHES)'],
  ['recurrente-affine:13', 'emprunt : point fixe L = … et vₙ = … coupées'],
])
const formulesRecollees = (x) => [...JSON.stringify(x).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]).join('').replace(/\s+/g, '')
const casesTableau = (x) => (x.kind === 'featureTable' ? [...x.headers, ...x.rows.flat()].map((c) => JSON.stringify(c)).sort() : null)
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'suite-numerique:6', 'suite-numerique:7', 'suite-numerique:10',
  'arithmetique-formule:4', 'arithmetique-formule:10', 'arithmetique-formule:12',
  'somme-arithmetique:1', 'somme-arithmetique:10',
  'inconnue-arithmetique:7',
  'geometrique-formule:4', 'geometrique-formule:11', 'geometrique-formule:12', 'geometrique-formule:13', 'geometrique-formule:15', 'geometrique-formule:16',
  'pourcentages-raison:4', 'pourcentages-raison:5', 'pourcentages-raison:6',
  'somme-geometrique:1',
  'inconnue-geometrique:8',
  'limite-convergence:11', 'limite-convergence:13',
  'somme-infinie-geometrique:8',
  'problemes-classiques:20', 'comparaison-suites:8',
]
// Exemples nouveaux (badge ou label) : leur énoncé soigné doit exister.
const EXEMPLES_NOUVEAUX = 11
// Questions « Formule » nouvelles : aucune.
const FORMULES_NOUVELLES = []
// Questions de compréhension nouvelles (points nés du découpage), et celle dont le corrigé a été rendu juste pour tous les signes.
const COMPREHENSION_NOUVELLES = { 'somme-arithmetique': 1, 'pourcentages-raison': 1, 'somme-infinie-geometrique': 1, 'comparer-degres': 1 }
const COMPREHENSION_CORRIGEES = ['la moyenne géométrique, et non arithmétique, de ses deux voisins']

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
  egal(idsAvant, [SA, SG, CV, ...Object.keys(GARDES)], 'points d\'avant (6)')
  egal(apres.intro, undefined, 'le chapitre n\'a pas d\'introduction')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (14)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 14')
  egal([...new Set(apres.sections.map((s) => s.partie))], PARTIES, 'quatre parties, dans l\'ordre')
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  const retouchesVisuelles = []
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
        verifier(!RETOUCHES_VISUELLES.has(cle), `${cle} : retouche visuelle annoncée mais bloc identique`)
      } else if (RETOUCHES_VISUELLES.has(cle)) {
        const avantRecolle = formulesRecollees(b)
        // Un bloc déjà retouché à dessein (renvoi) garde aussi son texte d'avant, à part les coupures.
        egal(formulesRecollees(nouveau), avantRecolle, `${cle} : mêmes formules, une fois recollées`)
        egal(nouveau.kind, b.kind, `${cle} : même sorte de bloc`)
        if (b.kind === 'featureTable') egal(casesTableau(nouveau), casesTableau(b), `${cle} : mêmes cases du tableau`)
        else if (!RETOUCHES.has(cle)) egal(JSON.stringify(nouveau).replace(/\$ \$/g, ' '), JSON.stringify(b), `${cle} : seule différence : « $ $ » à la place d'une espace (coupures)`)
        retouchesVisuelles.push(`${cle} → ${place.section}:${place.rang} (${RETOUCHES_VISUELLES.get(cle)})`)
        if (RETOUCHES.has(cle)) retouches.push(`${cle} → ${place.section}:${place.rang} (${RETOUCHES.get(cle)})`)
      } else {
        verifier(RETOUCHES.has(cle), `${cle} → ${place.section}:${place.rang} : bloc changé sans raison annoncée\n    avant ${JSON.stringify(b).slice(0, 400)}\n    après ${JSON.stringify(nouveau).slice(0, 400)}`)
        egal(formules(nouveau), [...formules(b), ...(FORMULES_CHANGEES.get(cle) ?? [])].sort(), `${cle} : mêmes formules${FORMULES_CHANGEES.has(cle) ? ' (+ celle annoncée)' : ''}`)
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
        const apresChamp = sectionBrute(s.id)[champ]
        egal(apresChamp ?? null, s[champ] ?? null, `${s.id} : « ${champ} » inchangé`)
      }
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
  egal(RETOUCHES_VISUELLES.size, retouchesVisuelles.length, 'toutes les retouches visuelles annoncées sont faites')
  {
    const t = JSON.stringify(apresBrut.sections)
    verifier(!/section [0-9]/.test(t) && !/point suivant|point précédent|juste après, au point/.test(t), 'plus aucun « section n », « point suivant », « juste après » dans les points')
    const moy = JSON.stringify(sectionBrute('geometrique-formule').blocks.find((b) => b.label === 'Un terme est la moyenne géométrique de ses deux voisins'))
    verifier(moy.includes('à termes positifs') && moy.includes('u_n^2 = u_{n-1}'), 'moyenne géométrique : juste pour tous les signes')
    const form = JSON.stringify(apres.formulaire)
    verifier(form.includes('termes positifs') && form.includes('u_n^2 = u_{n-1}'), 'formulaire : moyenne géométrique juste pour tous les signes')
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
  egal(sectionBrute('arithmetique-formule').essentiel[0], sectionAvant(SA).essentiel[0], 'suite arithmétique : phrase 1 de « L\'essentiel » à son rang')
  egal(sectionBrute('geometrique-formule').essentiel[0], sectionAvant(SG).essentiel[0], 'suite géométrique : phrase 1 de « L\'essentiel » à son rang')
  egal(sectionBrute('somme-geometrique').essentiel[0], sectionAvant(SG).essentiel[1], 'somme géométrique : phrase 2 de « L\'essentiel » reprise')
  egal(sectionBrute('limite-convergence').essentiel[0], sectionAvant(CV).essentiel[0], 'limite : phrase 1 de « L\'essentiel » à son rang')
  egal(sectionBrute('comparer-degres').essentiel[0], sectionAvant(CV).essentiel[2], 'degrés : phrase 3 de « L\'essentiel » reprise')
  egal(sectionBrute('limite-convergence').titreCourt, sectionAvant(CV).titreCourt, 'limite : titre court d\'avant gardé')
  egal(sectionBrute('comparer-degres').utilise, sectionAvant(CV).utilise, 'degrés : « utilise » (formes indéterminées) repris tel quel')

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
    egal(formulesEnPlus, FORMULES_NOUVELLES, 'aucune question « Formule » nouvelle')
    const corrigee = (q) => COMPREHENSION_CORRIGEES.some((c) => JSON.stringify(q.enonce).includes(c))
    const sansCorrige = (q) => (corrigee(q) ? JSON.stringify({ ...q, corrige: undefined }) : JSON.stringify(q))
    const comp = (pl, sec) => pl.deriveQuestionsComprehension(SLUG, sec).map(sansCorrige)
    const compAvant = Object.keys(ANCIENS).flatMap((a) => comp(payloadAvant, a))
    const compApres = tousHeritiers.flatMap((h) => comp(payload, h).slice(0, comp(payload, h).length - (COMPREHENSION_NOUVELLES[h] ?? 0)))
    egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des anciens points : toutes retrouvées, aucune en plus')
    for (const [h, n] of Object.entries(COMPREHENSION_NOUVELLES)) egal(comp(payload, h).length, n, `compréhension : ${n} question nouvelle au point ${h}`)
    {
      const q = tousHeritiers.flatMap((h) => payload.deriveQuestionsComprehension(SLUG, h)).find(corrigee)
      verifier(q && /\|u_n\|/.test(JSON.stringify(q)), 'compréhension « moyenne géométrique » : corrigé juste pour tous les signes')
    }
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
  egal(cp.blocActuel(apres, SA, 0), { section: 'suite-numerique', rang: 0 }, 'vidéo « suite numérique » → suite numérique')
  egal(cp.blocActuel(apres, SA, 1), { section: 'arithmetique-formule', rang: 0 }, 'vidéo « suites arithmétiques » → suite arithmétique')
  egal(cp.blocActuel(apres, SA, 10), { section: 'arithmetique-formule', rang: 5 }, 'exemple « retrouver la raison » → suite arithmétique')
  egal(cp.blocActuel(apres, SA, 15), { section: 'somme-arithmetique', rang: 0 }, 'sous-titre « moyenne arithmétique et somme » → somme (avec la somme qu\'il annonce)')
  egal(cp.blocActuel(apres, SA, 16), { section: 'arithmetique-formule', rang: 11 }, 'rappel « moyenne arithmétique » → suite arithmétique')
  egal(cp.blocActuel(apres, SA, 18), { section: 'somme-arithmetique', rang: 3 }, 'atelier « double échelle » → somme')
  egal(cp.blocActuel(apres, SA, 32), { section: 'inconnue-arithmetique', rang: 8 }, 'carte 5gen14 → inconnue (arithmétique)')
  egal(cp.blocActuel(apres, SA, 33), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, SG, 4), { section: 'geometrique-formule', rang: 5 }, 'atelier « arithmétique ou géométrique ? » → suite géométrique')
  egal(cp.blocActuel(apres, SG, 12), { section: 'pourcentages-raison', rang: 2 }, 'intérêts simples ou composés → pourcentages')
  egal(cp.blocActuel(apres, SG, 14), { section: 'somme-geometrique', rang: 0 }, 'sous-titre « moyenne géométrique et somme » → somme géométrique')
  egal(cp.blocActuel(apres, SG, 30), { section: 'somme-geometrique', rang: 8 }, 'Zénon → somme géométrique')
  egal(cp.blocActuel(apres, SG, 32), { section: 'suite-numerique', rang: 8 }, 'sous-titre « Définir et reconnaître » → suite numérique')
  egal(cp.blocActuel(apres, SG, 35), { section: 'geometrique-formule', rang: 18 }, 'carte 5gen44 → suite géométrique')
  egal(cp.blocActuel(apres, SG, 36), { section: 'somme-geometrique', rang: 9 }, 'carte 5gen45 → somme géométrique')
  egal(cp.blocActuel(apres, SG, 37), { section: 'inconnue-geometrique', rang: 10 }, 'carte 5gen46 → inconnue (géométrique)')
  egal(cp.blocActuel(apres, CV, 10), { section: 'limite-convergence', rang: 10 }, 'atelier des 4 comportements → limite')
  egal(cp.blocActuel(apres, CV, 17), { section: 'somme-infinie-geometrique', rang: 6 }, 'atelier Zénon → somme infinie')
  egal(cp.blocActuel(apres, CV, 24), { section: 'limite-convergence', rang: 12 }, 'application « population » → limite')
  egal(cp.blocActuel(apres, CV, 25), { section: 'comparer-degres', rang: 5 }, 'carte 5gen16 → degrés')
  egal(cp.blocActuel(apres, CV, 26), { section: 'somme-infinie-geometrique', rang: 9 }, 'carte 5gen48 → somme infinie')
  egal(cp.blocActuel(apres, 'recurrente-affine', 9), { section: 'recurrente-affine', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${SA}:titre`), 'arithmetique-formule:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${CV}:essentiel`), 'limite-convergence:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${SG}:27~2`), 'inconnue-geometrique:6~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${SG}:carte2`), 'inconnue-geometrique:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'comparaison-suites:4'), 'comparaison-suites:4', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [SA, 'comparaison-suites'], derniere: SG }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[SA].heritiers, 'comparaison-suites'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'geometrique-formule', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${SA}:2`]: 'su', [`${SG}:0`]: 'revoir', [`${CV}:3`]: 'su', [`${CV}:2`]: 'revoir', 'recurrente-affine:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['somme-arithmetique:1'], cartes['pourcentages-raison:0'], cartes['somme-infinie-geometrique:1'], cartes['comparer-degres:0'], cartes['recurrente-affine:1']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes['suite-numerique:0'], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: CV, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'limite-convergence', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(SG)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 5, k: kind(SG, 5) }, { i: 25, k: kind(SG, 25) }] } }, s: [cleDe(SG)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, SG, 5)
  const pB = cp.blocActuel(apres, SG, 25)
  egal([pA.section, pB.section], ['geometrique-formule', 'inconnue-geometrique'], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 5 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 25 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[SG].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[SG].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: CV, reponse: 'exemple', bloc: 22, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['comparer-degres', 3], 'signalement (exemple « degrés égaux ») → degrés, rang 3')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: CV, reponse: 'mot', bloc: null }).section, 'limite-convergence', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#recurrente-affine`, `${SLUG}#${CV}`]), ['recurrente-affine', ...ANCIENS[CV].heritiers].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${SA}`]), ANCIENS[SA].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations (9 ateliers : une annotation sur un atelier suit l'atelier).
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [CV], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[CV].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${SA}:18`, [{ t: 1 }]], [`d:${SG}:titre`, [{ t: 2 }]], ['d:comparaison-suites:6', [{ t: 3 }]], [`d:${CV}:17`, [{ t: 4 }]], [`d:${SG}:4`, [{ t: 5 }]]], blanches: { [`${SA}:18`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['somme-arithmetique:3'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:somme-arithmetique:3', 'd:geometrique-formule:titre', 'd:comparaison-suites:6', 'd:somme-infinie-geometrique:6', 'd:geometrique-formule:5'].sort(), 'annotations de projection : ateliers et titre retrouvés')
  {
    // Les 9 ateliers : chacun retrouvé, même widget.
    const ateliers = anciensPoints.flatMap((s) => s.blocks.map((b, i) => ({ s, b, i })).filter(({ b }) => b.kind === 'atelier'))
    egal(ateliers.length, 9, '9 ateliers dans le chapitre d\'avant')
    for (const { s, b, i } of ateliers) {
      const pl = cp.blocActuel(apres, s.id, i)
      egal(sectionBrute(pl.section).blocks[pl.rang].tag, b.tag, `atelier ${b.tag} → ${pl.section}:${pl.rang}`)
    }
  }

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [SG, 'recurrente-affine'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[SG].heritiers, 'recurrente-affine'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [SA, 'recurrente-affine']), [...ANCIENS[SA].heritiers, 'recurrente-affine'], 'carnet : point entier → héritiers')
  const structAvant = carnet.structureChapitre(avant, null)
  const structApres = carnet.structureChapitre(apres, null)
  const attendus = {
    [SA]: ['suite-numerique', 'arithmetique-formule', 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique'],
    [SG]: ['geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique', 'suite-numerique'],
    [CV]: ['limite-convergence', 'limite-convergence', 'somme-infinie-geometrique', 'comparer-degres'],
  }
  for (const a of [SA, SG, CV]) {
    const sps = structAvant.find((x) => x.id === a).sousParties
    egal(sps.length, attendus[a].length, `carnet : ${attendus[a].length} sous-parties dans « ${a} »`)
    sps.forEach((sp, k) => {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      egal(t.length, 1, `carnet : sous-partie « ${sp.titre} » traduite en une seule`)
      verifier(t[0] === attendus[a][k] || t[0].startsWith(`${attendus[a][k]}/`), `carnet : « ${sp.titre} » → ${attendus[a][k]} (obtenu ${t[0]})`)
      const existe = structApres.some((x) => x.sousParties.some((q) => q.id === t[0]) || x.id === t[0])
      verifier(existe, `carnet : « ${t[0]} » existe dans le chapitre d'après`)
    })
  }
  {
    const sp = structAvant.find((x) => x.id === 'problemes-classiques').sousParties[0].id
    egal(carnet.traduireParties(NIVEAU, SLUG, [sp]), [sp], 'carnet : sous-partie d\'un point gardé intacte')
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [] }, { levelSlug: NIVEAU, slug: SLUG }).ordre, POINTS_APRES, 'ordre des points : l\'ordre du site d\'avant donne l\'ordre du site d\'après')
  const r = op.reglageTraduit({ ordre: ['recurrente-affine', CV, SG, SA, 'problemes-classiques', 'comparaison-suites'], masques: ['problemes-classiques'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre, ['recurrente-affine', 'limite-convergence', 'somme-infinie-geometrique', 'comparer-degres', 'suite-numerique', 'geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique', 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique', 'problemes-classiques', 'comparaison-suites'], 'ordre des points : héritiers à la place de l\'ancien point, sans doublon')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 14 points, chacun une fois')
  egal(r.masques, ['problemes-classiques'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [CV] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[CV].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: SA, type: 'exercice', cle: '5gen14', parVariante: { a: 1 } }),
      Lg({ sectionId: SG, type: 'exercice', cle: '5gen15' }),
      Lg({ sectionId: SG, type: 'exercice', cle: '5gen44' }),
      Lg({ sectionId: SG, type: 'exercice', cle: '5gen45' }),
      Lg({ sectionId: SG, type: 'exercice', cle: '5gen46' }),
      Lg({ sectionId: CV, type: 'exercice', cle: '5gen16' }),
      Lg({ sectionId: CV, type: 'exercice', cle: '5gen48' }),
      Lg({ sectionId: SA, type: 'vraiFaux', cle: 'suitesArithmetiques' }),
      Lg({ sectionId: SG, type: 'vraiFaux', cle: 'suitesGeometriques' }),
      Lg({ sectionId: CV, type: 'vraiFaux', cle: 'convergenceDivergence' }),
      Lg({ sectionId: SG, type: 'demonstration', nombre: 4 }),
      Lg({ sectionId: SA, type: 'formule', nombre: 2 }),
      Lg({ sectionId: CV, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'recurrente-affine', type: 'vraiFaux', cle: 'transversal' }),
      Lg({ sectionId: 'comparaison-suites', type: 'exercice', cle: '5gen18' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '5gen14'), ['inconnue-arithmetique×1'], 'plan : 5gen14 → inconnue (arithmétique), sa carte')
  egal(lignes.find((l) => l.cle === '5gen14')?.parVariante, { a: 1 }, 'plan : 5gen14, variantes choisies gardées')
  egal(ou('exercice', '5gen15'), ['inconnue-geometrique×1'], 'plan : 5gen15 → inconnue (géométrique)')
  egal(ou('exercice', '5gen44'), ['geometrique-formule×1'], 'plan : 5gen44 → suite géométrique (reconnaître)')
  egal(ou('exercice', '5gen45'), ['somme-geometrique×1'], 'plan : 5gen45 → somme géométrique')
  egal(ou('exercice', '5gen46'), ['inconnue-geometrique×1'], 'plan : 5gen46 → inconnue (géométrique)')
  egal(ou('exercice', '5gen16'), ['comparer-degres×1'], 'plan : 5gen16 → degrés (sa carte)')
  egal(ou('exercice', '5gen48'), ['somme-infinie-geometrique×1'], 'plan : 5gen48 → somme infinie')
  egal(ou('vraiFaux', 'suitesArithmetiques'), ['arithmetique-formule×1'], 'plan : vrai/faux « suites arithmétiques » → suite arithmétique')
  egal(ou('vraiFaux', 'suitesGeometriques'), ['geometrique-formule×1'], 'plan : vrai/faux « suites géométriques » → suite géométrique')
  egal(ou('vraiFaux', 'convergenceDivergence'), ['limite-convergence×1'], 'plan : vrai/faux « convergence » → limite')
  egal(ou('vraiFaux', 'transversal'), ['recurrente-affine×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(ou('exercice', '5gen18'), ['comparaison-suites×1'], 'plan : exercice d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 4, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const labels = payload.QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && ['suitesArithmetiques', 'suitesGeometriques', 'convergenceDivergence'].includes(t.quizTheme)).map((t) => t.label)
    egal(labels, ['Suites arithmétiques', 'Suites géométriques', 'Convergence et divergence'], 'thèmes vrai ⁄ faux déplacés : libellé explicite')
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
  egal(cc.traduireCibleCorrection(apres, `s:${SG}/blocks/24/items/1`), 's:inconnue-geometrique/blocks/3/items/1', 'correction : méthode « trois termes » déplacée')
  egal(cc.traduireCibleCorrection(apres, `s:${SA}/blocks/apres/20/0`), 's:somme-arithmetique/blocks/apres/5/0', 'correction : ajout après un bloc déplacé (Gauss)')
  egal(cc.traduireCibleCorrection(apres, `s:${CV}/cartes/2/question`), 's:comparer-degres/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${SA}/essentiel/0`), 's:arithmetique-formule/essentiel/0', 'correction : « L\'essentiel » → héritier principal')
  egal(cc.traduireCibleCorrection(apres, 's:recurrente-affine/blocks/3/items/0'), 's:recurrente-affine/blocks/3/items/0', 'correction : point gardé')
  for (const a of [SA, SG, CV]) {
    const texteEss = cc.lireTexte(avant, `s:${a}/essentiel/0`)
    const res = cc.appliquerCorrections(apres, [{ id: 'y', cible: `s:${a}/essentiel/0`, nature: 'texte', empreinte: cc.empreinteTexte(texteEss), valeur: 'Phrase corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res.misesDeCote.length, 0, `correction de « L'essentiel » 1 de « ${a} » : appliquée (phrase gardée à son rang)`)
  }
  {
    const texteBloc = cc.lireTexte(avant, `s:${SG}/blocks/24/items/1`)
    const res2 = cc.appliquerCorrections(apres, [{ id: 'z', cible: `s:${SG}/blocks/24/items/1`, nature: 'texte', empreinte: cc.empreinteTexte(texteBloc), valeur: 'Étape corrigée.', cree_le: '2026-12-01T10:00:00Z' }])
    egal(res2.appliquees.map((a) => a.cibleReelle), ['s:inconnue-geometrique/blocks/3/items/1'], 'correction d\'un bloc déplacé appliquée à sa nouvelle place')
    egal(res2.chapitre.sections.find((s) => s.id === 'inconnue-geometrique').blocks[3].items[1], 'Étape corrigée.', 'correction : texte remplacé')
  }

  // Liens d'autres chapitres vers celui-ci.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => !(c.levelSlug === NIVEAU && c.slug === SLUG)))
  for (const a of Object.keys(ANCIENS)) verifier(!textes.includes(`${NIVEAU}/${SLUG}#${a}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}|`) && !textes.includes(`${NIVEAU}/${SLUG}#${a}"`), `aucun lien d'un autre chapitre vers l'ancien id « ${a} »`)
  const compte = (id) => (textes.match(new RegExp(`${NIVEAU}/${SLUG}#${id}[\\]"|]`, 'g')) ?? []).length
  egal(compte('geometrique-formule'), 2, '6e (4h) exponentielles : 2 liens vers la suite géométrique')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of retouchesVisuelles) console.log(`  retouche visuelle : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
