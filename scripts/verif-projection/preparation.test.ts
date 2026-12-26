// « Ma préparation » (26/12/2026) — logique pure, esbuild + node : `node scripts/verif-projection/tester-preparation.mjs`.
// Clés et absence de collision, couches (fusion, séparation, jumeaux, « Nouvelle séance »), magasin (« J'écris dans »,
// gomme ⁄ annuler ⁄ rétablir ⁄ tout effacer par couche, deux fenêtres), export à deux couches, copie vers la préparation,
// ligne `--preparation` ignorée par la nouvelle année.
import {
  CLASSE_PREPARATION,
  chapitreDeCle,
  chapitrePreparation,
  estChapitrePreparation,
  estPrep,
  fusionner,
  jumeauxVides,
  listeClasses,
  phrasePreparationFin,
  resumePreparation,
  separer,
  seulementPreparation,
  texteResumePreparation,
} from '../../src/lib/projection/preparation'
import { cleConservation, empreinte } from '../../src/lib/projection/synchroAnnotations'
import { copierAnnotationsLocales, enregistrerAnnotationsCle, lireAnnotations, lireAnnotationsCle, traduireAnnotations, valider, type DonneesAnnotations, type ElementAnnotation, type PageBlanche, type Trait } from '../../src/lib/projection/annotations'
import { MagasinAnnotations } from '../../src/components/projection/magasinAnnotations'
import { compterAnnotations } from '../../src/lib/nouvelleAnnee'
import { elementsAnnotes } from '../../src/lib/projection/choixPages'
import { construireDiapos } from '../../src/lib/projection/diapos'
import { findChapter, LEVELS } from '../../src/content/chaptersIndex'
import type { MessageProjection } from '../../src/components/projection/useProjection'

let ok = 0
let ko = 0
const v = (c: boolean, m: string) => {
  if (c) ok++
  else {
    ko++
    console.log('ÉCHEC', m)
  }
}
const eg = (a: unknown, b: unknown, m: string) => v(JSON.stringify(a) === JSON.stringify(b), `${m} — obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`)

const memoire = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => (memoire.has(k) ? memoire.get(k)! : null),
  setItem: (k: string, val: string) => void memoire.set(k, String(val)),
  removeItem: (k: string) => void memoire.delete(k),
  clear: () => memoire.clear(),
  key: (i: number) => [...memoire.keys()][i] ?? null,
  get length() {
    return memoire.size
  },
} as Storage

const C4GB = 'c0000000-0000-4000-8000-0000000004b0'
const C4GE = 'c0000000-0000-4000-8000-0000000004e0'
const chap = { levelSlug: '4e', slug: 'fonction-second-degre' }
const trait = (id: string, gomme = false): Trait => ({ id, couleur: '#1f5fbf', gomme, points: [[10, 10], [200, 120], [300, 90]] })
const page = (id: string): PageBlanche => ({ id, fond: 'quadrille', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } })
const courbe = (id: string): ElementAnnotation => ({ genre: 'courbe', id, nom: 'f', saisie: 'x^2', couleur: '#1f5fbf', epaisseur: 5 })
const donnees = (p: Partial<DonneesAnnotations>): DonneesAnnotations => ({ v: 1, pages: [], blanches: {}, vues: {}, fond: 'uni', maj: 1000, ...p })

