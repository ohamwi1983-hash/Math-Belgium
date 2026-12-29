// Vérification du redécoupage du 4e « Géométrie dans l'espace » (17/12/2026, 13 → 14 points), sur le mécanisme générique
// « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`, « Redécouper un
// chapitre : correspondance des anciens points »). Même méthode que `purs-reciproques.mjs`, pour UN ancien point éclaté :
// `percee` « Point de percée et intersection de deux plans » → `point-de-percee` (principal) et `intersection-plans`.
// Les douze autres points gardent leur id et leurs blocs aux mêmes rangs ; neuf d'entre eux gagnent des blocs (et deux des
// cartes) à la FIN, venus des synthèses, explorations et exercices du manuel.
//
//   node scripts/verif-revision-points/purs-geometrie-espace.mjs [commit-de-reference]   (défaut : 77311a24, chapitre d'avant)
//
// (a) CONTENU : chaque bloc et chaque carte d'avant est retrouvé à sa place, IDENTIQUE (JSON), sauf les textes retouchés à
//     dessein (`RETOUCHES`, formules `$…$` gardées) ; questions « Formule », démonstrations et compréhension retrouvées.
// (b) DONNÉES GARDÉES : progression, cartes, dernière étape, « pas encore compris », plan de révision, projection,
//     annotations, impression, carnet, ordre des points, plans d'évaluation, corrections du cours, signalements.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '77311a24'
const SLUG = 'geometrie-dans-espace'
const NIVEAU = '4e'
const CHEMIN = `src/content/chapters/${NIVEAU}/${SLUG}.ts`
const PE = 'percee'
const ANCIENS = {
  [PE]: { principal: 'point-de-percee', heritiers: ['point-de-percee', 'intersection-plans'] },
}
const POINTS_APRES = ['cavaliere', 'determiner-plan', 'deux-droites', 'position', 'deux-plans', 'trois-plans', 'parallelisme', ...ANCIENS[PE].heritiers, 'section', 'fenetre-durer', 'point-de-fuite', 'ombre', 'revision']
// Points qui gardent leur id : même `partie`, blocs d'avant aux mêmes rangs ; `ajout` blocs et `cartes` cartes à la FIN.
const P1 = 'Dessiner l\'espace, positionner droites et plans'
const P2 = 'Constructions sur un solide'
const P3 = 'Perspective centrale et ombres'
const GARDES = {
  cavaliere: { partie: P1, ajout: 4, cartes: 1 },
  'determiner-plan': { partie: P1, ajout: 2, cartes: 0 },
  'deux-droites': { partie: P1, ajout: 3, cartes: 0 },
  position: { partie: P1, ajout: 0, cartes: 0 },
  'deux-plans': { partie: P1, ajout: 1, cartes: 0 },
  'trois-plans': { partie: P1, ajout: 0, cartes: 0 },
  parallelisme: { partie: P1, ajout: 2, cartes: 0 },
  section: { partie: P2, ajout: 4, cartes: 0 },
  'fenetre-durer': { partie: P3, ajout: 1, cartes: 0 },
  'point-de-fuite': { partie: P3, ajout: 4, cartes: 1 },
  ombre: { partie: P3, ajout: 0, cartes: 0 },
  revision: { partie: P3, ajout: 0, cartes: 0 },
}
const ORDRE_CHANGE = new Set()
const KINDS_FIN = ['historique', 'exemple', 'exempleLibre', 'illustration', 'illustrationGroup', 'definition', 'methode', 'para', 'featureTable', 'attention', 'rappel', 'intuition', 'astuce', 'application']

