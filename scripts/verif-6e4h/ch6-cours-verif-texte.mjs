// Contrôle des chaînes du chapitre 6e (4h) « Analyse combinatoire » (slug `combinatoire`, chantier COURS du chapitre 6, 14/12/2026) (outil de vérification, non importé) : KaTeX strict sur
// chaque $…$, aucun $ orphelin, aucun $ dans un **gras**, aucun * simple, aucun $$ ; champs bruts sans $ (label, badge, tag,
// kicker, titreCourt, partie, description, titres).
import { createServer } from 'vite'
import katex from 'katex'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { combinatoire } = await vite.ssrLoadModule('/src/content/chapters/6e-4h/combinatoire.ts')
const { lexiqueCombinatoire } = await vite.ssrLoadModule('/src/content/lexiques/6e-4h/combinatoire.ts')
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
voir(combinatoire, 'chapitre', false)
voir(lexiqueCombinatoire, 'lexique', false)
// Contenu interdit (brief du chapitre) : ce que le manuel 4h ne fait pas ne s'écrit pas — lois nommées, Γ, étoiles et
// barres, combinaisons avec répétition(s), inclusion-exclusion, « binôme de Newton » comme théorème ; jamais « étape n »
// ni « section n » pour un point. Les deux erreurs de calcul du brief (24 528, 14 530 444 800) ne doivent pas apparaître.
const tout = JSON.stringify([combinatoire, lexiqueCombinatoire])
for (const [motif, raison] of [[/hypergéom/i, '« hypergéométrique »'], [/binomial/i, '« binomiale »'], [/Γ|\\\\Gamma/, 'Γ'], [/étoiles et (des |les )?barres/i, '« étoiles et barres »'], [/combinaisons? avec répétition/i, '« combinaison avec répétition »'], [/inclusion.exclusion/i, '« inclusion-exclusion »'], [/binôme de Newton|formule du binôme/i, '« binôme de Newton »'], [/multinomial/i, '« multinomiale »'], [/circulaire/i, '« permutation circulaire »'], [/24\\?,?\s?528|24 528/, '24 528 (erreur du brief)'], [/14\\?,?\s?530\\?,?\s?444/, '14 530 444 800 (erreur du brief)'], [/[ée]tape \d|section \d/i, '« étape n » ⁄ « section n »'], [/Fermat qui, avant 1636|carrés magiques/i, 'histoire non vérifiée du manuel']]) if (motif.test(tout)) pbs.push(`interdit : ${raison}`)
console.log(n, 'chaînes ;', pbs.length, 'problème(s)')
for (const p of pbs.slice(0, 40)) console.log('  ✗ ' + p)