// ====================================================== 1. clés : aucune collision
{
  const cleP = chapitrePreparation(chap)
  eg(cleP, '4e/fonction-second-degre--preparation', 'Clé de la préparation')
  eg(cleConservation(chap, CLASSE_PREPARATION), cleP, 'cleConservation(sentinelle) = clé de la préparation')
  v(cleConservation(chap, null) === '4e/fonction-second-degre', '« Sans classe » : la clé d’avant, inchangée')
  v(cleConservation(chap, C4GB) === `4e/fonction-second-degre@${C4GB}`, 'Classe : la clé d’avant, inchangée')
  v(new Set([cleP, cleConservation(chap, null), cleConservation(chap, C4GB), cleConservation(chap, C4GE)]).size === 4, 'Quatre clés distinctes (préparation, sans classe, deux classes)')
  eg(chapitreDeCle(cleP), '4e/fonction-second-degre', 'chapitreDeCle(préparation)')
  eg(chapitreDeCle(`4e/fonction-second-degre@${C4GB}`), '4e/fonction-second-degre', 'chapitreDeCle(classe)')
  v(estChapitrePreparation(cleP) && !estChapitrePreparation('4e/fonction-second-degre'), 'estChapitrePreparation')
  const re0020 = /^[a-z0-9][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,79}$/
  let n = 0
  for (const l of LEVELS)
    for (const c of l.chapters) {
      n++
      v(!c.slug.includes('--'), `Aucun slug ne contient « -- » (${c.slug})`)
      v(re0020.test(chapitrePreparation(c)), `Clé de préparation acceptée par la contrainte de 0020 (${chapitrePreparation(c)})`)
      // Une clé de préparation n'est jamais la clé d'un chapitre du site.
      v(!LEVELS.some((l2) => l2.chapters.some((c2) => `${c2.levelSlug}/${c2.slug}` === chapitrePreparation(c))), `Pas de chapitre du site nommé ${chapitrePreparation(c)}`)
    }
  v(n >= 41, `Tous les chapitres contrôlés (${n})`)
  // Traduction des clés de diapo d'un chapitre redécoupé : la clé de préparation est lue comme son chapitre.
  const d = donnees({ pages: [['d:triangle:3', [trait('t')]]] })
  const ancienne = traduireAnnotations(d, '4e/cercle-trigonometrique--preparation')
  const classe = traduireAnnotations(d, `4e/cercle-trigonometrique@${C4GB}`)
  eg(ancienne?.pages.map(([k]) => k), classe?.pages.map(([k]) => k), 'traduireAnnotations : préparation traduite comme la classe (chapitre redécoupé)')
}

