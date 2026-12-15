// Contrôle des chaînes du chapitre 6e (4h) « Variables aléatoires et lois de probabilités » (slug `lois-probabilite`,
// chantier COURS du chapitre 7, 15/12/2026) (outil de vérification, non importé) : KaTeX strict sur chaque $…$, aucun $
// orphelin, aucun $ dans un **gras**, aucun * simple, aucun $$ ; champs bruts sans $ (label, badge, tag, kicker, titreCourt,
// partie, description, titres). Contenu interdit (ce que le manuel 4h ne fait pas) : Bayes, correction de continuité,
// Tchebychev, hypergéométrique, loi géométrique — et, hors du point 12 (complément), le mot « Poisson » ; imprécisions du
// manuel non recopiées (1838, σ = 1,727, « taille moyenne … suit », « P(0,12 < x »).
import { createServer } from 'vite'
import katex from 'katex'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { loisProbabilite } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/lois-probabilite.ts')
const { lexiqueLoisProbabilite } = await vite.ssrLoadModule('/src/content/lexiques/6e-4h/lois-probabilite.ts')
await vite.close()
const BRUTS = new Set(['label', 'badge', 'tag', 'kicker', 'titreCourt', 'partie', 'description', 'title', 'whereLabel', 'mot', 'titre', 'wrongTag', 'rightTag', 'headers', 'generatorId', 'chantier', 'cible', 'poids', 'id', 'level', 'levelSlug', 'slug', 'kind', 'style', 'tone', 'ton', 'xAxisLabel', 'yAxisLabel', 'footnote', 'label2', 'valueLabel', 'text2'])
let n = 0
const pbs = []
const voir = (v, chemin, brut) => {
  if (typeof v === 'string') {
    n++
    if (brut) { if (/\$/.test(v)) pbs.push(`${chemin} : $ dans un champ brut`); return }
    if (v.includes('$$')) pbs.push(`${chemin} : $$`)
    const sans = v.replace(/\$[^$]+\$/g, '')
    if (sans.includes('$')) pbs.push(`${chemin} : $ orphelin`)
    for (const m of v.matchAll(/\$([^$]+)\$|\*\*([^*]+)\*\*/g)) if (m[2] && /\$/.test(m[2])) pbs.push(`${chemin} : $ dans un gras « ${m[2].slice(0, 50)} »`)
    if (/(^|[^*])\*([^*]|$)/.test(v.replace(/\$[^$]+\$/g, ''))) pbs.push(`${chemin} : * simple`)
    for (const m of v.matchAll(/\$([^$]+)\$/g)) {
      try { katex.renderToString(m[1], { strict: 'error', throwOnError: true, trust: (c) => c.command === '\\htmlClass' }) } catch (e) { pbs.push(`${chemin} : KaTeX ${e.message.slice(0, 80)} « ${m[1]} »`) }
    }
    return
  }
  if (Array.isArray(v)) return v.forEach((x, i) => voir(x, `${chemin}[${i}]`, brut))
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') voir(x, `${chemin}.${k}`, brut || BRUTS.has(k) || (v.kind === 'featureTable' && k === 'caption') || (k === 'xTickLabels' || k === 'yTickLabels' || k === 'textLabels'))
  }
}
voir(loisProbabilite, 'chapitre', false)
voir(lexiqueLoisProbabilite, 'lexique', false)
// Les clés `attributs` (« sans-tchebychev », « sans-correction ») ne sont jamais lues par l'élève.
const tout = JSON.stringify([loisProbabilite, lexiqueLoisProbabilite], (k, v) => (k === 'attributs' ? undefined : v))
// Points 1 à 11 seulement (l'introduction annonce le complément, la synthèse et le formulaire le résument).
const horsPoisson = JSON.stringify(loisProbabilite.sections.filter((s) => s.id !== 'loi-poisson'), (k, v) => (k === 'attributs' ? undefined : v))
for (const [motif, raison] of [[/bayes/i, '« Bayes »'], [/correction de continuit/i, '« correction de continuité »'], [/tchebych/i, '« Tchebychev »'], [/hypergéom/i, '« hypergéométrique »'], [/loi géométrique|géométrique/i, '« géométrique »'], [/[ée]tape \d|section \d/i, '« étape n » ⁄ « section n »'], [/1838/, '1838 (la loi de Poisson date de 1837)'], [/1[,{}]*727\b/, 'σ = 1,727 (tronqué)'], [/taille moyenne[^.]{0,40}suit/i, '« la taille moyenne suit »'], [/0[,{}]*12 *< *x/, '« P(0,12 < x » (x minuscule)'], [/transformation affine|aX ?\+ ?b/, 'transformation affine'], [/seuil d.alerte|valeur la plus probable/i, 'seuil d’alerte ⁄ valeur la plus probable']]) if (motif.test(tout)) pbs.push(`interdit : ${raison}`)
if (/Poisson/.test(horsPoisson.replace(/« Poisson ou binomiale »/g, ''))) {
  const m = horsPoisson.match(/.{60}Poisson.{40}/g) || []
  pbs.push(`« Poisson » hors du point 12 : ${m.slice(0, 3).join(' | ')}`)
}
console.log(n, 'chaînes ;', pbs.length, 'problème(s)')
for (const p of pbs.slice(0, 40)) console.log('  ✗ ' + p)
