// Contrôle des chaînes du chapitre 6e (4h) « Probabilité » (chantier COURS du chapitre 5, 14/12/2026) (outil de vérification, non importé) : KaTeX strict sur
// chaque $…$, aucun $ orphelin, aucun $ dans un **gras**, aucun * simple, aucun $$ ; champs bruts sans $ (label, badge, tag,
// kicker, titreCourt, partie, description, titres).
import { createServer } from 'vite'
import katex from 'katex'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { probabilite } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/probabilite.ts')
const { lexiqueProbabilite } = await vite.ssrLoadModule('/src/content/lexiques/6e-4h/probabilite.ts')
await vite.close()
const BRUTS = new Set(['label', 'badge', 'tag', 'kicker', 'titreCourt', 'partie', 'description', 'title', 'whereLabel', 'mot', 'titre', 'wrongTag', 'rightTag', 'headers', 'generatorId', 'chantier', 'cible', 'poids', 'id', 'level', 'levelSlug', 'slug', 'kind', 'style', 'tone', 'ton'])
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
    if (v.kind === 'planeSketch') return // pixels et étiquettes SVG (texte brut, vérifiés au rendu)
    for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') voir(x, `${chemin}.${k}`, brut || BRUTS.has(k) || (v.kind === 'featureTable' && k === 'caption'))
  }
}
voir(probabilite, 'chapitre', false)
voir(lexiqueProbabilite, 'lexique', false)
// Contenu interdit (décisions du brief) : ni dénombrement (combinaisons, arrangements, factorielle, permutations,
// dérangements), ni formule ou théorème de Bayes, ni probabilités totales comme théorème (« partition »), ni espérance, ni loi
// binomiale ; « a priori » ⁄ « a posteriori » gardés (vocabulaire du manuel) ; jamais « ⇔ » entre « impossible » et P(A) = 0.
const tout = JSON.stringify([probabilite, lexiqueProbabilite])
for (const [motif, raison] of [[/combinaison/i, '« combinaison »'], [/arrangement/i, '« arrangement »'], [/factorielle|n!|\\binom|C_\{?n/i, 'factorielle ⁄ coefficient'], [/permutation/i, '« permutation »'], [/dérangement/i, '« dérangement »'], [/Bayes/i, '« Bayes »'], [/espérance/i, '« espérance »'], [/binomiale/i, '« binomiale »'], [/probabilités totales|partition/i, 'probabilités totales ⁄ partition'], [/impossible[^`]{0,30}\\iff|\\iff[^`]{0,12}P\(A\) = [01]/, '« impossible ⇔ »'], [/sensibilité|spécificité|faux positif/i, 'vocabulaire des tests'], [/Monty/i, 'Monty Hall'], [/succès|échec/i, '« succès ⁄ échec » (hors lexique)']]) if (motif.test(tout)) pbs.push(`interdit : ${raison}`)
console.log(n, 'chaînes ;', pbs.length, 'problème(s)')
for (const p of pbs.slice(0, 40)) console.log('  ✗ ' + p)