// ====================================================== 2. fusion / séparation
const P = donnees({
  pages: [
    ['d:etudier:titre', [trait('p1'), trait('p2')]],
    ['b:pp', [trait('p3'), courbe('pc')]],
  ],
  blanches: { 'etudier:titre': [page('pp')] },
  vues: { 'etudier:titre': 'pp' },
  fond: 'quadrille',
  maj: 2000,
})
const J = donnees({
  pages: [
    ['d:etudier:titre', [trait('j1')]],
    ['b:pp', [trait('j2')]],
    ['b:jp', [trait('j3')]],
  ],
  blanches: { 'etudier:titre': [page('jp')] },
  vues: { 'etudier:titre': 'jp' },
  maj: 3000,
})
{
  const f = fusionner(P, J)
  const d = f.donnees!
  const titre = new Map(d.pages).get('d:etudier:titre')!
  eg(titre.map((e) => e.id), ['p1', 'p2', 'j1'], 'Fusion : la préparation d’abord (dessous), le jour par-dessus')
  v(titre.slice(0, 2).every(estPrep) && !estPrep(titre[2]), 'Fusion : éléments de la préparation marqués, ceux du jour non')
  eg(d.blanches['etudier:titre'].map((p) => p.id), ['pp', 'jp'], 'Fusion : pages ajoutées de la préparation d’abord dans le fil de la diapo')
  v(estPrep(d.blanches['etudier:titre'][0]) && !estPrep(d.blanches['etudier:titre'][1]), 'Fusion : page de la préparation marquée')
  eg(new Map(d.pages).get('b:pp')!.map((e) => e.id), ['p3', 'pc', 'j2'], 'Page de la préparation : la classe écrit dessus, dans sa couche')
  const s = separer(d, f.jumeaux, P)
  eg(empreinte(s.prep), empreinte(P), 'Séparation : la préparation retrouvée à l’identique (empreinte)')
  eg(empreinte(s.jour), empreinte(J), 'Séparation : la couche du jour retrouvée à l’identique (empreinte)')
  v(!JSON.stringify(s.prep).includes('"prep"') && !JSON.stringify(s.jour).includes('"prep"'), 'Séparation : aucune marque dans ce qui est gardé')
  eg(s.prep.vues, P.vues, 'Séparation : la préparation garde ses vues (naviguer en classe ne la modifie pas)')
  eg(s.prep.fond, 'quadrille', 'Séparation : la préparation garde son fond')
  // Sans préparation : les données du jour TELLES QUELLES (comportement d'avant).
  v(fusionner(null, J).donnees === J, 'Sans préparation : données du jour rendues telles quelles (même objet)')
  v(fusionner(donnees({}), J).donnees === J, 'Préparation vide : données du jour telles quelles')
  eg(fusionner(null, null).donnees, null, 'Rien du tout : null')
  // Préparation cachée puis montrée : la classe seule, puis les deux.
  const cachee = separer(d, f.jumeaux, P).jour
  eg(empreinte(fusionner(null, cachee).donnees), empreinte(J), 'Préparation cachée : la couche du jour seule')
  // Écrire dans la préparation pendant le cours (élément marqué ajouté) : il part dans la préparation.
  const apres = { ...d, pages: d.pages.map(([k, l]) => [k, k === 'd:etudier:titre' ? [...l.slice(0, 2), { ...trait('p9'), prep: true }, ...l.slice(2)] : l] as [string, ElementAnnotation[]]) }
  const s2 = separer(apres, f.jumeaux, P)
  eg(new Map(s2.prep.pages).get('d:etudier:titre')!.map((e) => e.id), ['p1', 'p2', 'p9'], 'Écrit dans « Ma préparation » pendant le cours : gardé dans la préparation')
  eg(new Map(s2.jour.pages).get('d:etudier:titre')!.map((e) => e.id), ['j1'], '… et pas dans la couche du jour')
  v(empreinte(s2.prep) !== empreinte(P), '… la préparation a changé (empreinte)')
  // « Nouvelle séance » : la préparation reste, le jour part.
  const ns = seulementPreparation(d, P)!
  eg(new Map(ns.pages).get('d:etudier:titre')!.map((e) => e.id), ['p1', 'p2'], 'Nouvelle séance : la préparation reste')
  eg(ns.blanches['etudier:titre'].map((p) => p.id), ['pp'], 'Nouvelle séance : les pages ajoutées de la classe partent, celles de la préparation restent')
  eg(empreinte(separer(ns, jumeauxVides(), P).jour), 'vide', 'Nouvelle séance : couche du jour vide')
  // Exercices du générateur projetés : même règle que les pages.
  const PX = donnees({ pages: [['x:ex1', [trait('px')]]], exercices: { 'etudier:5': [{ id: 'ex1', gen: 'gen9', n: 1, essai: 0, etape: 1, total: 2, taille: 1 }] } })
  const JX = donnees({ pages: [['x:ex2', [trait('jx')]]], exercices: { 'etudier:5': [{ id: 'ex2', gen: 'gen9', n: 2, essai: 0, etape: 1, total: 2, taille: 1 }] } })
  const fx = fusionner(PX, JX)
  eg(fx.donnees!.exercices!['etudier:5'].map((p) => p.id), ['ex1', 'ex2'], 'Exercices : ceux de la préparation d’abord')
  const sx = separer(fx.donnees!, fx.jumeaux, PX)
  eg([empreinte(sx.prep), empreinte(sx.jour)], [empreinte(PX), empreinte(JX)], 'Exercices : séparation à l’identique')
}

