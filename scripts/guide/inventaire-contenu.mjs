// Inventaire LÉGER du contenu des chapitres pour le guide (`/guide/contenu`, 12/12/2026, chantier « vitrine » V4).
//
// Pourquoi un fichier généré : les données complètes des chapitres pèsent lourd ; la page « Tout le contenu du site » n'a
// besoin que des noms, codes, identifiants et liens. Ce script les lit dans `src/content/chaptersIndex.ts` (même source que
// le site, par `vite.ssrLoadModule`) et écrit deux modules de DONNÉES :
//   - `src/content/guide/contenuResume.ts` : les chiffres du site et, par année, chaque chapitre avec ses nombres
//     (petit : lu par l'accueil du guide, les catalogues et `routesGuide()`) ;
//   - `src/content/guide/contenuDetail.ts` : par chapitre, chaque point avec ses exercices (titre, code, compétences, lien
//     « Essayer » = celui de la carte « S'entraîner ») et ses ateliers (nom, point du cours), plus le quiz de fin
//     (chargé à la demande avec `components/guide/ContenuPages.tsx`).
//
// « À jour tout seul » : `npm run build` lance ce script AVANT `tsc -b` (un exercice ou un atelier ajouté apparaît au
// build suivant). Le fichier n'est réécrit que s'il change. `--verifier` : n'écrit rien, échoue si un fichier n'est plus à
// jour. Contrôle croisé au build : `scripts/verifier-liens-guide.mjs` (générateur cité connu, `#section` existante).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const RACINE = process.cwd()
const VERIFIER = process.argv.includes('--verifier')
const SORTIE_RESUME = join(RACINE, 'src', 'content', 'guide', 'contenuResume.ts')
const SORTIE_DETAIL = join(RACINE, 'src', 'content', 'guide', 'contenuDetail.ts')

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let resume
let detail
try {
  const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
  const { generatorLink, estGenerateurMigre } = await vite.ssrLoadModule('/src/lib/generatorLink.ts')
  const { competencesGenerateur, NOM_COMPETENCE } = await vite.ssrLoadModule('/src/lib/competencesGenerateur.ts')
  const { texteSansLiens } = await vite.ssrLoadModule('/src/lib/lienChapitre.ts')
  const { estDemonstration } = await vite.ssrLoadModule('/src/lib/passagesPoint.ts')

  /** Mini-syntaxe RichText → texte lisible (« $u_n$ » → « uₙ » approché), sans gras ni lien. Même idée que
   * `rechercheIndex.ts::texteBrut`. */
  const brut = (t) =>
    texteSansLiens(t)
      .replace(/\$([^$]+)\$/g, (_, f) =>
        f
          .replace(/\\infty/g, '∞')
          .replace(/\\(?:leq|le)\b/g, '≤')
          .replace(/\\(?:geq|ge)\b/g, '≥')
          .replace(/\\times/g, '×')
          .replace(/\\pi/g, 'π')
          .replace(/\\sqrt/g, '√')
          .replace(/\\(?:left|right|,|;|!|quad)/g, '')
          .replace(/\\[a-zA-Z]+/g, '')
          .replace(/[{}]/g, ''),
      )
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim()

  /** Blocs d'une liste, ceux des exemples libres compris (un atelier ou une carte peut s'y trouver). */
  const tousLesBlocs = (blocs) => blocs.flatMap((b) => (b.kind === 'exempleLibre' ? [b, ...tousLesBlocs(b.blocks)] : [b]))

  const exercice = (b) => {
    const competences = competencesGenerateur(b.generatorId, b.title).map((c) => NOM_COMPETENCE[c])
    return {
      titre: brut(b.title),
      code: b.generatorId,
      ...(competences.length ? { competences } : {}),
      href: generatorLink(b.chantier, b.generatorId),
      ...(estGenerateurMigre(b.chantier, b.generatorId) ? {} : { externe: true }),
    }
  }
  /** Nom de l'atelier tel que la carte « Manipuler » l'affiche (`ContenuEtape.tsx::titreAtelier`). */
  const atelier = (b) => {
    const t = brut(b.label).replace(/^Manipule toi-même\s*[:—–-]\s*/, '')
    return { nom: t.charAt(0).toUpperCase() + t.slice(1), tag: b.tag }
  }

  const codesSite = new Set()
  const ateliersSite = new Set()
  const chiffres = { annees: LEVELS.length, chapitres: 0, points: 0, exercices: 0, quiz: 0, ateliers: 0, exemples: 0, demonstrations: 0, cartes: 0, mots: 0, figures: 0 }
  const annees = []
  detail = {}
  for (const level of LEVELS) {
    const chapitres = []
    for (const c of level.chapters) {
      const codes = new Set()
      const tags = new Set()
      let exemples = 0
      let demonstrations = 0
      let cartes = 0
      let figures = 0
      const compterFigures = (blocs) => {
        for (const b of tousLesBlocs(blocs)) {
          if (b.kind === 'illustration') figures++
          else if (b.kind === 'illustrationGroup') figures += b.items.length
        }
      }
      const points = c.sections.map((s) => {
        const blocs = tousLesBlocs(s.blocks)
        const ex = []
        for (const b of blocs) if (b.kind === 'entrainement' && !ex.some((e) => e.code === b.generatorId)) ex.push(exercice(b))
        const at = blocs.filter((b) => b.kind === 'atelier').map(atelier)
        for (const e of ex) codes.add(e.code)
        for (const a of at) tags.add(a.tag)
        for (const b of s.blocks) {
          if (b.kind === 'exemple') exemples++
          else if (b.kind === 'exempleLibre') {
            if (estDemonstration(b)) demonstrations++
            else exemples++
          }
        }
        compterFigures(s.blocks)
        cartes += s.cartes?.length ?? 0
        return { n: s.number, id: s.id, titre: brut(s.titreCourt ?? s.title), exercices: ex, ateliers: at }
      })
      const avant = c.intro ? tousLesBlocs(c.intro.blocks).filter((b) => b.kind === 'atelier').map(atelier) : []
      for (const a of avant) tags.add(a.tag)
      if (c.intro) compterFigures(c.intro.blocks)
      const quiz = c.recap.entrainement ? [exercice(c.recap.entrainement)] : []
      for (const q of quiz) codes.add(q.code)
      for (const k of codes) codesSite.add(k)
      for (const t of tags) ateliersSite.add(t)
      const mots = c.lexique?.length ?? 0
      chapitres.push({ slug: c.slug, titre: brut(c.title), points: points.length, exercices: codes.size, ateliers: tags.size, exemples, cartes, mots })
      detail[`${level.slug}/${c.slug}`] = { ...(avant.length ? { avant } : {}), points, quiz }
      chiffres.chapitres++
      chiffres.points += points.length
      chiffres.quiz += quiz.length
      chiffres.exemples += exemples
      chiffres.demonstrations += demonstrations
      chiffres.cartes += cartes
      chiffres.mots += mots
      chiffres.figures += figures
    }
    annees.push({ slug: level.slug, label: level.label, chapitres })
  }
  // Exercices et ateliers : comptés une fois même s'ils servent dans deux points ou deux chapitres.
  chiffres.exercices = codesSite.size
  chiffres.ateliers = ateliersSite.size
  resume = { chiffres, annees }
} finally {
  await vite.close()
}