// Textes retouchés à dessein (formules identiques). Le sous-titre « Intersection de deux plans » n'est PAS renommé : son
// texte est la clé de la sous-partie cochée dans le carnet (`percee/intersection-de-deux-plans`).
const RETOUCHES = new Map([
  ['deux-plans:7', 'méthode « deux plans nommés par leurs points » : droite d\'intersection « (point [[#intersection-plans]]) » (au lieu de [[#percee]])'],
  ['point-de-fuite:12', 'encart Alberti : « De pictura (1435), en latin » (au lieu de « Della Pittura (1435) » : la version italienne date de 1436)'],
])
// Blocs nouveaux attendus (place après le redécoupage).
// Vidéos du professeur (playlist, 29/12/2026, une par point) : une vidéo d'avant est remplacée À SA PLACE ; un point qui n'en
// avait pas reçoit la sienne À LA FIN de ses blocs (aucun rang ne bouge) ; une 2e vidéo issue d'un ancien point est gardée.
const VIDEOS_AJOUTEES = ['deux-droites', 'deux-plans', 'parallelisme', 'point-de-percee', 'intersection-plans', 'point-de-fuite', 'ombre']
const NOUVEAUX = [
  'cavaliere:14', 'cavaliere:15', 'cavaliere:16', 'cavaliere:17',
  'determiner-plan:10', 'determiner-plan:11',
  'deux-droites:11', 'deux-droites:12', 'deux-droites:13',
  'deux-plans:14',
  'parallelisme:10', 'parallelisme:11',
  'point-de-percee:6', 'point-de-percee:7',
  'intersection-plans:7', 'intersection-plans:8',
  'section:17', 'section:18', 'section:19', 'section:20',
  'fenetre-durer:10',
  'point-de-fuite:16', 'point-de-fuite:17', 'point-de-fuite:18', 'point-de-fuite:19',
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
  egal(idsAvant, ['cavaliere', 'determiner-plan', 'deux-droites', 'position', 'deux-plans', 'trois-plans', 'parallelisme', PE, 'section', 'fenetre-durer', 'point-de-fuite', 'ombre', 'revision'], 'points d\'avant (13)')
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
      if (b.kind === 'video' && nouveau.kind === 'video' && /^[\w-]{11}$/.test(nouveau.youtubeId ?? '')) {
        identiques++
        if (RETOUCHES.has(cle)) retouches.push(`${cle} → ${place.section}:${place.rang} (vidéo du professeur)`)
      } else if (JSON.stringify(nouveau) === JSON.stringify(b)) {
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
      egal(sectionApres(s.id).blocks.length, s.blocks.length + ajout + (VIDEOS_AJOUTEES.includes(s.id) ? 1 : 0), `${s.id} : même nombre de blocs (+${ajout} à la fin)`)
      for (const champ of ['essentiel', 'enTroisPhrases', 'utilise', 'title', 'kicker', 'titreCourt']) egal(sectionBrute(s.id)[champ], s[champ], `${s.id} : « ${champ} » inchangé`)
      egal(sectionBrute(s.id).cartes.slice(0, s.cartes.length), s.cartes, `${s.id} : cartes d'avant inchangées, à leur rang`)
      egal(sectionBrute(s.id).cartes.length, s.cartes.length + nCartes, `${s.id} : +${nCartes} carte(s) à la fin`)
      egal(sectionBrute(s.id).partie, partie, `${s.id} : partie « ${partie} »`)
      for (const b of sectionBrute(s.id).blocks.slice(s.blocks.length, VIDEOS_AJOUTEES.includes(s.id) ? -1 : undefined)) verifier(KINDS_FIN.includes(b.kind), `${s.id} : ajout de fin = encart, exemple, figure, tableau ou méthode (${b.kind})`)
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
  const rangSection = (c) => apres.sections.findIndex((x) => x.id === c.slice(0, c.lastIndexOf(':')))
  const attendus = [...NOUVEAUX, ...VIDEOS_AJOUTEES.map((id) => `${id}:${sectionApres(id).blocks.length - 1}`)].sort((x, y) => rangSection(x) - rangSection(y) || Number(x.slice(x.lastIndexOf(':') + 1)) - Number(y.slice(y.lastIndexOf(':') + 1)))
  egal(ajoutes, attendus, 'blocs nouveaux : exactement ceux annoncés')
  for (const id of VIDEOS_AJOUTEES) egal(sectionApres(id).blocks.at(-1)?.kind, 'video', `${id} : vidéo du point ajoutée à la fin`)
  for (const [a, { heritiers }] of Object.entries(ANCIENS)) {
    egal(cp.ancienPoint(apres, a)?.length, sectionAvant(a).blocks.length, `ancien point « ${a} » reconstitué (${sectionAvant(a).blocks.length} blocs)`)
    egal(cp.pointsActuels(apres, a), heritiers, `« ${a} » → ses héritiers`)
    egal(cp.pointActuel(apres, a), ANCIENS[a].principal, `« ${a} » → héritier principal`)
    // Ordre relatif des blocs gardé dans chaque héritier.
    for (const h of heritiers) {
      const rangs = sectionApres(h).origineBlocs.filter((o) => o?.startsWith(`${a}:`)).map((o) => Number(o.split(':')[1]))
      if (!ORDRE_CHANGE.has(h)) egal(rangs, [...rangs].sort((x, y) => x - y), `${h} : blocs de « ${a} » dans leur ordre d'avant`)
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
  egal([...compApres].sort(), [...compAvant].sort(), 'questions de compréhension de l\'ancien point : toutes retrouvées, aucune en plus')
  egal(somme(apres.sections.map((s) => payload.apparierEnoncesDemonstration(SLUG, s).blocsSansEnonce.length)), 0, 'chaque exemple du chapitre a son énoncé')

  // ------------------------------------------------------------------ (b) correspondance des clés
  const ID = 'point-de-percee'
  const IP = 'intersection-plans'
  egal(cp.pointActuel(apres, 'section'), 'section', 'point gardé')
  egal(cp.blocActuel(apres, PE, 0), { section: ID, rang: 0 }, 'paragraphe d\'ouverture → point de percée')
  egal(cp.blocActuel(apres, PE, 3), { section: ID, rang: 3 }, 'exemple (AJ) → point de percée, même rang')
  egal(cp.blocActuel(apres, PE, 5), { section: ID, rang: 5 }, 'atelier du plan auxiliaire → point de percée')
  egal(cp.blocActuel(apres, PE, 13), { section: ID, rang: 8 }, 'carte gen102 → point de percée, après les deux blocs nouveaux')
  egal(cp.blocActuel(apres, PE, 6), { section: IP, rang: 0 }, 'sous-titre « Intersection de deux plans » → intersection, en tête')
  egal(cp.blocActuel(apres, PE, 9), { section: IP, rang: 3 }, 'théorème du toit → intersection')
  egal(cp.blocActuel(apres, PE, 10), { section: IP, rang: 4 }, 'démonstration du toit → intersection')
  egal(cp.blocActuel(apres, PE, 12), { section: IP, rang: 6 }, 'exemple « un point commun et une direction » → intersection')
  egal(cp.blocActuel(apres, PE, 14), { section: IP, rang: 9 }, 'carte gen134 → intersection, après les deux blocs nouveaux')
  egal(cp.blocActuel(apres, PE, 15), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, 'section', 9), { section: 'section', rang: 9 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, `${PE}:titre`), `${ID}:titre`, 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, `${PE}:essentiel`), `${ID}:essentiel`, 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, `${PE}:11~2`), `${IP}:5~2`, 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, `${PE}:carte3`), `${IP}:carte1`, 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'ombre:5'), 'ombre:5', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: [PE, 'section'], derniere: PE }))
  const p = parcours.lireParcours(apres)
  egal([...p.lues].sort(), [...ANCIENS[PE].heritiers, 'section'].sort(), 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, ID, 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ [`${PE}:0`]: 'su', [`${PE}:1`]: 'revoir', [`${PE}:2`]: 'su', [`${PE}:3`]: 'revoir', 'cavaliere:0': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes[`${ID}:0`], cartes[`${ID}:1`], cartes[`${IP}:0`], cartes[`${IP}:1`], cartes['cavaliere:0']], ['su', 'revoir', 'su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  egal(cartes[`${ID}:2`], undefined, 'carte nouvelle : aucun état hérité')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: PE, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, ID, 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève).
  const pc = await charger('/src/lib/pasCompris.ts')
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const kind = (a, i) => sectionAvant(a).blocks[i].kind
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [cleDe(PE)]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 3, k: kind(PE, 3) }, { i: 11, k: kind(PE, 11) }] } }, s: [cleDe(PE)] }))
  const etat = pc.lirePasCompris()
  const pA = cp.blocActuel(apres, PE, 3)
  const pB = cp.blocActuel(apres, PE, 11)
  egal([pA.section, pB.section], [ID, IP], 'passages : deux héritiers différents')
  egal(etat.p[cleDe(pA.section)]?.b?.some((x) => x.i === pA.rang), true, `passage 3 → ${pA.section}:${pA.rang}`)
  egal(etat.p[cleDe(pB.section)]?.b?.some((x) => x.i === pB.rang), true, `passage 11 → ${pB.section}:${pB.rang}`)
  egal(ANCIENS[PE].heritiers.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(ANCIENS[PE].heritiers.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: PE, reponse: 'exemple', bloc: 10, bloc_type: 'exempleLibre' })
  egal([sig.section, sig.bloc], [IP, 4], 'signalement (démonstration du toit) → intersection, rang 4')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: PE, reponse: 'mot', bloc: null }).section, ID, 'signalement sans passage → héritier principal')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#${PE}`, `${SLUG}#ombre`]), [...ANCIENS[PE].heritiers, 'ombre'].map((h) => `${SLUG}#${h}`), 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${PE}`]), ANCIENS[PE].heritiers.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé, annotations.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: [PE], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ANCIENS[PE].heritiers, 'projection : points choisis')
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [[`d:${PE}:11`, [{ t: 1 }]], [`d:${PE}:titre`, [{ t: 2 }]], ['d:section:5', [{ t: 3 }]]], blanches: { [`${PE}:11`]: [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${IP}:5`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${IP}:5`, `d:${ID}:titre`, 'd:section:5'].sort(), 'annotations de projection : blocs déplacés retrouvés')

  // Réglages d'impression.
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [PE, 'ombre'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...ANCIENS[PE].heritiers, 'ombre'], 'impression : points cochés')

  // Carnet (séances) : point entier et sous-partie « Intersection de deux plans ».
  const carnet = await charger('/src/lib/carnet.ts')
  egal(carnet.traduireParties(NIVEAU, SLUG, [PE, 'ombre']), [...ANCIENS[PE].heritiers, 'ombre'], 'carnet : point entier → héritiers')
  const structureApres = carnet.structureChapitre(apres, null)
  {
    const st = carnet.structureChapitre(avant, null).find((x) => x.id === PE)
    verifier((st?.sousParties.length ?? 0) > 0, `carnet : sous-parties de « ${PE} » lues`)
    for (const sp of st?.sousParties ?? []) {
      const t = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
      verifier(t.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${t.join(', ')})`)
      const cible = structureApres.find((x) => x.id === t[0].split('/')[0])
      verifier(!!cible && (t[0].includes('/') ? cible.sousParties.some((y) => y.id === t[0] && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t[0]}`)
      if (/intersection/i.test(sp.titre)) egal(t[0].split('/')[0], IP, 'carnet : « Intersection de deux plans » → le point de l\'intersection')
    }
  }

  // Ordre des points du professeur (0023).
  const op = await charger('/src/lib/ordrePoints.ts')
  const reste = idsAvant.filter((x) => x !== PE && x !== 'section')
  const r = op.reglageTraduit({ ordre: ['section', PE, ...reste], masques: ['ombre'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 3), ['section', ...ANCIENS[PE].heritiers], 'ordre des points : héritiers à la place de l\'ancien point')
  egal([...r.ordre].sort(), [...POINTS_APRES].sort(), 'ordre des points : les 14 points, chacun une fois')
  egal(r.masques, ['ombre'], 'ordre des points : point masqué gardé')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [PE] }, { levelSlug: NIVEAU, slug: SLUG }).masques, ANCIENS[PE].heritiers, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré.
  const Lg = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      Lg({ sectionId: PE, type: 'exercice', cle: 'gen102', parVariante: { a: 1 } }),
      Lg({ sectionId: PE, type: 'demonstration', nombre: 2 }),
      Lg({ sectionId: PE, type: 'formule', nombre: 2 }),
      Lg({ sectionId: PE, type: 'comprehension', nombre: 2 }),
      Lg({ sectionId: 'parallelisme', type: 'vraiFaux', cle: 'parallelismePercee' }),
      Lg({ sectionId: 'section', type: 'exercice', cle: 'gen40' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen102'), [`${ID}×1`], 'plan : gen102 → point de percée (sa carte)')
  egal(lignes.find((l) => l.cle === 'gen102')?.parVariante, { a: 1 }, 'plan : gen102, variantes choisies gardées')
  egal(ou('exercice', 'gen40'), ['section×1'], 'plan : point gardé intact')
  egal(ou('vraiFaux', 'parallelismePercee'), ['parallelisme×1'], 'plan : vrai/faux d\'un point gardé intact')
  egal(somme(ou('demonstration').map((x) => Number(x.split('×')[1]))), 2, 'plan : démonstrations au hasard, même nombre')
  egal(somme(ou('formule').map((x) => Number(x.split('×')[1]))), 2, 'plan : formules au hasard, même nombre')
  egal(somme(ou('comprehension').map((x) => Number(x.split('×')[1]))), 2, 'plan : compréhension, même nombre')
  {
    const idsAnciens = (formulesAvant[SLUG]?.[PE] ?? []).map((q) => q.id)
    const idsBanques = ANCIENS[PE].heritiers.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id }))).filter((x) => idsAnciens.some((i) => i.replace(/\s+/g, ' ').trim() === x.id))
    egal(idsBanques.length, idsAnciens.length, 'plan : toutes les anciennes questions « Formule » retrouvées')
    const { lignes: lf } = payload.traduireLignesAnciennes([Lg({ sectionId: PE, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
    for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
    egal(new Set(idsBanques.map((x) => x.h)).size, 2, 'plan : les deux questions « Formule » vont dans deux héritiers')
  }

  // Corrections du cours (0018).
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, `s:${PE}/blocks/11/text`), `s:${IP}/blocks/5/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${PE}/blocks/apres/10/0`), `s:${IP}/blocks/apres/4/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, `s:${PE}/cartes/3/question`), `s:${IP}/cartes/1/question`, 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, `s:${PE}/blocks/2/items/0`), `s:${ID}/blocks/2/items/0`, 'correction : méthode du point de percée')
  egal(cc.traduireCibleCorrection(apres, 's:section/blocks/3/text'), 's:section/blocks/3/text', 'correction : point gardé')

  // Liens d'autres années vers ce chapitre : vers l'héritier du point de percée.
  const tous = LEVELS_BRUTS.flatMap((l) => l.chapters)
  const textes = JSON.stringify(tous.filter((c) => c.slug !== SLUG))
  verifier(!textes.includes(`${NIVEAU}/${SLUG}#${PE}]`) && !textes.includes(`${NIVEAU}/${SLUG}#${PE}|`), 'aucun lien d\'un autre chapitre vers l\'ancien id')
  verifier((textes.match(new RegExp(`${NIVEAU}/${SLUG}#${ID}\\]`, 'g')) ?? []).length === 2, 'les deux liens « point de percée » (5e (6h), 6e (4h)) visent le point de percée')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const x of retouches) console.log(`  retouché : ${x}`)
  for (const x of ajoutes) console.log(`  nouveau  : ${x} (${sectionApres(x.split(':')[0]).blocks[Number(x.split(':')[1])].kind})`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