// ====================================================== 3. jumeaux : « Faire de ces annotations ma préparation »
{
  const copie = { ...J, maj: 9000 } // mêmes ids : la classe garde les siennes
  const f = fusionner(copie, J)
  const d = f.donnees!
  const titre = new Map(d.pages).get('d:etudier:titre')!
  eg(titre.map((e) => e.id), ['j1'], 'Copie vers la préparation : la classe source ne voit pas tout deux fois')
  v(estPrep(titre[0]), '… c’est l’élément de la préparation qui est montré')
  eg(d.blanches['etudier:titre'].map((p) => p.id), ['jp'], '… page ajoutée montrée une fois')
  const s = separer(d, f.jumeaux, copie)
  eg(empreinte(s.jour), empreinte(J), 'Copie : la classe garde ses annotations à l’identique (jumeaux rendus)')
  eg(empreinte(s.prep), empreinte(copie), 'Copie : la préparation intacte')
  // Une autre classe voit la préparation.
  const autre = fusionner(copie, null).donnees!
  eg(new Map(autre.pages).get('d:etudier:titre')!.map((e) => e.id), ['j1'], 'Autre classe : elle voit la préparation copiée')
  // Préparation cachée : la classe source voit les siennes (aucun jumeau).
  eg(fusionner(null, J).jumeaux, jumeauxVides(), 'Préparation cachée : aucun jumeau')
}

// ====================================================== 4. magasin : « J'écris dans », gomme / annuler / rétablir / effacer par couche
{
  const recus: MessageProjection[] = []
  const m = new MagasinAnnotations(fusionner(P, J).donnees!.pages)
  const autre = new MagasinAnnotations(fusionner(P, J).donnees!.pages)
  m.relier((x) => {
    recus.push(x)
    autre.recevoir(x)
  }, 'a')
  const refus: string[] = []
  m.surRefus = (t) => refus.push(t)
  const cle = 'd:etudier:titre'
  m.couche = 'jour'
  m.ajouter(cle, trait('j5'))
  m.couche = 'prep'
  m.ajouter(cle, trait('p5'))
  const ids = () => m.liste(cle).map((e) => e.id)
  eg(ids(), ['p1', 'p2', 'p5', 'j1', 'j5'], 'Écrire dans « Ma préparation » : élément placé à la fin de la préparation, sous la couche du jour')
  v(estPrep(m.liste(cle)[2]) && !estPrep(m.liste(cle)[4]), 'Marques posées selon « J’écris dans »')
  eg(autre.liste(cle).map((e) => e.id), ids(), 'Deux fenêtres : même ordre de l’autre côté')
  // Trait libre (commencé puis points) en couche « prep » : aussi placé dans la préparation, des deux côtés.
  const t = trait('p6')
  m.commencerTrait(cle, t)
  m.point(cle, t, [400, 400])
  eg(ids().slice(0, 4), ['p1', 'p2', 'p5', 'p6'], 'Trait libre dans la préparation : dessous')
  eg(autre.liste(cle).map((e) => e.id), ids(), 'Trait libre : même ordre dans l’autre fenêtre')
  // Annuler dans la préparation : retire p6 (pas j5, plus récent dans le temps mais d'une autre couche).
  m.annuler(cle)
  eg(ids(), ['p1', 'p2', 'p5', 'j1', 'j5'], 'Annuler en couche « préparation » : seulement la préparation')
  m.couche = 'jour'
  m.annuler(cle)
  eg(ids(), ['p1', 'p2', 'p5', 'j1'], 'Annuler en couche « jour » : seulement le jour')
  v(m.peutRetablir(cle), 'Rétablir possible (jour)')
  m.couche = 'prep'
  v(m.peutRetablir(cle), 'Rétablir possible (préparation, sa propre pile)')
  m.retablir(cle)
  eg(ids(), ['p1', 'p2', 'p5', 'p6', 'j1'], 'Rétablir en couche « préparation » : p6 revient, dessous')
  m.couche = 'jour'
  m.retablir(cle)
  eg(ids(), ['p1', 'p2', 'p5', 'p6', 'j1', 'j5'], 'Rétablir en couche « jour » : j5 revient')
  // × / gomme sur un élément de l'autre couche : refusé, message.
  v(m.retirer(cle, 'p1') === false && ids().includes('p1'), 'Retirer un élément de la préparation en écrivant pour aujourd’hui : refusé')
  v(refus.length === 1 && /Ma préparation/.test(refus[0]), 'Refus : message qui dit de choisir « Ma préparation »')
  m.retirerEpingle(cle, m.liste(cle)[0])
  v(ids().includes('p1'), 'Gomme / × (retirerEpingle) sur la préparation en couche « jour » : rien ne part')
  // Modifier un élément de la préparation en couche « jour » : il reste dans SA couche.
  const avant = m.liste(cle).find((e) => e.id === 'p2')!
  m.noterModif(cle, avant)
  m.remplacer(cle, { ...trait('p2'), couleur: '#000' })
  v(estPrep(m.liste(cle).find((e) => e.id === 'p2')!), 'Modifier un élément de la préparation (reconstruit sans marque) : il reste dans la préparation')
  m.annuler(cle)
  eg(m.liste(cle).find((e) => e.id === 'p2')!.couleur, '#1f5fbf', 'Annuler la modification : remise à l’identique')
  // Tout effacer sur cette page : seulement la couche choisie, des deux côtés.
  m.couche = 'jour'
  m.effacer(cle)
  eg(ids(), ['p1', 'p2', 'p5', 'p6'], 'Tout effacer (jour) : la préparation reste')
  eg(autre.liste(cle).map((e) => e.id), ids(), 'Tout effacer (jour) : idem dans l’autre fenêtre (message « couche »)')
  v(recus.some((x) => x.type === 'effacer' && x.couche === 'jour'), 'Message « effacer » avec sa couche')
  m.couche = 'prep'
  m.ajouter(cle, trait('p7'))
  m.couche = 'jour'
  m.ajouter(cle, trait('j7'))
  m.couche = 'prep'
  m.effacer(cle)
  eg(ids(), ['j7'], 'Tout effacer (préparation) : le jour reste')
  // Sans couches (mode préparation, ancien comportement) : rien ne change.
  const m0 = new MagasinAnnotations()
  m0.ajouter('d:a', trait('a'))
  m0.ajouter('d:a', trait('b'))
  m0.annuler('d:a')
  eg(m0.liste('d:a').map((e) => e.id), ['a'], 'Sans couches : annuler comme avant')
  v(!estPrep(m0.liste('d:a')[0]), 'Sans couches : aucune marque')
  m0.effacer('d:a')
  eg(m0.liste('d:a').length, 0, 'Sans couches : tout effacer comme avant')
  // Page supprimée (préparation) : ses annotations partent, toutes couches.
  const m2 = new MagasinAnnotations([['b:pp', [{ ...trait('x'), prep: true } as ElementAnnotation, trait('y')]]])
  m2.couche = 'prep'
  m2.oublierPage('b:pp')
  v(!m2.pages.has('b:pp') && m2.couche === 'prep', 'Page supprimée : tout part, la couche reste choisie')
}

