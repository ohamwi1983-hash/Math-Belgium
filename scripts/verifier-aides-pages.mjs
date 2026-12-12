// Vérification au build — aides « ? » (chantier « Guide et aides », 12/12/2026). Échec du build si une page du site
// (routes de src/App.tsx, sous-pages du carnet de src/routes/CarnetPage.tsx comprises) n'a pas son texte d'aide :
// - toute page élève et professeur a une aide de DEUX phrases (`aidesPages.ts::aideDeLaPage`) ;
// - côté professeur : vouvoiement (aucun « tu / ton / ta / tes ») ; côté élève : tutoiement (aucun « vous / votre / vos ») ;
// - un lien « En savoir plus » vers une adresse du guide du CONTRAT (`liensGuide.ts::estAdresseGuide`), sauf sur les
//   pages du guide elles-mêmes ;
// - les pages communes (`/exercice`, `/{niveau}/{chapitre}/exercices`) ont les deux aides (élève, professeur connecté) ;
// - le tableau de bord propose « Revoir la visite guidée ».
// Pages sans aide, VOLONTAIREMENT : administration (réservée à l'administrateur, hors du guide), projection (planche
// « ? » propre, autre chantier), redirections. Une route nouvelle sans aide fait échouer le build : écrire son texte
// dans `guideEleve.ts::aideDePage` (élève) ou `aidesProfesseur.ts` (professeur), ou l'ajouter ici aux exclusions avec
// sa raison. Même mécanisme que scripts/verifier-liens-chapitres.mjs (`vite.ssrLoadModule`).
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

