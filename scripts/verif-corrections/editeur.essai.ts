// Logique pure de l'éditeur du mode correction (modèle du texte, compteur de lisibilité) : esbuild + node
// (`node scripts/verif-corrections/lancer-editeur.mjs`).
import { LEVELS } from '../../src/content/chaptersIndex'
import { ciblesModifiables, lireTexte } from '../../src/lib/correctionsCours'
import { analyser, atomeFormule, atomeLien, basculerGras, motAutour, remplacer, serialiser, differences, dollarOrphelin, textePlat } from '../../src/components/correction/modeleTexte'
import { analyserPlat, analyserRichText, FORMULE, nombreMotsPlat, platDepuisRichText } from '../../src/lib/lisibiliteDirecte'

let ok = 0
let ko = 0
const v = (c: boolean, m: string) => {
  if (c) ok++
  else {
    ko++
    console.log('ÉCHEC', m)
  }
}

// Aller-retour sans perte sur TOUTES les cibles modifiables de TOUS les chapitres.
let n = 0
const pertes: string[] = []
for (const l of LEVELS)
  for (const c of l.chapters)
    for (const cible of ciblesModifiables(c)) {
      const t = lireTexte(c, cible)
      if (t === null) continue
      n++
      if (serialiser(analyser(t)) !== t) pertes.push(`${l.slug}/${c.slug} ${cible}`)
    }
v(pertes.length === 0, `aller-retour sans perte (${pertes.length} pertes : ${pertes.slice(0, 5).join(' | ')})`)
v(n > 3000, `beaucoup de cibles testées (${n})`)

// Gras : mot autour, bascule, jamais autour d'une formule.
const a = analyser('La moyenne $\\bar{x}$ est grande.')
const [d, f] = motAutour(a, 5)
v(serialiser(basculerGras(a, d, f)) === 'La **moyenne** $\\bar{x}$ est grande.', 'gras du mot autour')
v(serialiser(basculerGras(a, 0, a.length)) === '**La moyenne **$\\bar{x}$** est grande.**', 'gras coupé autour de la formule')
const g = analyser('un **mot** ici')
v(serialiser(basculerGras(g, 3, 6)) === 'un mot ici', 'gras retiré')
// Formule insérée, $ retiré.
v(serialiser(remplacer(analyser('soit  ici'), 5, 5, [atomeFormule('x^2$')])) === 'soit $x^2$ ici', 'formule insérée sans $')
// Lien nommé : syntaxe exacte de RichText.
v(serialiser([atomeLien('4e/statistique-descriptive', 'position', undefined)]) === '[[4e/statistique-descriptive#position]]', 'lien sans texte')
v(serialiser([atomeLien('4e/calcul-vectoriel', 'norme', 'la [norme]')]) === '[[4e/calcul-vectoriel#norme|la norme]]', 'lien avec texte (crochets retirés)')
v(serialiser([atomeLien('4e/calcul-vectoriel', undefined, undefined)]) === '[[4e/calcul-vectoriel]]', 'lien vers un chapitre entier')
const lu = analyser('voir [[4e/calcul-vectoriel#norme|la norme]].')
v(lu.filter((x) => x.t === 'l').length === 1, 'lien lu comme un jeton')
v(dollarOrphelin('prix $5') && !dollarOrphelin('$x$ et $y$'), '$ orphelin')

// Différences de l'historique.
const df = differences('La moyenne $x$ ici.', 'La **moyenne** $x$ là.')
v(
  df.some((m) => m.type === 'retire') && df.some((m) => m.type === 'ajoute') && df.map((m) => (m.type === 'retire' ? '' : m.texte)).join('') === 'La **moyenne** $x$ là.',
  'différences mot à mot',
)

// Lisibilité : une formule = un mot, phrases > 25 mots, mots de manuel, conseils seulement.
v(nombreMotsPlat(`Soit ${FORMULE} la moyenne.`) === 4, 'formule = un mot')
v(nombreMotsPlat('Les notes 3, 5, 3, 7 sont là.') === 5, 'suite de nombres = un mot')
const longue =
  'Une valeur qui revient sept fois compte sept fois plus qu une valeur qui n apparaît qu une fois et on la calcule avec la formule en multipliant chaque valeur par son effectif total ici.'
const lis = analyserRichText(`Court. ${longue}`)
v(lis.phrases.length === 2 && lis.longues.length === 1, `phrase longue repérée (${lis.phrases.map((p) => p.mots)})`)
const man = analyserRichText('Il a raison, néanmoins on la calcule.')
v(man.manuel.length === 1 && man.manuel[0].ecrit === 'néanmoins', 'mot de manuel « néanmoins »')
v(platDepuisRichText('a **b** $c$ [[4e/calcul-vectoriel]]') === `a b ${FORMULE} ${FORMULE}`, 'texte plat')
v(textePlat(analyser('a $x$'), FORMULE) === `a ${FORMULE}`, 'texte plat du modèle')
// Mots du cours (lexique du pilote).
const stat = LEVELS.flatMap((l) => l.chapters).find((c) => c.slug === 'statistique-descriptive' && c.lexique?.length)
v(!!stat, 'chapitre pilote avec lexique')
if (stat) {
  const r = analyserPlat('La moyenne pondérée tient compte de chaque effectif.', stat.lexique)
  v(r.motsCours.length >= 1, `mots du cours repérés (${r.motsCours.join(', ')})`)
  // Un mot de manuel au lexique n'est pas signalé.
}

console.log(`${ok} vérifications réussies, ${ko} échec(s) — ${n} cibles en aller-retour`)
if (ko) process.exit(1)
