// Vérification du redécoupage du 4e « Cercle trigonométrique et triangles quelconques » (15/12/2026) et du mécanisme
// générique « ancien point → nouveau point » (`src/lib/correspondancePoints.ts`, `.claude/rules/content-authoring.md`,
// « Redécouper un chapitre : correspondance des anciens points »).
//
//   node scripts/verif-revision-points/purs.mjs [commit-de-reference]   (défaut : 608d5f59, chapitre avant le redécoupage)
//
// (a) CONTENU : le chapitre d'avant est relu depuis git (`git show <commit>:…`) ; chaque bloc et chaque carte « Teste-toi »
//     d'avant est retrouvé à la place que donne la correspondance, IDENTIQUE (JSON), sauf les textes retouchés à dessein
//     (liste `RETOUCHES`) dont les formules `$…$` doivent rester les mêmes ; questions « Formule » et démonstrations de
//     l'ancien point toutes retrouvées dans un héritier, et dans le point où le bloc est allé.
// (b) DONNÉES GARDÉES : chaque lecteur du site reçoit des données écrites avec les anciens ids (navigateur simulé :
//     progression, cartes, dernière étape, « pas encore compris », plan de révision, choix de projection, réglages
//     d'impression ; données du compte : séances du carnet, ordre des points, annotations de projection, lignes d'un plan
//     d'évaluation, corrections du cours, signalements) et doit les rendre sous les nouveaux ids, au bon bloc.
// Les copies temporaires du code d'avant (`__ancien__*`) sont retirées à la fin.
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '608d5f59'
const SLUG = 'cercle-trigonometrique-triangles'
const NIVEAU = '4e'
const ANCIEN = 'triangle'
const HERITIERS = ['loi-sinus', 'loi-cosinus', 'quelle-formule', 'aire-triangle']

// Textes retouchés à dessein lors du redécoupage (ancienne place → raison). Formules gardées, texte différent.
const RETOUCHES = new Map([
  ['triangle:2', 'renvoi « (points [[#loi-sinus,#loi-cosinus]]) » ajouté'],
  ['triangle:34', 'étiquette « aire (formule du point [[#aire-triangle]]) » de l\'exemple SAS'],
  ['triangle:42', 'la figure d\'Al-Kashi est reprise dans le point : « (point [[#loi-cosinus]]) … La voici à nouveau. »'],
  ['revision:1', 'présentation du quiz de fin : thèmes rattachés aux nouveaux points'],
])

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

// Navigateur simulé (localStorage / sessionStorage / window) pour les lecteurs du site.
const stockage = () => {
  const m = new Map()
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size } }
}
globalThis.localStorage = stockage()
globalThis.sessionStorage = stockage()
globalThis.window = globalThis
globalThis.addEventListener ??= () => {}
globalThis.dispatchEvent ??= () => true

