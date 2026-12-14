// Contrôle des chaînes du chapitre 6e (4h) « Calcul vectoriel dans l’espace » (chantier COURS du chapitre 3, 14/12/2026) (outil de vérification, non importé) : KaTeX strict sur
// chaque $…$, aucun $ orphelin, aucun $ dans un **gras**, aucun * simple, aucun $$ ; champs bruts sans $ (label, badge, tag,
// kicker, titreCourt, partie, description, titres).
import { createServer } from 'vite'
import katex from 'katex'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { calculVectorielEspace } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/calcul-vectoriel-espace.ts')
const { lexiqueCalculVectorielEspace } = await vite.ssrLoadModule('/src/content/lexiques/6e-4h/calcul-vectoriel-espace.ts')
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
voir(calculVectorielEspace, 'chapitre', false)
voir(lexiqueCalculVectorielEspace, 'lexique', false)
// Contenu interdit (décisions du brief) : le manuel 4h ne prononce jamais « produit scalaire » ; pas d'Al Kashi, de travail
// d'une force, d'angle de deux vecteurs, de projection orthogonale ni de centre de gravité ; jamais « côté » (le mot « cote »
// du lexique est repéré sans accents) ; 3.5 corrigé (jamais « non simultanément nuls »).
const tout = JSON.stringify([calculVectorielEspace, lexiqueCalculVectorielEspace])
for (const [motif, raison] of [[/scalaire/i, '« scalaire »'], [/Kashi/i, 'Al Kashi'], [/travail d.une force/i, 'travail d’une force'], [/angle entre deux vecteurs|angle de deux vecteurs|\\cos\\theta/i, 'angle de deux vecteurs'], [/projection orthogonale|projeté orthogonal/i, 'projection orthogonale'], [/centre de gravité/i, 'centre de gravité'], [/[cC]ôté/, '« côté » (lu « cote »)'], [/simultanément/i, '« non simultanément nuls »'], [/unicité/i, '« unicité » (mot de manuel)']]) if (motif.test(tout)) pbs.push(`interdit : ${raison}`)
console.log(n, 'chaînes ;', pbs.length, 'problème(s)')
for (const p of pbs.slice(0, 40)) console.log('  ✗ ' + p)
