// Vérification du redécoupage du 6e (6h) « Intégrales et primitives » (16/12/2026, 7 → 17 points), sur le mécanisme
// générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »). Même méthode que `purs-probabilites.mjs`, pour DEUX
// anciens points éclatés : `primitives` (→ 6 points) et `integralesdefinies` (→ 5 points) ; `conditioninitiale`, `aires`,
// `volumes`, `longueurarc` et `problemes` gardent leur id (renvois retouchés, encarts ajoutés à la FIN).
//
//   node scripts/verif-revision-points/purs-integrales.mjs [commit-de-reference]   (défaut : 7a9008dd, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '7a9008dd'
const SLUG = 'primitives-integrales'
const NIVEAU = '6e-6h'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const ANCIENS = {
  primitives: { principal: 'notion-primitive', heritiers: ['notion-primitive', 'primitives-usuelles', 'substitution', 'changement-variable', 'integration-parties', 'fonctions-trigonometriques', 'fractions-rationnelles'] },
  integralesdefinies: { principal: 'integrale-definie', heritiers: ['integrale-definie', 'approximation-numerique', 'proprietes-integrale', 'theoreme-fondamental', 'calcul-integrale-definie'] },
}
const POINTS_APRES = ['integrale-definie', 'approximation-numerique', 'proprietes-integrale', 'notion-primitive', 'theoreme-fondamental', 'primitives-usuelles', 'conditioninitiale', 'substitution', 'changement-variable', 'integration-parties', 'fonctions-trigonometriques', 'fractions-rationnelles', 'calcul-integrale-definie', 'aires', 'volumes', 'longueurarc', 'problemes']
// Points qui gardent leur id : nouvelle `partie`, blocs ajoutés à la FIN (encarts « Le sais-tu ? », démonstration du trapèze).
const GARDES = {
  conditioninitiale: { partie: 'Primitives et théorème fondamental', ajout: 0 },
  aires: { partie: 'Applications : aires, volumes, longueurs', ajout: 1 },
  // volumes : +2 encarts à la fin (16/12), −1 vidéo (la 2e, retirée le 25/12 : une vidéo par point).
  volumes: { partie: 'Applications : aires, volumes, longueurs', ajout: 1 },
  longueurarc: { partie: 'Applications : aires, volumes, longueurs', ajout: 1 },
  problemes: { partie: 'Applications : aires, volumes, longueurs', ajout: 1 },
}