// ====================================================== 5. export / publication à deux couches
{
  const chapitre = findChapter('4e', 'fonction-second-degre')!
  const diapos = construireDiapos(chapitre, { etapes: chapitre.sections.map((s) => s.id), inclure: ['essentiel', 'figures', 'exemples'] })
  const cleDiapo = diapos[0].cle
  const P2 = donnees({ pages: [[`d:${cleDiapo}`, [trait('p')]], ['b:pp', [trait('pq')]]], blanches: { [cleDiapo]: [page('pp')] } })
  const J2 = donnees({ pages: [['b:jp', [trait('jq')]]], blanches: { [cleDiapo]: [page('jp')] } })
  const deux = fusionner(P2, J2).donnees
  const el = elementsAnnotes(diapos, deux).filter((e) => e.genre !== 'diapo' || e.rang === 0)
  eg(el.map((e) => e.page), [`d:${cleDiapo}`, 'b:pp', 'b:jp'], 'Export à deux couches : la diapo, la page de la préparation, puis celle de la classe')
  const jourSeul = elementsAnnotes(diapos, fusionner(null, J2).donnees).filter((e) => e.genre !== 'diapo' || e.rang === 0)
  eg(jourSeul.map((e) => e.page), [`d:${cleDiapo}`, 'b:jp'], 'Préparation cachée : seulement la couche du jour exportée')
}