const entete = (quoi) =>
  `// Fichier ÉCRIT par scripts/guide/inventaire-contenu.mjs (lancé par \`npm run build\`) — ne pas le modifier à la main.\n` +
  `// ${quoi}\n`
const texteResume =
  entete('Chiffres du site et chapitres de chaque année, pour « Tout le contenu du site » (/guide/contenu).') +
  `import type { ResumeContenu } from './contenuTypes'\n\n` +
  `export const CONTENU: ResumeContenu = ${JSON.stringify(resume, null, 1)}\n`
const texteDetail =
  entete('Par chapitre : exercices et ateliers de chaque point, quiz de fin (/guide/contenu/<niveau>/<chapitre>). Chargé à la demande.') +
  `import type { DetailChapitreContenu } from './contenuTypes'\n\n` +
  `export const DETAIL_CONTENU: Record<string, DetailChapitreContenu> = ${JSON.stringify(detail, null, 1)}\n`

let perimes = 0
for (const [f, t] of [
  [SORTIE_RESUME, texteResume],
  [SORTIE_DETAIL, texteDetail],
]) {
  const avant = existsSync(f) ? readFileSync(f, 'utf8') : ''
  if (avant === t) continue
  if (VERIFIER) {
    perimes++
    console.error(`✗ ${f.slice(RACINE.length + 1)} n'est plus à jour : node scripts/guide/inventaire-contenu.mjs`)
  } else writeFileSync(f, t)
}
if (perimes) process.exit(1)
const c = resume.chiffres
console.log(
  `Inventaire du contenu : ${c.chapitres} chapitres, ${c.points} points, ${c.exercices} exercices, ${c.ateliers} ateliers, ${c.exemples} exemples résolus, ${c.cartes} cartes, ${c.mots} mots du cours${VERIFIER ? ' — à jour' : ''}.`,
)