copier(`src/content/chapters/4e/__ancien__${SLUG}.ts`, git(`src/content/chapters/4e/${SLUG}.ts`))
copier('src/lib/questionsFormules/__ancien__niveau4e.ts', git('src/lib/questionsFormules/niveau4e.ts'))
copier('src/lib/__ancien__evaluationPayload.ts', git('src/lib/evaluationPayload.ts') + '\nexport { ENONCES_DEMONSTRATION as __ENONCES, QUESTIONS_COMPREHENSION as __COMPREHENSION }\n')

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
try {
  const charger = (m) => vite.ssrLoadModule(m)
  const ancienModule = await charger(`/src/content/chapters/4e/__ancien__${SLUG}.ts`)
  const avant = Object.values(ancienModule).find((v) => v && v.slug === SLUG)
  const { findChapter, LEVELS_BRUTS } = await charger('/src/content/chaptersIndex.ts')
  const apres = findChapter(NIVEAU, SLUG)
  // Contenu comparé tel qu'ÉCRIT (les renvois `[[#…]]` non calculés, comme dans le fichier d'avant).
  const apresBrut = LEVELS_BRUTS.flatMap((l) => l.chapters).find((c) => c.levelSlug === NIVEAU && c.slug === SLUG)
  const cp = await charger('/src/lib/correspondancePoints.ts')
  const payload = await charger('/src/lib/evaluationPayload.ts')
  const { FORMULES_4E: formulesAvant } = await charger('/src/lib/questionsFormules/__ancien__niveau4e.ts')
  const payloadAvant = await charger('/src/lib/__ancien__evaluationPayload.ts')

  // ------------------------------------------------------------------ (a) contenu
  const idsAvant = avant.sections.map((s) => s.id)
  egal(idsAvant, ['cercle', 'identite', 'remarquables', 'associes', 'equations', 'triangle', 'triangulation', 'revision'], 'points d\'avant')
  egal(apres.sections.map((s) => s.id), ['cercle', 'identite', 'remarquables', 'associes', 'equations', ...HERITIERS, 'triangulation', 'revision'], 'points d\'après (11)')
  egal(apres.sections.map((s) => s.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'numéros 1 à 11')
  const sectionApres = (id) => apres.sections.find((s) => s.id === id)
  const sectionBrute = (id) => apresBrut.sections.find((s) => s.id === id)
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
      // Vidéos du professeur (playlist du 25/12/2026, une par point) : une vidéo d'avant remplacée À SA PLACE.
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
    if (s.id !== ANCIEN) egal(sectionApres(s.id).blocks.length, s.blocks.length, `${s.id} : même nombre de blocs`)
  }
  // Chaque place nouvelle reçoit au plus un ancien bloc ; les blocs nouveaux (origine null) sont listés.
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
  for (const s of apres.sections) s.blocks.forEach((b, i) => !places.has(`${s.id}:${i}`) && ajoutes.push(`${s.id}:${i} (${b.kind})`))
  const ancienTriangle = avant.sections.find((s) => s.id === ANCIEN)
  egal(cp.ancienPoint(apres, ANCIEN)?.length, ancienTriangle.blocks.length, 'ancien point reconstitué : 61 blocs')

  // Questions « Formule » de l'ancien point : toutes dans un héritier.
  const idsFormulesAvant = (formulesAvant[SLUG]?.[ANCIEN] ?? []).map((q) => q.id)
  const { QUESTIONS_FORMULES } = await charger('/src/lib/questionsFormules/index.ts')
  for (const id of idsFormulesAvant) {
    const trouve = HERITIERS.filter((h) => (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).some((q) => q.id === id))
    verifier(trouve.length === 1, `question « Formule » ${id} : dans ${trouve.length} héritier(s)`)
  }
  egal(HERITIERS.reduce((n, h) => n + (QUESTIONS_FORMULES[SLUG]?.[h] ?? []).length, 0), idsFormulesAvant.length, 'questions « Formule » : même nombre')
  verifier(idsFormulesAvant.length > 0, 'questions « Formule » de l\'ancien point lues')
  // Démonstrations : chaque bloc « Démonstration… » de l'ancien point a son énoncé dans le point où le bloc est allé.
  const enoncesAvant = payloadAvant.__ENONCES[SLUG]?.[ANCIEN] ?? []
  const demos = ancienTriangle.blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'exempleLibre' && /^\s*démonstration/i.test(b.label ?? ''))
  const questionsDemoAvant = payloadAvant.deriveQuestionsOuvertes(SLUG, ancienTriangle)
  verifier(questionsDemoAvant.length === demos.length && demos.length > 0, `démonstrations de l'ancien point : ${questionsDemoAvant.length} questions pour ${demos.length} blocs`)
  for (const { b, i } of demos) {
    const p = cp.blocActuel(apres, ANCIEN, i)
    const q = questionsDemoAvant.find((x) => x.titre === b.label) ?? questionsDemoAvant[demos.findIndex((d) => d.i === i)]
    const banque = payload.deriveQuestionsOuvertes(SLUG, sectionApres(p.section))
    const nouvelle = banque.find((x) => x.id === q?.id)
    verifier(!!nouvelle, `démonstration « ${b.label} » : question ${q?.id} dans le point ${p.section}`)
    if (nouvelle) egal(nouvelle.enonce, q.enonce, `démonstration « ${b.label} » : même énoncé`)
  }
  egal(HERITIERS.reduce((n, h) => n + payload.deriveQuestionsOuvertes(SLUG, sectionApres(h)).length, 0), questionsDemoAvant.length, 'démonstrations : même nombre')
  egal(HERITIERS.reduce((n, h) => n + payload.apparierEnoncesDemonstration(SLUG, sectionApres(h)).enonces.length, 0), enoncesAvant.length, 'énoncés de démonstration : même nombre')
  const comprehensionAvant = payloadAvant.__COMPREHENSION[SLUG]?.[ANCIEN] ?? []
  egal(HERITIERS.reduce((n, h) => n + payload.deriveQuestionsComprehension(SLUG, h).length, 0), comprehensionAvant.length, 'questions de compréhension : même nombre')

  // ------------------------------------------------------------------ (b) correspondance des clés
  egal(cp.pointActuel(apres, ANCIEN), 'loi-sinus', 'ancien point → héritier principal')
  egal(cp.pointsActuels(apres, ANCIEN), HERITIERS, 'ancien point → ses quatre héritiers')
  egal(cp.pointActuel(apres, 'triangulation'), 'triangulation', 'point gardé')
  egal(cp.pointActuel(apres, 'inconnu'), null, 'id inconnu')
  // Bloc de chaque héritier : ceux attendus du plan de découpage.
  egal(cp.blocActuel(apres, ANCIEN, 1), { section: 'loi-cosinus', rang: 0 }, 'bloc 1 (figure du triangle) → loi des cosinus')
  egal(cp.blocActuel(apres, ANCIEN, 38), { section: 'aire-triangle', rang: 0 }, 'bloc 38 → aire')
  egal(cp.blocActuel(apres, ANCIEN, 60), { section: 'quelle-formule', rang: 8 }, 'bloc 60 (carte gen81) → quelle formule')
  egal(cp.blocActuel(apres, ANCIEN, 61), null, 'rang au-delà de l\'ancien point')
  egal(cp.blocActuel(apres, 'revision', 2), { section: 'revision', rang: 2 }, 'point gardé : même rang')
  egal(cp.traduireCleDiapo(apres, 'triangle:titre'), 'loi-sinus:titre', 'diapo de titre')
  egal(cp.traduireCleDiapo(apres, 'triangle:essentiel'), 'loi-sinus:essentiel', 'diapo « L\'essentiel »')
  egal(cp.traduireCleDiapo(apres, 'triangle:40~2'), 'aire-triangle:2~2', 'diapo d\'un bloc, page gardée')
  egal(cp.traduireCleDiapo(apres, 'triangle:carte0'), 'loi-cosinus:carte0', 'diapo d\'une carte')
  egal(cp.traduireCleDiapo(apres, 'equations:3'), 'equations:3', 'diapo d\'un point gardé')

  // Navigateur : progression, cartes, dernière étape.
  const parcours = await charger('/src/lib/parcoursChapitre.ts')
  localStorage.setItem(`parcours:${NIVEAU}/${SLUG}`, JSON.stringify({ lues: ['cercle', ANCIEN], derniere: ANCIEN }))
  const p = parcours.lireParcours(apres)
  egal(p.lues, ['cercle', ...HERITIERS], 'progression : un ancien point compris vaut pour ses héritiers')
  egal(p.derniere, 'loi-sinus', 'progression : dernière étape → héritier principal')
  localStorage.setItem(`cartes:${NIVEAU}/${SLUG}`, JSON.stringify({ 'triangle:0': 'su', 'triangle:3': 'revoir', 'cercle:1': 'su' }))
  const cartes = parcours.lireEtatsCartes(apres)
  egal([cartes['loi-cosinus:0'], cartes['aire-triangle:1'], cartes['cercle:1']], ['su', 'revoir', 'su'], 'cartes « Teste-toi » à leur nouvelle place')
  localStorage.setItem('parcours:derniere-etape', JSON.stringify({ [NIVEAU]: { chapitre: SLUG, section: ANCIEN, quand: 1 } }))
  egal(parcours.lireDernieresEtapes()[NIVEAU]?.section, 'loi-sinus', 'accueil « Reprendre » → héritier principal')

  // « Pas encore compris » (élève) : passages vers leur nouveau point.
  const pc = await charger('/src/lib/pasCompris.ts')
  localStorage.setItem(pc.CLE_PAS_COMPRIS, JSON.stringify({ v: 1, p: { [`${NIVEAU}/${SLUG}#${ANCIEN}`]: { t: 5, r: 'exemple', q: 'Pourquoi ?', b: [{ i: 25, k: 'exempleLibre' }, { i: 40, k: blocKind(ancienTriangle, 40) }] } }, s: [`${NIVEAU}/${SLUG}#${ANCIEN}`] }))
  const etat = pc.lirePasCompris()
  const cleDe = (s) => `${NIVEAU}/${SLUG}#${s}`
  const placeA = cp.blocActuel(apres, ANCIEN, 25)
  const placeB = cp.blocActuel(apres, ANCIEN, 40)
  egal(etat.p[cleDe(placeA.section)]?.b, [{ i: placeA.rang, k: 'exempleLibre' }], `passage 25 → ${placeA.section}:${placeA.rang}`)
  egal(etat.p[cleDe(placeB.section)]?.b, [{ i: placeB.rang, k: blocKind(ancienTriangle, 40) }], `passage 40 → ${placeB.section}:${placeB.rang}`)
  egal(HERITIERS.map((h) => etat.p[cleDe(h)]?.q).filter(Boolean), ['Pourquoi ?'], 'question de l\'élève gardée, une seule fois')
  verifier(HERITIERS.every((h) => etat.s.includes(cleDe(h))), '« Déjà signalé » vaut pour chaque héritier')
  // Signalement côté professeur (ligne Supabase écrite avec l'ancien point).
  const sig = pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ANCIEN, reponse: 'exemple', bloc: 40, bloc_type: 'x' })
  egal([sig.section, sig.bloc], [placeB.section, placeB.rang], 'signalement reçu → nouveau point et rang')
  egal(pc.traduireSignalement({ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ANCIEN, reponse: 'mot', bloc: null }).section, 'loi-sinus', 'signalement sans passage → héritier principal')
  egal(pc.regrouperSignalements([{ classe_id: 'c', chapitre: `${NIVEAU}/${SLUG}`, section: ANCIEN, reponse: 'exemple', bloc: -1, bloc_type: 'essentiel', lot: 'L' }], 'c').map((l) => l.section), ['loi-sinus'], 'carte « Ce qui coince » : sous le nouveau point')

  // Plan de révision (élève).
  const plan = await charger('/src/lib/planRevisionStockage.ts')
  egal(plan.traduireEtapesPlan(NIVEAU, [`${SLUG}#equations`, `${SLUG}#${ANCIEN}`]), [`${SLUG}#equations`, ...HERITIERS.map((h) => `${SLUG}#${h}`)], 'plan : étapes')
  egal(plan.traduireFaitesPlan(NIVEAU, [`2026-12-01:relire:${SLUG}#${ANCIEN}`]), HERITIERS.map((h) => `2026-12-01:relire:${SLUG}#${h}`), 'plan : relecture faite → chaque héritier')

  // Projection : choix mémorisé.
  const diapos = await charger('/src/lib/projection/diapos.ts')
  localStorage.setItem(`projection:${NIVEAU}/${SLUG}`, JSON.stringify({ etapes: ['equations', ANCIEN], inclure: [], ecran: 'un' }))
  egal(diapos.lireChoix(apres, { etapes: [], inclure: [], ecran: 'un' }).etapes, ['equations', ...HERITIERS], 'projection : points choisis')
  // Annotations de projection (navigateur, compte, cours publié) : même traduction.
  const ann = await charger('/src/lib/projection/annotations.ts')
  const d = ann.traduireAnnotations({ v: 1, pages: [['d:triangle:40', [{ t: 1 }]], ['d:triangle:titre', [{ t: 2 }]], ['d:equations:3', [{ t: 3 }]]], blanches: { 'triangle:40': [] }, vues: {}, fond: 'uni', maj: 1 }, `${NIVEAU}/${SLUG}`)
  egal(Object.keys(d.blanches), [`${placeB.section}:${placeB.rang}`], 'annotations : pages blanches de la diapo déplacée')
  egal(d.pages.map(([k]) => k).sort(), [`d:${placeB.section}:${placeB.rang}`, 'd:equations:3', 'd:loi-sinus:titre'].sort(), 'annotations de projection : bloc déplacé retrouvé')

  // Réglages d'impression (navigateur).
  const imp = await charger('/src/lib/impression/reglages.ts')
  localStorage.setItem(`impression:${NIVEAU}/${SLUG}`, JSON.stringify({ quoi: 'points', points: [ANCIEN, 'revision'] }))
  egal(imp.reglagesGardes(NIVEAU, SLUG, apres.sections.map((s) => s.id)).points, [...HERITIERS, 'revision'], 'impression : points cochés')

  // Carnet (séances, Supabase en lecture) : point entier et sous-partie.
  const carnet = await charger('/src/lib/carnet.ts')
  const sousTitres = ancienTriangle.blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'subheading')
  const structureApres = carnet.structureChapitre(apres, null)
  egal(carnet.traduireParties(NIVEAU, SLUG, [ANCIEN, 'cercle']), [...HERITIERS, 'cercle'], 'carnet : point entier → héritiers')
  const structureAvant = carnet.structureChapitre(avant, null).find((x) => x.id === ANCIEN)
  for (const sp of structureAvant?.sousParties ?? []) {
    const traduites = carnet.traduireParties(NIVEAU, SLUG, [sp.id])
    verifier(traduites.length === 1, `carnet : sous-partie « ${sp.titre} » → une seule partie (${traduites.join(', ')})`)
    const t = traduites[0]
    const sec = t.split('/')[0]
    const cible = structureApres.find((x) => x.id === sec)
    verifier(!!cible && (t.includes('/') ? cible.sousParties.some((y) => y.id === t && y.titre === sp.titre) : true), `carnet : sous-partie « ${sp.titre} » → ${t}`)
  }
  verifier(sousTitres.length > 0 && (structureAvant?.sousParties.length ?? 0) > 0, 'carnet : sous-parties de l\'ancien point lues')

  // Ordre des points du professeur (0023) : ancien point déplacé en tête et masqué.
  const op = await charger('/src/lib/ordrePoints.ts')
  const r = op.reglageTraduit({ ordre: [ANCIEN, 'cercle', 'identite', 'remarquables', 'associes', 'equations', 'triangulation', 'revision'], masques: ['revision'] }, { levelSlug: NIVEAU, slug: SLUG })
  egal(r.ordre.slice(0, 5), [...HERITIERS, 'cercle'], 'ordre des points : héritiers à la place de l\'ancien point')
  egal(op.reglageTraduit({ ordre: idsAvant, masques: [ANCIEN] }, { levelSlug: NIVEAU, slug: SLUG }).masques, HERITIERS, 'ordre des points : ancien point masqué → héritiers masqués')

  // Plan d'évaluation enregistré (coffre, navigateur, partage) : lignes relues.
  const L = (o) => ({ chapitreSlug: SLUG, processus: 2, nombre: 1, points: 2, ...o })
  const { lignes } = payload.traduireLignesAnciennes(
    [
      L({ sectionId: ANCIEN, type: 'exercice', cle: 'gen74', parVariante: { a: 1 } }),
      L({ sectionId: ANCIEN, type: 'exercice', cle: 'gen19' }),
      L({ sectionId: ANCIEN, type: 'exercice', cle: 'gen75' }),
      L({ sectionId: ANCIEN, type: 'vraiFaux', cle: 'triangleQuelconque' }),
      L({ sectionId: ANCIEN, type: 'formule', nombre: 2 }),
      L({ sectionId: ANCIEN, type: 'demonstration', nombre: 3 }),
      L({ sectionId: ANCIEN, type: 'comprehension', nombre: 2 }),
      L({ sectionId: 'equations', type: 'exercice', cle: 'gen18' }),
    ],
    [apres],
  )
  const ou = (type, cle) => lignes.filter((l) => l.type === type && (cle === undefined || l.cle === cle)).map((l) => `${l.sectionId}×${l.nombre}`)
  egal(ou('exercice', 'gen74'), ['loi-sinus×1'], 'plan : gen74 → loi des sinus')
  egal(ou('exercice', 'gen19'), ['quelle-formule×1'], 'plan : gen19 → quelle formule')
  egal(ou('exercice', 'gen75'), ['aire-triangle×1'], 'plan : gen75 → aire')
  egal(ou('exercice', 'gen18'), ['equations×1'], 'plan : point gardé intact')
  egal(ou('vraiFaux'), ['quelle-formule×1'], 'plan : vrai/faux « triangle quelconque » → quelle formule')
  egal(ou('demonstration').reduce((n, x) => n + Number(x.split('×')[1]), 0), 3, 'plan : démonstrations au hasard, même nombre')
  egal(ou('formule').reduce((n, x) => n + Number(x.split('×')[1]), 0), 2, 'plan : formules au hasard, même nombre')
  egal(ou('comprehension').reduce((n, x) => n + Number(x.split('×')[1]), 0), 2, 'plan : compréhension, même nombre')
  // Formules CHOISIES : chaque id va au point dont la banque le contient.
  const idsBanques = HERITIERS.flatMap((h) => payload.deriveQuestionsFormules(apres, h).map((q) => ({ h, id: q.id })))
  const { lignes: lf } = payload.traduireLignesAnciennes([L({ sectionId: ANCIEN, type: 'formule', nombre: idsBanques.length, choix: idsBanques.map((x) => x.id), pointsParChoix: Object.fromEntries(idsBanques.map((x) => [x.id, 3])) })], [apres])
  for (const { h, id } of idsBanques) verifier(lf.some((l) => l.sectionId === h && l.choix?.includes(id) && l.pointsParChoix?.[id] === 3), `plan : formule choisie ${id} → ${h} (points gardés)`)
  egal(lf.reduce((n, l) => n + l.nombre, 0), idsBanques.length, 'plan : formules choisies, même nombre')

  // Corrections du cours (0018) : cibles en coordonnées du code d'avant.
  const cc = await charger('/src/lib/correctionsCours.ts')
  egal(cc.traduireCibleCorrection(apres, 's:triangle/blocks/40/text'), `s:${placeB.section}/blocks/${placeB.rang}/text`, 'correction : texte d\'un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, 's:triangle/blocks/apres/40/0'), `s:${placeB.section}/blocks/apres/${placeB.rang}/0`, 'correction : ajout après un bloc déplacé')
  egal(cc.traduireCibleCorrection(apres, 's:triangle/blocks/40/masque'), `s:${placeB.section}/blocks/${placeB.rang}/masque`, 'correction : masquage')
  egal(cc.traduireCibleCorrection(apres, 's:triangle/cartes/0/question'), 's:loi-cosinus/cartes/0/question', 'correction : carte')
  egal(cc.traduireCibleCorrection(apres, 's:equations/blocks/3/text'), 's:equations/blocks/3/text', 'correction : point gardé')

  console.log(`Contenu : ${blocsCompares} blocs d'avant retrouvés (${identiques} identiques, ${retouches.length} retouchés à dessein), ${ajoutes.length} blocs nouveaux.`)
  for (const r of retouches) console.log(`  retouché : ${r}`)
  for (const a of ajoutes) console.log(`  nouveau  : ${a}`)
} finally {
  await vite.close()
  for (const c of copies) rmSync(c, { force: true })
}
console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)

function blocKind(section, i) {
  return section.blocks[i]?.kind
}