// ====================================================== 6. résumé et textes
{
  const r = resumePreparation(P)
  eg(r, { diapos: 1, pages: 1, graphiques: 1 }, 'Résumé de la préparation (1 diapo, 1 page ajoutée, 1 graphique)')
  v(/^1 diapo annotée · 1 page ajoutée · 1 graphique · modifiée le \d\d\/\d\d\/\d{4}$/.test(texteResumePreparation(P)), `Texte du résumé (${texteResumePreparation(P)})`)
  eg(listeClasses(['4Gb']), 'la 4Gb', 'listeClasses (1)')
  eg(listeClasses(['4Gb', '4Gc', '4Gd']), 'la 4Gb, la 4Gc et la 4Gd', 'listeClasses (3)')
  const f = phrasePreparationFin({ modifiee: false, autres: ['4Gb'] })
  eg(f.gras + f.suite, 'Votre préparation n’a pas changé : la 4Gb la retrouvera telle quelle.', 'Phrase de fin (maquette 4)')
  const g = phrasePreparationFin({ modifiee: true, autres: ['4Gb', '4Gc'] })
  eg(g.gras + g.suite, 'Votre préparation a été modifiée pendant ce cours : la 4Gb et la 4Gc la retrouveront ainsi.', 'Phrase de fin (modifiée)')
}

// ====================================================== 7. stockage : préparation séparée, nouvelle année
{
  const cleP = chapitrePreparation(chap)
  await enregistrerAnnotationsCle(cleP, P)
  await enregistrerAnnotationsCle(cleConservation(chap, C4GB), J)
  eg(empreinte(await lireAnnotationsCle(cleP)), empreinte(traduireAnnotations(valider(P), cleP)), 'Préparation relue sous sa clé (repli localStorage)')
  eg(empreinte(await lireAnnotations(chap, CLASSE_PREPARATION)), empreinte(traduireAnnotations(valider(P), cleP)), 'lireAnnotations(sentinelle) = la préparation')
  eg(await lireAnnotations(chap, null), null, '« Sans classe » : rien (la préparation n’y apparaît pas)')
  eg(empreinte(await lireAnnotations(chap, C4GB)), empreinte(traduireAnnotations(valider(J), cleP)), 'Classe 4Gb : ses annotations, sans la préparation')
  // Nouvelle année : lignes du compte et clés locales.
  const comptes = compterAnnotations(
    [
      { classe_cle: C4GB, chapitre: '4e/fonction-second-degre' },
      { classe_cle: '', chapitre: '4e/fonction-second-degre--preparation' },
      { classe_cle: C4GB, chapitre: '4e/calcul-vectoriel--preparation' },
    ],
    [cleP, `${cleP}@${C4GE}`, `4e/fonction-second-degre@${C4GE}`],
  )
  eg([...comptes.entries()].sort(), [[C4GB, 1], [C4GE, 1]].sort(), 'Nouvelle année : une ligne / une clé « --preparation » n’est jamais comptée comme un chapitre de classe')
  // Copie locale vers une nouvelle classe : la préparation n'est pas copiée comme une classe.
  await enregistrerAnnotationsCle(`${cleP}@${C4GB}`, P) // clé bizarre, jamais écrite par le site : doit être ignorée
  const NOUVELLE = 'c0000000-0000-4000-8000-0000000009a0'
  const n = await copierAnnotationsLocales(C4GB, NOUVELLE)
  eg(n, 1, 'Nouvelle année (copie locale) : seul le vrai chapitre de la 4Gb est repris')
  v((await lireAnnotationsCle(`${cleP}@${NOUVELLE}`)) === null, '… jamais la préparation')
  v((await lireAnnotationsCle(cleP)) !== null, '… et la préparation du professeur reste (elle vaut pour l’année suivante sans rien faire)')
}

console.log(`\n${ok} vérifications réussies, ${ko} échec(s).`)
if (ko) process.exitCode = 1