// Textes retouchés à dessein (renvois `[[#…]]` vers le bon point ; formules identiques). Les sous-titres déplacés ne sont
// JAMAIS renommés : leur texte est la clé des sous-parties cochées dans le carnet (`ancien/slug-du-titre`).
const RETOUCHES = new Map([
  ['primitives:8', 'intégrale indéfinie : « Tu l\'as découvert au point [[#integrale-definie]] »'],
  ['primitives:17', 'méthode u′·f(u) : « la substitution (point [[#substitution]]) »'],
  ['primitives:32', 'quatre techniques : renvoi au point de chacune (substitution, changement de variable, trigonométrie, fractions, parties)'],
  ['integralesdefinies:9', 'démonstration : « forme des primitives, point [[#notion-primitive]] »'],
  ['integralesdefinies:26', 'trapèzes : « le théorème fondamental (point [[#theoreme-fondamental]]) »'],
  ['integralesdefinies:42', 'encadrement : « e − 1 (théorème fondamental, point [[#theoreme-fondamental]]) »'],
  ['conditioninitiale:3', 'méthode : « techniques du point [[#primitives-usuelles]] »'],
  ['aires:12', 'aire sous ln : « primitive par parties (point [[#integration-parties]]) »'],
  ['aires:21', 'aire du disque : « Les bornes changent aussi (point [[#calcul-integrale-definie]]) »'],
  ['volumes:22', 'tronc de cône : « mêmes techniques qu\'au point [[#primitives-usuelles]] »'],
  ['longueurarc:9', 'arc de y = x² : « trapèzes, 4 sous-intervalles (point [[#approximation-numerique]]) »'],
  ['longueurarc:13', 'circonférence : « primitive usuelle (point [[#primitives-usuelles]]) »'],
  ['problemes:13', 'autres contextes : « théorème fondamental, point [[#theoreme-fondamental]] »'],
])
// Blocs nouveaux attendus (place après le redécoupage).
const NOUVEAUX = [
  'integrale-definie:6', 'integrale-definie:8',
  'approximation-numerique:0', 'approximation-numerique:1', 'approximation-numerique:2', 'approximation-numerique:3', 'approximation-numerique:8', 'approximation-numerique:10',
  'proprietes-integrale:2',
  'notion-primitive:3', 'notion-primitive:4', 'notion-primitive:7',
  'theoreme-fondamental:16',
  'primitives-usuelles:12', 'primitives-usuelles:13',
  'substitution:1', 'substitution:2', 'substitution:3', 'substitution:4',
  'changement-variable:0', 'changement-variable:1', 'changement-variable:3', 'changement-variable:4', 'changement-variable:5',
  'integration-parties:8',
  'fonctions-trigonometriques:0', 'fonctions-trigonometriques:2', 'fonctions-trigonometriques:3',
  'fractions-rationnelles:0', 'fractions-rationnelles:1', 'fractions-rationnelles:2', 'fractions-rationnelles:4', 'fractions-rationnelles:5',
  'calcul-integrale-definie:0', 'calcul-integrale-definie:3', 'calcul-integrale-definie:4',
  'aires:26', 'volumes:25', 'volumes:26', 'longueurarc:15', 'problemes:26',
]
// Vidéos du professeur (playlist du 25/12/2026, une par point) : les vidéos d'avant sont remplacées À LEUR PLACE ; un point
// qui n'en avait pas reçoit la sienne À LA FIN de ses blocs (aucun rang ne bouge) ; la 2e vidéo de `volumes` (ancien
// rang 1) est retirée, les blocs suivants du point remontent d'un rang (décidé par le professeur).
const VIDEOS_AJOUTEES = ['approximation-numerique', 'theoreme-fondamental', 'primitives-usuelles', 'changement-variable', 'integration-parties', 'fonctions-trigonometriques', 'fractions-rationnelles', 'calcul-integrale-definie']
const VIDEO_RETIREE = 'volumes:1'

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
const suiviLog = (t) => t.replace(/fonctions-logarithmes#derivee(?![a-z0-9-])/g, 'fonctions-logarithmes#deriver-logarithmes').replace(/fonctions-logarithmes#proprietes(?![a-z0-9-])/g, 'fonctions-logarithmes#calculer-logarithmes')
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
  egal(idsAvant, ['primitives', 'conditioninitiale', 'integralesdefinies', 'aires', 'volumes', 'longueurarc', 'problemes'], 'points d\'avant (7)')
  egal(apres.sections.map((s) => s.id), POINTS_APRES, 'points d\'après (17)')
  egal(apres.sections.map((s) => s.number), POINTS_APRES.map((_, i) => i + 1), 'numéros 1 à 17')
  const placeDe = (sid, i) => {
    if (`${sid}:${i}` === VIDEO_RETIREE) return null
    const p = cp.blocActuel(apres, sid, i)
    return p && sid === 'volumes' && p.section === 'volumes' && i > 1 ? { section: 'volumes', rang: p.rang - 1 } : p
  }
  let blocsCompares = 0
  let identiques = 0
  const retouches = []
  for (const s of avant.sections) {
    s.blocks.forEach((b, i) => {
      if (`${s.id}:${i}` === VIDEO_RETIREE) return verifier(b.kind === 'video', `${VIDEO_RETIREE} : la vidéo retirée`)
      const place = placeDe(s.id, i)
      verifier(place !== null, `bloc ${s.id}:${i} introuvable`)
      if (!place) return
      const nouveau = sectionBrute(place.section).blocks[place.rang]
      blocsCompares++
      const cle = `${s.id}:${i}`
      // Liens vers « Fonctions logarithmes », redécoupé depuis (16/12/2026) : cible suivie vers son héritier.
      if (JSON.stringify(nouveau) === suiviLog(JSON.stringify(b)) || (b.kind === 'video' && nouveau.kind === 'video' && /^[\w-]{11}$/.test(nouveau.youtubeId ?? ''))) {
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
      for (const champ of ['essentiel', 'enTroisPhrases', 'cartes', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], champ === 'utilise' && s[champ] ? JSON.parse(suiviLog(JSON.stringify(s[champ]))) : s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : nouvelle partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length)) verifier(b.kind === 'historique' || (b.kind === 'exempleLibre' && /^Démonstration/.test(b.label ?? '')), `${s.id} : ajout de fin = encart ou démonstration (${b.kind})`)
    }
  }
  egal(RETOUCHES.size, retouches.length, 'toutes les retouches annoncées sont faites')
  const places = new Set()
  for (const s of avant.sections)
    s.blocks.forEach((_, i) => {
      const p = placeDe(s.id, i)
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
  egal(apres.sections.map((x) => x.blocks.filter((b) => b.kind === 'video').length), POINTS_APRES.map(() => 1), 'une vidéo par point (17)')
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
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension des deux anciens points : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  const P = 'primitives'
  const ID = 'integralesdefinies'
  const CI = 'conditioninitiale'
  const A = 'aires'
  egal(cp.pointActuel(apres, CI), CI, 'point gardé')
  egal(cp.blocActuel(apres, P, 0), { section: 'notion-primitive', rang: 0 }, 'vidéo « famille et tableau » → primitive')
  egal(cp.blocActuel(apres, P, 1), { section: 'substitution', rang: 0 }, 'vidéo « substitution et parties » → substitution')
  egal(cp.blocActuel(apres, P, 10), { section: 'primitives-usuelles', rang: 0 }, 'tableau des primitives usuelles → primitives usuelles')
  egal(cp.blocActuel(apres, P, 28), { section: 'integration-parties', rang: 5 }, '∫ ln(x) dx → par parties')
  egal(cp.blocActuel(apres, P, 33), { section: 'changement-variable', rang: 2 }, '∫ x√(x + 1) dx (x = φ(u)) → changement de variable')
  egal(cp.blocActuel(apres, P, 34), { section: 'fonctions-trigonometriques', rang: 1 }, 'puissances de sin et cos → trigonométrie')
  egal(cp.blocActuel(apres, P, 35), { section: 'fractions-rationnelles', rang: 3 }, 'éléments simples → fractions rationnelles')
  egal(cp.blocActuel(apres, P, 37), { section: 'primitives-usuelles', rang: 17 }, 'carte 6gen23 → primitives usuelles')
  egal(cp.blocActuel(apres, ID, 7), { section: 'integrale-definie', rang: 7 }, '« Le sais-tu ? » Riemann → intégrale définie')
  egal(cp.blocActuel(apres, ID, 15), { section: 'theoreme-fondamental', rang: 4 }, 'démonstration de la fonction aire → théorème fondamental')
  egal(cp.blocActuel(apres, ID, 26), { section: 'approximation-numerique', rang: 7 }, 'trapèzes sur x² → valeurs approchées')
  egal(cp.blocActuel(apres, ID, 22), { section: 'calcul-integrale-definie', rang: 6 }, 'parité → calculer une intégrale')
  egal(cp.blocActuel(apres, ID, 44), { section: 'proprietes-integrale', rang: 10 }, 'carte 6gen79 → propriétés')
  egal(cp.blocActuel(apres, P, 38), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, A, 21), { section: A, rang: 21 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${P}:titre`), 'notion-primitive:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${ID}:essentiel`), 'integrale-definie:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${P}:28~2`), 'integration-parties:5~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${P}:carte3`), 'integration-parties:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, `${ID}:carte2`), 'proprietes-integrale:carte0', 'diapo d\'une carte (intégrale ou aire)')
  egal(cp.traduireCleDiapo(apres, `${A}:9`), `${A}:9`, 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [P, CI], derniere: ID }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[P].heritiers, CI].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'integrale-definie', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${P}:3`]: 'su', [`${ID}:3`]: 'revoir', [`${ID}:0`]: 'su', [`${CI}:0`]: 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['integration-parties:0'], cartes['approximation-numerique:0'], cartes['theoreme-fondamental:0'], cartes[`${CI}:0`]], ['su', 'revoir', 'su', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: P, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'notion-primitive', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(P)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 28, k: kind(P, 28) }, { i: 35, k: kind(P, 35) }] } }, s: [cleDe(P)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, P, 28)
  const pB = cp.blocActuel(apres, P, 35)
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 28 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 35 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[P].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[P].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ID, reponse: 'exemple', bloc: 34, bloc_type: 'exemple' })
  egal([sig.section, sig.bloc], ['theoreme-fondamental', 14], 'signalement (valeur moyenne de sin) → théorème fondamental, rang 14')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ID, reponse: 'mot', bloc: null }).section, 'integrale-definie', 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${ID}`, `${SLUG}#${CI}`]), [...ANCIENS[ID].heritiers, CI].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${P}`]), ANCIENS[P].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [ID], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[ID].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${P}:28`, [{ t: 1 }]], [`d:${ID}:titre`, [{ t: 2 }]], [`d:${A}:9`, [{ t: 3 }]]], blanches: { [`${ID}:22`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), ['calcul-integrale-definie:6'], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), ['d:integrale-definie:titre', 'd:integration-parties:5', `d:${A}:9`].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [P, A] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[P].heritiers, A], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-parties.
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [ID, CI]), [...ANCIENS[ID].heritiers, CI], 'carnet : point entier → héritiers')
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
  const r = op.reglageTraduit({ ordre: [ID, P, CI, A, 'volumes', 'longueurarc', 'problemes'], masques: ['problemes'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 12), [...ANCIENS[ID].heritiers, ...ANCIENS[P].heritiers], 'ordre des points : héritiers à la place de chaque ancien point')
  egal(r.ordre.length, 17, 'ordre des points : les 17 points, chacun une fois')
  egal(r.masques, ['problemes'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [P] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[P].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: P, type: 'exercice', cle: '6gen23', parVariante: { A_direct: 1 } }),
      L({ sectionId: ID, type: 'exercice', cle: '6gen25' }),
      L({ sectionId: ID, type: 'exercice', cle: '6gen77' }),
      L({ sectionId: ID, type: 'exercice', cle: '6gen78' }),
      L({ sectionId: ID, type: 'exercice', cle: '6gen79' }),
      L({ sectionId: P, type: 'vraiFaux', cle: 'calculPrimitives' }),
      L({ sectionId: ID, type: 'vraiFaux', cle: 'integralesDefinies' }),
      L({ sectionId: P, type: 'demonstration', nombre: 2 }),
      L({ sectionId: ID, type: 'formule', nombre: 2 }),
      L({ sectionId: P, type: 'comprehension', nombre: 2 }),
      L({ sectionId: CI, type: 'exercice', cle: '6gen24' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', '6gen23'), ['primitives-usuelles×1'], 'plan : 6gen23 → primitives usuelles (sa carte)')
  egal(lignes.find((l) => l.cle === '6gen23')?.parVariante, { A_direct: 1 }, 'plan : 6gen23, variantes choisies gardées')
  egal(ou('exercice', '6gen25'), ['calcul-integrale-definie×1'], 'plan : 6gen25 → calculer une intégrale')
  egal(ou('exercice', '6gen77'), ['proprietes-integrale×1'], 'plan : 6gen77 → propriétés')
  egal(ou('exercice', '6gen78'), ['theoreme-fondamental×1'], 'plan : 6gen78 → théorème fondamental')
  egal(ou('exercice', '6gen79'), ['proprietes-integrale×1'], 'plan : 6gen79 → propriétés')
  egal(ou('exercice', '6gen24'), [`${CI}×1`], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'calculPrimitives'), ['primitives-usuelles×1'], 'plan : vrai/faux « calcul de primitives » → primitives usuelles')
  egal(ou('vraiFaux', 'integralesDefinies'), ['calcul-integrale-definie×1'], 'plan : vrai/faux « intégrales définies » → calculer une intégrale')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  const idsAnciens = (formulesAvant[SLUG]?.[ID] ?? []).map((q) => q.id)
  const idsBanques = ANCIENS[ID].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((a) => a.replace(/\s+/g, ' ').trim() === x.id))
  egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » de l\'intégrale définie retrouvées')
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: ID, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${P}/blocks/28/text`), 's:integration-parties/blocks/5/text', 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${ID}/blocks/apres/15/0`), 's:theoreme-fondamental/blocks/apres/4/0', 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${P}/cartes/3/question`), 's:integration-parties/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${A}/blocks/3/text`), `s:${A}/blocks/3/text`, 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