/** Routes sans aide, avec leur raison. */
const EXCLUES = new Map([
  ['/admin', 'administration : réservée à l’administrateur, hors du guide'],
  ['/admin/capsules', 'capsules vocales : réservées à l’administrateur, hors du guide'],
  ['/:levelSlug/:chapterSlug/projeter', 'projection : planche « ? » propre (chantier de la projection)'],
  ['*', 'adresse inconnue : rend l’accueil (déjà contrôlé)'],
])
const PROFESSEUR = /^\/(espace|carnet|coffre|profil|evaluation|partage|connexion|inscription|mot-de-passe)(\/|$)|^\/[^/]+\/[^/]+\/imprimer$/
const COMMUNES = /^\/exercice$|^\/[^/]+\/[^/]+\/exercices$/
const TUTOIEMENT = /(^|[^\p{L}])(tu|ton|ta|tes|toi|te|t’|t')(?=[^\p{L}]|$)/iu
const VOUVOIEMENT = /(^|[^\p{L}])(vous|votre|vos)(?=[^\p{L}]|$)/iu

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let erreurs = 0
let controlees = 0
const erreur = (m) => {
  erreurs++
  console.error(`✗ ${m}`)
}
try {
  const { aideDeLaPage } = await vite.ssrLoadModule('/src/lib/aidesPages.ts')
  const { estAdresseGuide } = await vite.ssrLoadModule('/src/lib/liensGuide.ts')
  const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
  const niveau = LEVELS.find((l) => l.chapters.length > 0)
  const chapitre = niveau.chapters[0]
  const section = chapitre.sections?.[0]?.id ?? 'section'

  // Routes déclarées : App.tsx (redirections `<Navigate>` exclues), puis les sous-pages de `/carnet/*`.
  const routes = []
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  for (const m of app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<(\w+)/g)) if (m[2] !== 'Navigate') routes.push(m[1])
  const carnet = readFileSync(new URL('../src/routes/CarnetPage.tsx', import.meta.url), 'utf8')
  if (routes.includes('/carnet/*')) {
    routes.splice(routes.indexOf('/carnet/*'), 1)
    if (/<Route\s+index\b/.test(carnet)) routes.push('/carnet')
    for (const m of carnet.matchAll(/<Route\s+path="([^"*]+)"\s+element=\{(?!<Navigate)/g)) routes.push(`/carnet/${m[1]}`)
  }
  if (routes.length < 20) erreur(`seulement ${routes.length} routes lues dans App.tsx : lecture des routes à revoir`)

  const exemple = (route) =>
    route
      .replace(':levelSlug', niveau.slug)
      .replace(':chapterSlug', chapitre.slug)
      .replace(':chantier', niveau.slug)
      .replace(':generatorId', 'gen1')
      .replace(/:[a-zA-Z]+/g, 'exemple')

  /** Contrôle une aide ; `cote` attendu ('eleve' | 'professeur' | null pour le guide). */
  function controler(aide, lieu, cote, { guide = true } = {}) {
    controlees++
    if (!aide) return erreur(`${lieu} : aucune aide « ? »`)
    if (!aide.titre?.trim()) erreur(`${lieu} : aide sans titre`)
    if (!Array.isArray(aide.phrases) || aide.phrases.length !== 2 || aide.phrases.some((p) => typeof p !== 'string' || p.trim().length < 10))
      erreur(`${lieu} : l'aide doit avoir exactement deux phrases`)
    const texte = `${aide.titre} ${aide.phrases.join(' ')}`
    if (cote && aide.cote !== cote) erreur(`${lieu} : aide « ${aide.cote} » au lieu de « ${cote} »`)
    if (aide.cote === 'professeur' && TUTOIEMENT.test(texte)) erreur(`${lieu} : tutoiement dans une aide du professeur (« ${texte.match(TUTOIEMENT)[2]} »)`)
    if (aide.cote === 'eleve' && VOUVOIEMENT.test(texte)) erreur(`${lieu} : vouvoiement dans une aide de l'élève (« ${texte.match(VOUVOIEMENT)[2]} »)`)
    if (guide) {
      if (!aide.guide) erreur(`${lieu} : pas de lien « En savoir plus » vers le guide`)
      else if (!estAdresseGuide(aide.guide)) erreur(`${lieu} : lien « ${aide.guide} » hors des adresses du guide (liensGuide.ts)`)
    }
  }

  for (const route of routes) {
    if (EXCLUES.has(route)) continue
    // `/guide/*` (toutes les pages du guide, une seule route) : contrôlée par une page réelle, le catalogue élève.
    const chemin = route === '/guide/*' ? '/guide/eleve' : exemple(route)
    const guide = chemin === '/guide' || chemin.startsWith('/guide/')
    if (guide) {
      controler(aideDeLaPage(chemin, ''), chemin, null, { guide: false })
      continue
    }
    if (COMMUNES.test(chemin)) {
      controler(aideDeLaPage(chemin, '', { professeur: false }), `${chemin} (élève)`, 'eleve')
      controler(aideDeLaPage(chemin, '', { professeur: true }), `${chemin} (professeur connecté)`, 'professeur')
      continue
    }
    const cote = PROFESSEUR.test(chemin) ? 'professeur' : 'eleve'
    for (const professeur of [false, true]) controler(aideDeLaPage(chemin, '', { professeur }), `${chemin}${professeur ? ' (professeur connecté)' : ''}`, cote)
    if (route === '/:levelSlug/:chapterSlug') for (const f of ['reviser', 'entrainer', section]) controler(aideDeLaPage(chemin, f), `${chemin}#${f}`, 'eleve')
    if (route.startsWith('/entrainement/')) controler(aideDeLaPage(chemin, '', { jeBloque: true }), `${chemin} (« Je bloque » affiché)`, 'eleve')
    if (route === '/profil') controler(aideDeLaPage(chemin, 'ordre-chapitres'), '/profil#ordre-chapitres', 'professeur')
    if (route === '/espace/preparer') controler(aideDeLaPage(chemin, 'remediation'), '/espace/preparer#remediation', 'professeur')
    if (route === '/espace' && !aideDeLaPage(chemin, '')?.visite) erreur('/espace : « Revoir la visite guidée » absent de l’aide')
  }
  // Les pages du guide (créées par le chantier du guide) : déjà prêtes, même avant leurs routes.
  for (const chemin of ['/guide', '/guide/eleve', '/guide/eleve/je-bloque', '/guide/professeur', '/guide/professeur/traceur', '/guide/professeur/domaine/traceur-2d'])
    controler(aideDeLaPage(chemin, ''), chemin, null, { guide: false })
  // Exclusions : jamais d'aide (l'administrateur n'est pas dans le guide).
  for (const route of ['/admin', '/admin/capsules']) if (aideDeLaPage(route, '', { professeur: true })) erreur(`${route} : aide présente sur une page réservée à l'administrateur`)
} finally {
  await vite.close()
}
if (erreurs > 0) {
  console.error(`\n${erreurs} erreur(s) dans les aides « ? » des pages.`)
  process.exit(1)
}
console.log(`✓ Aides « ? » : ${controlees} pages / états contrôlés (deux phrases, vouvoiement / tutoiement, lien vers le guide).`)
