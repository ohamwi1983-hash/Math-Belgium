// Contrôle des chaînes du chapitre 6e (4h) « Géométrie analytique de l’espace » (chantier COURS du chapitre 4, 14/12/2026) (outil de vérification, non importé) : KaTeX strict sur
// chaque $…$, aucun $ orphelin, aucun $ dans un **gras**, aucun * simple, aucun $$ ; champs bruts sans $ (label, badge, tag,
// kicker, titreCourt, partie, description, titres).
import { createServer } from 'vite'
import katex from 'katex'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { analytiqueEspace } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/analytique-espace.ts')
const { lexiqueAnalytiqueEspace } = await vite.ssrLoadModule('/src/content/lexiques/6e-4h/analytique-espace.ts')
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
voir(analytiqueEspace, 'chapitre', false)
voir(lexiqueAnalytiqueEspace, 'lexique', false)
// Contenu interdit (décisions du brief) : le manuel 4h ne prononce jamais « produit scalaire » ; pas de déterminant, de
// Cramer, de Sarrus, de mineur ⁄ cofacteur, de discussion avec paramètre, de distance par formule ni de perpendiculaire
// commune ; pas de λ ⁄ μ (paramètres r, s, k du manuel) ; 3 points « non alignés » (jamais « non tous alignés ») ;
// jamais « \\cdot » entre deux vecteurs (notation du produit scalaire).
const tout = JSON.stringify([analytiqueEspace, lexiqueAnalytiqueEspace])
for (const [motif, raison] of [[/scalaire/i, '« scalaire »'], [/d[ée]terminant/i, '« déterminant »'], [/Cramer/i, 'Cramer'], [/Sarrus/i, 'Sarrus'], [/cofacteur|mineur/i, 'mineur ⁄ cofacteur'], [/perpendiculaire commune/i, 'perpendiculaire commune'], [/\\lambda|\\mu|λ(?! dans l)|μ/, 'λ ⁄ μ (hors légende d\'atelier)'], [/non tous align/i, '« non tous alignés »'], [/\\vec\{[^}]+\}\s*\\cdot\s*\\vec/, 'point entre deux vecteurs'], [/\\det\b|vmatrix/, 'notation de déterminant'], [/discuter|discussion/i, 'discussion']]) if (motif.test(tout)) pbs.push(`interdit : ${raison}`)
console.log(n, 'chaînes ;', pbs.length, 'problème(s)')
for (const p of pbs.slice(0, 40)) console.log('  ✗ ' + p)
