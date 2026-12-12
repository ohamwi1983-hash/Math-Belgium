// Vérification au build — guide du site (`/guide/...`, 12/12/2026). Échec du build si :
// - une adresse `/guide/...` écrite dans `src/` (chaîne entre guillemets, apostrophes ou accents graves) n'existe pas,
//   ou si son ancre `#…` ne vise aucun domaine / aucune partie du catalogue ;
// - une fiche n'a pas 3 à 6 étapes, cite une capture absente de `captures.ts` ou dont l'image manque dans
//   `public/guide/`, ou une pastille dont le repère n'a pas été mesuré, ou dont le numéro n'est pas une étape ;
// - une carte du catalogue renvoie à une fiche inconnue ; un domaine cite une fiche ou une vignette inconnue ;
// - une carte du domaine déplié vise une capture inconnue ou une possibilité qui n'existe pas ;
// - une galerie (`galeries/*.ts`) a une carte sans capture, sans nom ou au filtre inconnu ; un lien `galerie` vise une
//   galerie inconnue.
// Même mécanisme que scripts/verifier-liens-chapitres.mjs (`vite.ssrLoadModule`).
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createServer } from 'vite'

const RACINE = process.cwd()
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let erreurs = 0
const erreur = (m) => {
  erreurs++
  console.error(`✗ ${m}`)
}
try {
  const g = await vite.ssrLoadModule('/src/content/guide/index.ts')
  const routes = new Set(g.routesGuide())
  const ancres = {
    '/guide/professeur': new Set([...g.DOMAINES_PROFESSEUR.map((d) => d.id), 'fiches', ...g.DOMAINES_PROFESSEUR.flatMap((d) => d.possibilites.map((_, i) => g.ancrePossibilite(d, i)))]),
    '/guide/eleve': new Set([...g.DOMAINES_ELEVE.map((d) => d.id), ...g.DOMAINES_ELEVE.flatMap((d) => d.possibilites.map((_, i) => g.ancrePossibilite(d, i)))]),
    [g.LIEN_CONTENU]: new Set(g.CONTENU.annees.map((a) => a.slug)),
  }
  const controlerLien = (lien, ou) => {
    const [chemin, ancre] = lien.split('#')
    const c = chemin.replace(/\/+$/, '') || '/'
    if (!routes.has(c)) return erreur(`${ou} : adresse du guide inconnue « ${lien} »`)
    if (ancre && !(ancres[c]?.has(ancre) ?? false)) erreur(`${ou} : ancre inconnue « #${ancre} » sur ${c}`)
  }

  // 1. Adresses `/guide/...` citées dans src/.
  const RE = /(['"`])(\/guide(?:\/[a-z0-9-]+)*\/?)(#[a-z0-9-]+)?(?=['"`?])/g
  let cites = 0
  const parcourir = (dossier) => {
    for (const nom of readdirSync(dossier)) {
      const f = join(dossier, nom)
      if (statSync(f).isDirectory()) parcourir(f)
      else if (/\.(tsx?|mjs|js)$/.test(nom)) {
        const texte = readFileSync(f, 'utf8')
        for (const m of texte.matchAll(RE)) {
          cites++
          const ligne = texte.slice(0, m.index).split('\n').length
          controlerLien(m[2] + (m[3] ?? ''), `${relative(RACINE, f)}:${ligne}`)
        }
      }
    }
  }
  parcourir(join(RACINE, 'src'))

  // 2. Fiches : étapes, captures, pastilles, voir aussi.
  const image = (cap) => existsSync(join(RACINE, 'public', 'guide', cap.fichier))
  for (const f of [...g.FICHES_PROFESSEUR, ...g.FICHES_ELEVE]) {
    const ou = `fiche ${f.public}/${f.slug}`
    if (f.etapes.length < 3 || f.etapes.length > 6) erreur(`${ou} : ${f.etapes.length} étape(s) (il en faut 3 à 6)`)
    if (f.captures.length === 0) erreur(`${ou} : aucune capture`)
    for (const c of f.captures) {
      const cap = g.CAPTURES[c.capture]
      if (!cap) {
        erreur(`${ou} : capture inconnue « ${c.capture} » (scripts/guide/capturer.mjs)`)
        continue
      }
      if (!image(cap)) erreur(`${ou} : image manquante public/guide/${cap.fichier}`)
      for (const p of c.pastilles ?? []) {
        if (!cap.reperes[p.repere]) erreur(`${ou} : repère « ${p.repere} » non mesuré sur la capture « ${c.capture} »`)
        if (!Number.isInteger(p.n) || p.n < 1 || p.n > f.etapes.length) erreur(`${ou} : pastille ${p.n} sans étape correspondante`)
      }
    }
    for (const v of f.voirAussi) if (v.lien.startsWith('/guide')) controlerLien(v.lien, `${ou} (voir aussi)`)
  }
  const slugs = { professeur: new Set(g.FICHES_PROFESSEUR.map((f) => f.slug)), eleve: new Set(g.FICHES_ELEVE.map((f) => f.slug)) }
  if (slugs.professeur.size !== g.FICHES_PROFESSEUR.length || slugs.eleve.size !== g.FICHES_ELEVE.length) erreur('deux fiches ont le même slug')

  // 3. Catalogues.
  for (const [pub, domaines] of [['professeur', g.DOMAINES_PROFESSEUR], ['eleve', g.DOMAINES_ELEVE]]) {
    for (const d of domaines) {
      for (const s of d.fiches) if (!slugs[pub].has(s)) erreur(`domaine ${pub}/${d.id} : fiche inconnue « ${s} »`)
      if (d.vignette && !g.CAPTURES[d.vignette.capture]) erreur(`domaine ${pub}/${d.id} : vignette inconnue « ${d.vignette.capture} »`)
      if (d.vignette && g.CAPTURES[d.vignette.capture] && !image(g.CAPTURES[d.vignette.capture])) erreur(`domaine ${pub}/${d.id} : image manquante`)
      d.possibilites.forEach((c, i) => {
        if (c.fiche && !slugs[pub].has(c.fiche)) erreur(`carte ${pub}/${d.id} n° ${i + 1} « ${c.titre} » : fiche inconnue « ${c.fiche} »`)
      })
    }
  }

  // 4. Domaines en images (`deplies/*.ts`) : une carte par possibilité, même rang, capture existante, filtre connu.
  for (const dep of g.DEPLIES) {
    const nom = `domaine en images ${dep.public}/${dep.domaine}`
    const d = (dep.public === 'professeur' ? g.DOMAINES_PROFESSEUR : g.DOMAINES_ELEVE).find((x) => x.id === dep.domaine)
    if (!d) {
      erreur(`${nom} : domaine inconnu du catalogue`)
      continue
    }
    const rangs = new Set()
    for (const c of dep.cartes) {
      if (!g.CAPTURES[c.capture] || !image(g.CAPTURES[c.capture])) erreur(`${nom}, carte ${c.rang + 1} : capture « ${c.capture} » absente`)
      if (c.rang < 0 || c.rang >= d.possibilites.length) erreur(`${nom}, carte ${c.rang + 1} : aucune possibilité de ce rang`)
      if (rangs.has(c.rang)) erreur(`${nom}, carte ${c.rang + 1} : rang en double`)
      rangs.add(c.rang)
      if (c.onglet && dep.onglets && !dep.onglets.includes(c.onglet)) erreur(`${nom}, carte ${c.rang + 1} : filtre « ${c.onglet} » absent de « onglets »`)
      if (!c.texte || !c.texte.trim()) erreur(`${nom}, carte ${c.rang + 1} : texte vide`)
    }
    if (rangs.size !== d.possibilites.length) erreur(`${nom} : ${rangs.size} cartes pour ${d.possibilites.length} possibilités (une carte par possibilité)`)
    if (!dep.intro || !dep.intro.trim()) erreur(`${nom} : intro vide`)
    if (dep.ficheParDefaut && !slugs[dep.public].has(dep.ficheParDefaut)) erreur(`${nom} : fiche par défaut inconnue « ${dep.ficheParDefaut} »`)
  }

  // 5. « Tout le contenu du site » (inventaire écrit par scripts/guide/inventaire-contenu.mjs) : chaque chapitre et chaque
  //    `#section` existent, chaque générateur cité existe (registre) et son lien est celui de la carte « S'entraîner ».
  {
    const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
    const { ENTRAINEMENT_REGISTRY } = await vite.ssrLoadModule('/src/entrainement/registry.ts')
    const { generatorLink } = await vite.ssrLoadModule('/src/lib/generatorLink.ts')
    const { DETAIL_CONTENU } = await vite.ssrLoadModule('/src/content/guide/contenuDetail.ts')
    const cles = new Set()
    for (const a of g.CONTENU.annees) {
      for (const r of a.chapitres) {
        const cle = `${a.slug}/${r.slug}`
        cles.add(cle)
        const ch = LEVELS.find((l) => l.slug === a.slug)?.chapters.find((c) => c.slug === r.slug)
        const d = DETAIL_CONTENU[cle]
        if (!ch || !d) {
          erreur(`contenu ${cle} : chapitre inconnu ou sans liste (node scripts/guide/inventaire-contenu.mjs)`)
          continue
        }
        if (d.points.length !== ch.sections.length) erreur(`contenu ${cle} : ${d.points.length} points pour ${ch.sections.length} sections (inventaire périmé)`)
        const exercice = (x, ou) => {
          const e = ENTRAINEMENT_REGISTRY[x.code]
          if (!e && !x.externe) erreur(`contenu ${cle}, ${ou} : générateur inconnu « ${x.code} »`)
          if (x.href !== generatorLink(e?.chantier ?? a.slug, x.code)) erreur(`contenu ${cle}, ${ou} : lien « Essayer » de ${x.code} différent de la carte « S'entraîner »`)
        }
        for (const p of d.points) {
          if (!ch.sections.some((s) => s.id === p.id)) erreur(`contenu ${cle} : point « #${p.id} » inconnu`)
          for (const x of p.exercices) exercice(x, `point ${p.n}`)
        }
        for (const x of d.quiz) exercice(x, 'quiz')
      }
    }
    for (const l of LEVELS) for (const c of l.chapters) if (!cles.has(`${l.slug}/${c.slug}`)) erreur(`contenu : chapitre ${l.slug}/${c.slug} absent de l'inventaire (inventaire périmé)`)
  }

  // 6. Galeries (`galeries/*.ts`, 12/12/2026) : capture existante, nom et texte non vides, filtre connu, id unique ; lien
  //    `galerie` d'une possibilité vers une galerie connue du même public.
  const ids = new Set()
  for (const ga of g.GALERIES) {
    const nom = `galerie ${ga.public}/${ga.id}`
    if (ids.has(`${ga.public}/${ga.id}`)) erreur(`${nom} : id en double`)
    ids.add(`${ga.public}/${ga.id}`)
    if (!(ga.public === 'professeur' ? g.DOMAINES_PROFESSEUR : g.DOMAINES_ELEVE).some((d) => d.id === ga.domaine)) erreur(`${nom} : domaine inconnu « ${ga.domaine} »`)
    if (!ga.intro || !ga.intro.trim() || !ga.quoi || !ga.titre) erreur(`${nom} : titre, « quoi » ou intro vide`)
    if (ga.fiche && !slugs[ga.public].has(ga.fiche)) erreur(`${nom} : fiche inconnue « ${ga.fiche} »`)
    ga.cartes.forEach((c, i) => {
      if (!g.CAPTURES[c.capture] || !image(g.CAPTURES[c.capture])) erreur(`${nom}, carte ${i + 1} : capture « ${c.capture} » absente`)
      if (!c.nom || !c.nom.trim()) erreur(`${nom}, carte ${i + 1} : nom vide`)
      if (!c.texte || !c.texte.trim()) erreur(`${nom}, carte ${i + 1} « ${c.nom} » : texte vide`)
      if (c.filtre && !(ga.filtres ?? []).includes(c.filtre)) erreur(`${nom}, carte ${i + 1} : filtre « ${c.filtre} » absent de « filtres »`)
    })
    for (const v of ga.voirAussi ?? []) if (v.lien.startsWith('/guide')) controlerLien(v.lien, `${nom} (voir aussi)`)
  }
  for (const [pub, domaines] of [['professeur', g.DOMAINES_PROFESSEUR], ['eleve', g.DOMAINES_ELEVE]])
    for (const d of domaines)
      d.possibilites.forEach((c, i) => {
        if (c.galerie && !g.GALERIES.some((x) => x.public === pub && x.id === c.galerie)) erreur(`carte ${pub}/${d.id} n° ${i + 1} « ${c.titre} » : galerie inconnue « ${c.galerie} »`)
      })

  if (erreurs === 0) console.log(`Guide : ${routes.size} adresses, ${cites} liens dans src/, ${g.FICHES_PROFESSEUR.length + g.FICHES_ELEVE.length} fiches, ${g.GALERIES.length} galeries et ${Object.keys(g.CAPTURES).length} captures vérifiés.`)
} finally {
  await vite.close()
}
if (erreurs > 0) {
  console.error(`\n${erreurs} erreur(s) dans le guide — voir .claude/rules/guide.md.`)
  process.exit(1)
}
