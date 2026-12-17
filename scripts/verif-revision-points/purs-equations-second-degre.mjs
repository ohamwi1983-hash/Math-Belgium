// Vérification du redécoupage du 4e « Équations et inéquations du second degré » (17/12/2026, 8 → 13 points), sur le mécanisme
// générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper
// un chapitre : correspondance des anciens points »). Même méthode que `purs-geometrie-analytique.mjs`, pour DEUX anciens points
// éclatés : `resoudre` (→ 5 points, principal `sans-discriminant`) et `signe-trinome` (→ 2 points, principal `etudier-signe`) ;
// les 6 autres points gardent leur id (numéro et partie changés ; `signe-produit`, `inconnue-denominateur`,
// `inequations-rationnelles` et `contexte` gagnent des exemples à la FIN).
//
//   node scripts/verif-revision-points/purs-equations-second-degre.mjs [commit-de-reference]   (défaut : a77c39a2, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? 'a77c39a2'
// La « fonction du second degré » a été redécoupée en parallèle (fusionnée après REF) : ses nouveaux ids, écrits par l'autre
// branche dans les liens de ce chapitre, sont ramenés à ses anciens points avant de comparer (comme `versAvantGeo`).
const FSD = { etudier: ['allure-parabole', 'lire-coefficients', 'tableau-valeurs', 'sommet-axe', 'domaine-image', 'zeros', 'signes-variations'], transformer: ['translations', 'etirement-symetrie', 'forme-canonique', 'trois-ecritures'], utiliser: ['modeliser', 'optimum'] }
const versAvantFsd = (t) => Object.entries(FSD).reduce((x, [ancien, nouveaux]) => x.replace(new RegExp(`fonction-second-degre#(${nouveaux.join('|')})(?![a-z0-9-])`, 'g'), `fonction-second-degre#${ancien}`), t)
const SLUG = 'equations-inequations-second-degre'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const RE = 'resoudre'
const ST = 'signe-trinome'
const SP = 'signe-produit'
const SI = 'simplifier'
const ID = 'inconnue-denominateur'
const IR = 'inequations-rationnelles'
const CO = 'contexte'
const RV = 'revision'
const P1 = 'sans-discriminant'
const P2 = 'formule-discriminant'
const P3 = 'somme-produit'
const P4 = 'factoriser-ecrire'
const P5 = 'parametre-bicarree'
const P6 = 'etudier-signe'
const P7 = 'inequation-second-degre'
const ANCIENS = {
  [RE]: { principal: P1, heritiers: [P1, P2, P3, P4, P5] },
  [ST]: { principal: P6, heritiers: [P6, P7] },
}
const POINTS_APRES = [P1, P2, P3, P4, P5, P6, P7, SP, SI, ID, IR, CO, RV]
// Points qui gardent leur id : nouvelle `partie` (ou la même), blocs ajoutés à la FIN.
const D2 = 'Étudier un signe'
const D3 = 'Quand x est au dénominateur'
const D4 = 'En contexte, puis réviser'
const GARDES = {
  [SP]: { partie: D2, ajout: 1, cartes: 0 },
  [SI]: { partie: D3, ajout: 0, cartes: 0 },
  [ID]: { partie: D3, ajout: 1, cartes: 0 },
  [IR]: { partie: D3, ajout: 1, cartes: 0 },
  [CO]: { partie: D4, ajout: 2, cartes: 0 },
  [RV]: { partie: D4, ajout: 0, cartes: 0 },
}
const ORDRE_CHANGE = new Set()

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  [`${RE}:3`, 'introduction : le cas caché « est à la fin de ce point », le discriminant « au point [[#formule-discriminant]] » (au lieu de « juste après le discriminant »)'],
  [`${RE}:29`, 'astuce du cas caché : « dans l\'exemple « mise en évidence — c = 0 », plus haut » (au lieu de « le tout premier exemple »)'],
  [`${RE}:39`, 'racine évidente ou discriminant : « les mêmes solutions qu\'avec le discriminant, au point [[#formule-discriminant]] » (au lieu de « plus haut »)'],
  [`${RE}:45`, 'factoriser : « l\'étude du signe d\'un trinôme (point [[#etudier-signe]]) » (au lieu de « le point suivant »)'],
  [`${RE}:47`, 'démonstration de la forme factorisée : Viète « démontrées au point [[#somme-produit]] » (au lieu de « juste au-dessus », « juste avant »)'],
  [`${ST}:5`, 'démonstration du signe du trinôme : forme factorisée « au point [[#factoriser-ecrire]] » (au lieu de [[#resoudre]])'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  `${P1}:1`, `${P1}:2`, `${P1}:6`, `${P1}:7`, `${P1}:10`,
  `${P2}:1`, `${P2}:7`, `${P2}:17`,
  `${P4}:4`,
  `${P6}:6`,
  `${P7}:0`, `${P7}:4`, `${P7}:5`,
  `${SP}:11`,
  `${ID}:11`,
  `${IR}:13`,
  `${CO}:12`, `${CO}:13`,
]
// Questions de compréhension nouvelles (points nés du redécoupage sans question d'avant).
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
  egal(idsAvant, [RE, ST, SP, SI, ID, IR, CO, RV], 'points d\'avant (8)')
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
      if (versAvantFsd(JSON.stringify(nouveau)) === JSON.stringify(b)) {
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
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(JSON.parse(versAvantFsd(JSON.stringify(sectionBrute(s.id)[champ] ?? null))) ?? undefined, s[champ], `${s.id} : « ${champ} » inchangé`)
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
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des deux anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).orphelins.length)), 0, 'aucun énoncé orphelin')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, SI), SI, 'point gardé')
  egal(cp.blocActuel(apres, RE, 0), { section: P1, rang: 0 }, 'vidéo 1/3 (raccourcis) → sans discriminant')
  egal(cp.blocActuel(apres, RE, 5), { section: P1, rang: 5 }, 'tableau « Reconnaître la technique » → sans discriminant')
  egal(cp.blocActuel(apres, RE, 26), { section: P1, rang: 15 }, 'sous-titre « Le cas caché » → sans discriminant')
  egal(cp.blocActuel(apres, RE, 1), { section: P2, rang: 0 }, 'vidéo 2/3 (discriminant) → formule du discriminant')
  egal(cp.blocActuel(apres, RE, 16), { section: P2, rang: 6 }, 'démonstration du discriminant → formule du discriminant')
  egal(cp.blocActuel(apres, RE, 58), { section: P2, rang: 18 }, 'seuil de rentabilité → formule du discriminant')
  egal(cp.blocActuel(apres, RE, 59), { section: P2, rang: 19 }, 'carte gen1 → formule du discriminant')
  egal(cp.blocActuel(apres, RE, 2), { section: P3, rang: 0 }, 'vidéo 3/3 → somme et produit')
  egal(cp.blocActuel(apres, RE, 33), { section: P3, rang: 4 }, 'démonstration de Viète → somme et produit')
  egal(cp.blocActuel(apres, RE, 63), { section: P3, rang: 15 }, 'carte gen113 → somme et produit')
  egal(cp.blocActuel(apres, RE, 47), { section: P4, rang: 3 }, 'démonstration de la forme factorisée → factoriser')
  egal(cp.blocActuel(apres, RE, 60), { section: P4, rang: 10 }, 'carte gen67 → factoriser')
  egal(cp.blocActuel(apres, RE, 54), { section: P5, rang: 1 }, 'exemple du paramètre m → paramètre et bicarrée')
  egal(cp.blocActuel(apres, RE, 62), { section: P5, rang: 6 }, 'carte gen116 → paramètre et bicarrée')
  egal(cp.blocActuel(apres, ST, 5), { section: P6, rang: 5 }, 'démonstration du signe du trinôme → étudier le signe')
  egal(cp.blocActuel(apres, ST, 6), { section: P7, rang: 1 }, 'sous-titre « La notation à crochets inversés » → inéquation')
  egal(cp.blocActuel(apres, ST, 9), { section: P7, rang: 6 }, 'exemple « Δ > 0, symbole large » → inéquation')
  egal(cp.blocActuel(apres, ST, 20), { section: P7, rang: 17 }, 'carte gen2 → inéquation')
  egal(cp.blocActuel(apres, RE, 65), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, IR, 9), { section: IR, rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${RE}:titre`), `${P1}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${ST}:essentiel`), `${P6}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${RE}:47~2`), `${P4}:3~2`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${RE}:carte1`), `${P2}:carte0`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${SP}:5`), `${SP}:5`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [RE, SP], derniere: ST }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[RE].heritiers, SP].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, P6, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${RE}:0`]: 'su', [`${RE}:3`]: 'revoir', [`${ST}:1`]: 'su', [`${ST}:3`]: 'revoir', [`${SP}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${P1}:0`], cartes[`${P4}:0`], cartes[`${P7}:0`], cartes[`${P7}:2`], cartes[`${SP}:0`]], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: RE, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, P1, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(RE)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 16, k: kind(RE, 16) }, { i: 33, k: kind(RE, 33) }] } }, s: [cleDe(RE)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, RE, 16)
  const pB = cp.blocActuel(apres, RE, 33)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 16 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 33 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[RE].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[RE].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ST, reponse: 'exemple', bloc: 17, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], [P7, 14], 'signalement (lire f(x) ≥ k) → inéquation, rang 14')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: RE, reponse: 'mot', bloc: null }).section, P1, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${RE}`, `${SLUG}#${SP}`]), [...ANCIENS[RE].heritiers, SP].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${ST}`]), ANCIENS[ST].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [RE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[RE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const pC = cp.blocActuel(apres, RE, 16)
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${RE}:16`, [{ t: 1 }]], [`d:${ST}:titre`, [{ t: 2 }]], [`d:${SP}:5`, [{ t: 3 }]]], blanches: { [`${RE}:16`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${pC.section}:${pC.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${pC.section}:${pC.rang}`, `d:${P6}:titre`, `d:${SP}:5`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [ST, SI] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[ST].heritiers, SI], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [ST, SI]), [...ANCIENS[ST].heritiers, SI], 'carnet : point entier → héritiers')
  const structureAvant = carnet.structureChapitre(avant, null)
  const sousPartie = (a, motif) => structureAvant.find((x) => x.id === a)?.sousParties.find((y) => motif.test(y.titre))?.id
  const spCache = sousPartie(RE, /cas caché/)
  const spViete = sousPartie(RE, /relations de Viète/)
  const spCrochets = sousPartie(ST, /crochets inversés/)
  verifier(!!spCache && !!spViete && !!spCrochets, 'carnet : sous-parties d\'avant lues')
  egal(carnet.traduireParties(NIVEAU, SLUG, [spCache]), [spCache.replace(`${RE}/`, `${P1}/`)], 'carnet : sous-partie « Le cas caché » → point 1')
  egal(carnet.traduireParties(NIVEAU, SLUG, [spViete]), [spViete.replace(`${RE}/`, `${P3}/`)], 'carnet : sous-partie « Somme et produit des racines » → point 3')
  egal(carnet.traduireParties(NIVEAU, SLUG, [spCrochets]), [spCrochets.replace(`${ST}/`, `${P7}/`)], 'carnet : sous-partie « La notation à crochets inversés » → point 7')
  const structureApres = carnet.structureChapitre(apres, null)
  for (const a of Object.keys(ANCIENS)) {
    const st = structureAvant.find((x) => x.id === a)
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
  const r = op.reglageTraduit({ ordre: [ST, RE, SP, SI, ID, IR, CO, RV], masques: [SI] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 2), ANCIENS[ST].heritiers, 'ordre des points : héritiers à la place de l\'ancien point (signe du trinôme en tête)')
  egal(r.ordre.slice(2, 7), ANCIENS[RE].heritiers, 'ordre des points : puis les héritiers de « resoudre »')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 13 points, chacun une fois')
  egal(r.masques, [SI], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [ST] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[ST].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen1', parVariante: { A: 1 } }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen67' }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen113' }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen114' }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen115' }),
      Lg({ sectionId: RE, type: 'exercice', cle: 'gen116' }),
      Lg({ sectionId: ST, type: 'exercice', cle: 'gen2' }),
      Lg({ sectionId: ST, type: 'exercice', cle: 'gen117' }),
      Lg({ sectionId: ST, type: 'exercice', cle: 'gen118' }),
      Lg({ sectionId: ST, type: 'exercice', cle: 'gen120' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'vocabulaire' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'sansDiscriminant' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'discriminant' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'demonstration' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'sommeProduitRacines' }),
      Lg({ sectionId: RE, type: 'vraiFaux', cle: 'factorisationGenerale' }),
      Lg({ sectionId: ST, type: 'vraiFaux', cle: 'inequations' }),
      Lg({ sectionId: RE, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: RE, type: 'formule', nombre: 3 }),
      Lg({ sectionId: ST, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: SP, type: 'exercice', cle: 'gen5' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen1'), [`${P2}×1`], 'plan : gen1 → formule du discriminant')
  egal(lignes.find((l) => l.cle === 'gen1')?.parVariante, { A: 1 }, 'plan : gen1, variantes choisies gardées')
  egal(ou('exercice', 'gen67'), [`${P4}×1`], 'plan : gen67 → factoriser')
  egal(ou('exercice', 'gen113'), [`${P3}×1`], 'plan : gen113 → somme et produit')
  egal(ou('exercice', 'gen114'), [`${P3}×1`], 'plan : gen114 → somme et produit')
  egal(ou('exercice', 'gen115'), [`${P5}×1`], 'plan : gen115 → paramètre et bicarrée')
  egal(ou('exercice', 'gen116'), [`${P5}×1`], 'plan : gen116 → paramètre et bicarrée')
  for (const g of ['gen2', 'gen117', 'gen118', 'gen120']) egal(ou('exercice', g), [`${P7}×1`], `plan : ${g} → inéquation du second degré`)
  egal(ou('exercice', 'gen5'), [`${SP}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'vocabulaire'), [`${P1}×1`], 'plan : vrai/faux « vocabulaire » → sans discriminant')
  egal(ou('vraiFaux', 'sansDiscriminant'), [`${P1}×1`], 'plan : vrai/faux « sans discriminant » → sans discriminant')
  egal(ou('vraiFaux', 'discriminant'), [`${P2}×1`], 'plan : vrai/faux « discriminant » → formule du discriminant')
  egal(ou('vraiFaux', 'demonstration'), [`${P2}×1`], 'plan : vrai/faux « démonstration » → formule du discriminant')
  egal(ou('vraiFaux', 'sommeProduitRacines'), [`${P3}×1`], 'plan : vrai/faux « somme et produit » → somme et produit')
  egal(ou('vraiFaux', 'factorisationGenerale'), [`${P4}×1`], 'plan : vrai/faux « factorisation » → factoriser')
  egal(ou('vraiFaux', 'inequations'), [`${P7}×1`], 'plan : vrai/faux « inéquations » → inéquation du second degré')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 3, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[RE] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[RE].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » de « resoudre » retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: RE, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/blocks/3/text`), `s:${P1}/blocks/3/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/blocks/apres/47/0`), `s:${P4}/blocks/apres/3/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${RE}/cartes/1/question`), `s:${P2}/cartes/0/question`, 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${SI}/blocks/3/text`), `s:${SI}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
