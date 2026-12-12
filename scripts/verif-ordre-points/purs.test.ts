// « Mon ordre des points » (décision du professeur du 12/12/2026, 0023) — logique pure : esbuild + node.
//   node scripts/verif-ordre-points/tester.mjs
// Lecture tolérante, ordre partiel, ids inconnus, absents à la fin, masques (jamais tous), renumérotation (12/12/2026), priorité
// professeur > classe > site, mémoire de l'appareil (code, oubli), copie publiée, repli sans 0023, diapos, carnet, recherche.
import './globaux'
import {
  chapitreDansMonOrdre,
  chapitreDuSite,
  definirEtatOrdrePoints,
  lireOrdrePoints,
  lireReglagePoints,
  masquesEffectifs,
  masquesSignales,
  ordrePointsDuSite,
  ordrePointsQuiSApplique,
  pointsPublies,
  reglageNormalise,
  relireOrdrePointsClasse,
  resumeReglagePoints,
  sectionsDansMonOrdre,
  type OrdrePoints,
} from '../../src/lib/ordrePoints'
import { CLE_ORDRE_POINTS_CLASSE, garderCode, garderPage, lireOrdrePointsClasseGarde, lireReponsePageClasse, oublierClasse } from '../../src/lib/pageClasse'
import { construireContenuPage } from '../../src/lib/pageClasseContenu'
import { contenuAPublier, publierContenu, pointsPageRefuses, ordrePageRefuse } from '../../src/lib/pageClasseDonnees'
import { construireDiapos, INCLUSIONS_DEFAUT } from '../../src/lib/projection/diapos'
import { structureChapitre, type Classe } from '../../src/lib/carnet'
import { chercher } from '../../src/lib/rechercheIndex'
import { findChapter } from '../../src/content/chaptersIndex'
import { definirEtatOrdreChapitres } from '../../src/lib/ordreChapitres'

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

const ch = findChapter('4e', 'calcul-vectoriel')!
const ids = ch.sections.map((s) => s.id)
const nums = ch.sections.map((s) => s.number)
const CLE = '4e/calcul-vectoriel'
v(ids.length >= 5, `chapitre de test : ${ids.length} points`)
const [a, b, c, d, e] = ids

/* ------------------------------------------------------------- lecture tolérante */
eg(lireOrdrePoints(null), {}, 'NULL → rien')
eg(lireOrdrePoints([1]), {}, 'tableau → rien')
eg(lireOrdrePoints('x'), {}, 'texte → rien')
eg(lireOrdrePoints({ [CLE]: { ordre: [c, a] } }), { [CLE]: { ordre: [c, a], masques: [] } }, 'sans masques : liste vide')
eg(lireOrdrePoints({ [CLE]: { ordre: [c, a], masques: [a] } }), { [CLE]: { ordre: [c, a], masques: [a] } }, 'masques gardés')
eg(lireOrdrePoints({ '4e': { ordre: [a] } }), {}, 'clé sans barre ignorée')
eg(lireOrdrePoints({ '4E/x': { ordre: [a] } }), {}, 'clé majuscule ignorée')
eg(lireOrdrePoints({ [CLE]: { ordre: [] } }), {}, 'ordre vide ignoré')
eg(lireOrdrePoints({ [CLE]: { ordre: [a, a] } }), {}, 'doublon ignoré')
eg(lireOrdrePoints({ [CLE]: { ordre: ['a b'] } }), {}, 'id mal formé ignoré')
eg(lireOrdrePoints({ [CLE]: { ordre: [a, b], masques: [a, b] } }), {}, 'tout masqué : ignoré (au moins un visible)')
eg(lireOrdrePoints({ [CLE]: { ordre: [a, b], masques: ['zz'] } }), {}, 'masque hors de l’ordre : ignoré')
eg(lireOrdrePoints({ [CLE]: { ordre: [a], cache: 1 } }), {}, 'clé en trop : ignorée')
eg(lireOrdrePoints({ [CLE]: { ordre: Array.from({ length: 41 }, (_, i) => `s${i}`) } }), {}, '41 ids : ignoré')
eg(Object.keys(lireOrdrePoints({ [CLE]: { ordre: [a] }, '4e/x': 3, '5e-4h/suites': { ordre: ['u'] } })), [CLE, '5e-4h/suites'], 'un chapitre illisible n’empêche pas les autres')
eg(Object.keys(lireOrdrePoints(Object.fromEntries(Array.from({ length: 130 }, (_, i) => [`4e/c${i}`, { ordre: ['a'] }])))).length, 120, '120 chapitres au plus')
v(lireReglagePoints({ ordre: ['multiplicationGeometrique'] }) !== null, 'id camelCase du site accepté (calcul-vectoriel)')

/* ------------------------------------------------------------- la règle */
v(sectionsDansMonOrdre(ch, null, { avecMasques: false }) === ch.sections, 'sans réglage : même tableau (visiteur inchangé)')
eg(sectionsDansMonOrdre(ch, { ordre: [c, a, b], masques: [] }, { avecMasques: true }).map((s) => s.id), [c, a, b, ...ids.filter((x) => ![a, b, c].includes(x))], 'ordre partiel : absents à la fin, à leur place du site')
eg(sectionsDansMonOrdre(ch, { ordre: ['inconnu', c, a], masques: [] }, { avecMasques: true }).map((s) => s.id).slice(0, 2), [c, a], 'id inconnu ignoré')
eg(sectionsDansMonOrdre(ch, { ordre: [c, a, b], masques: [a] }, { avecMasques: false }).map((s) => s.id).slice(0, 2), [c, b], 'élève : point masqué retiré')
eg(sectionsDansMonOrdre(ch, { ordre: [c, a, b], masques: [a] }, { avecMasques: true }).map((s) => s.id).slice(0, 3), [c, a, b], 'professeur : point masqué gardé')
const tous = { ordre: ids, masques: ids.slice() }
eg(sectionsDansMonOrdre(ch, tous, { avecMasques: false }).length, ids.length, 'tous masqués (donnée abîmée) : masquage ignoré')
eg(masquesEffectifs(ch.sections, { ordre: [a], masques: [a, 'zz'] }).size, 1, 'masque inconnu ignoré')
const vue = chapitreDansMonOrdre(ch, { [CLE]: { ordre: [e, d, c, b, a], masques: [b] } }, { avecMasques: false })
eg(vue.sections.map((s) => s.number).slice(0, 4), [1, 2, 3, 4], 'renumérotation : 1, 2, 3, 4 dans l’ordre du professeur (masqué retiré)')
eg(vue.sections.map((s) => (s as { numeroSite?: number }).numeroSite).slice(0, 4), [nums[4], nums[3], nums[2], nums[0]], 'numéro du site gardé à part (numeroSite)')
v(vue.sections[0].id === ch.sections[4].id, 'ids intacts')
v(chapitreDansMonOrdre(ch, { '5e-4h/suites': { ordre: ['x'], masques: [] } }, { avecMasques: false }) === ch, 'réglage d’un autre chapitre : chapitre inchangé')
eg(reglageNormalise(ch, ids, []), null, 'ordre du site sans masque : rien à enregistrer')
eg(reglageNormalise(ch, [c, a], [a])?.ordre.length, ids.length, 'enregistré : ordre COMPLET')
eg(reglageNormalise(ch, [c, a, 'zz', c], ['zz', a])?.masques, [a], 'enregistré : masques connus, sans doublon')
eg(reglageNormalise(ch, ids, ids)?.masques ?? [], [], 'enregistré : jamais tous masqués')
eg(reglageNormalise(ch, ids, [b]), { ordre: ids, masques: [b] }, 'ordre du site + un masque : gardé')
eg(resumeReglagePoints(ch, { ordre: [c, a, b], masques: [a, b] }), 'points : votre ordre, 2 masqués', 'résumé « points : votre ordre, 2 masqués »')
eg(resumeReglagePoints(ch, { ordre: ids, masques: [a] }), 'points : ordre du site, 1 masqué', 'résumé : ordre du site, 1 masqué')
eg(resumeReglagePoints(ch, null), null, 'sans réglage : pas de résumé')

/* ------------------------------------------------------------- qui voit quoi : professeur > classe > site */
const PROF: OrdrePoints = { [CLE]: { ordre: [c, a, b, d, e], masques: [a] } }
const CLASSE: OrdrePoints = { [CLE]: { ordre: [e, d, c, b, a], masques: [d] } }
eg(ordrePointsQuiSApplique({ etat: 'active', ordre: PROF }, CLASSE).source, 'professeur', 'professeur connecté avec réglage : le sien')
eg(ordrePointsQuiSApplique({ etat: 'active', ordre: null }, CLASSE).source, 'classe', 'professeur sans réglage : celui de la classe gardée')
eg(ordrePointsQuiSApplique({ etat: 'absente', ordre: null }, CLASSE).source, 'classe', '0023 absente : classe')
eg(ordrePointsQuiSApplique({ etat: 'sans-compte', ordre: null }, null), { ordre: null, source: null }, 'visiteur : rien')
const siteProf = ordrePointsQuiSApplique({ etat: 'active', ordre: PROF }, null)
eg(chapitreDuSite(ch, siteProf).sections.map((s) => s.id).slice(0, 2), [c, a], 'professeur : masqué gardé…')
eg([...masquesSignales(ch, siteProf)], [a], '… et signalé')
const siteClasse = ordrePointsQuiSApplique({ etat: 'sans-compte', ordre: null }, CLASSE)
v(!chapitreDuSite(ch, siteClasse).sections.some((s) => s.id === d), 'élève avec code : masqué retiré')
eg(masquesSignales(ch, siteClasse).size, 0, 'élève : rien de signalé')

/* ------------------------------------------------------------- mémoire de l'appareil (élève) */
const CODE = 'K7QM4X'
relireOrdrePointsClasse()
eg(ordrePointsDuSite().source, null, 'appareil vierge : rien')
garderCode(CODE)
garderPage(CODE, { classe: '4e B', misAJour: null, professeur: null, interros: null, devoirs: null, seances: null, pasCompris: false, ordre: null, points: CLASSE }, new Date())
eg(lireOrdrePointsClasseGarde(), CLASSE, 'points reçus avec la page : gardés')
relireOrdrePointsClasse()
eg(ordrePointsDuSite().source, 'classe', 'site : ordre de la classe')
localStorage.setItem('classe:code', 'ZZZZZZ')
eg(lireOrdrePointsClasseGarde(), null, 'autre code gardé : ne vaut pas')
localStorage.setItem('classe:code', CODE)
localStorage.setItem(CLE_ORDRE_POINTS_CLASSE, '{abîmé')
eg(lireOrdrePointsClasseGarde(), null, 'stockage abîmé : rien, sans erreur')
garderPage(CODE, { classe: '4e B', misAJour: null, professeur: null, interros: null, devoirs: null, seances: null, pasCompris: false, ordre: null, points: CLASSE }, new Date())
definirEtatOrdrePoints({ etat: 'active', ordre: PROF })
eg(ordrePointsDuSite().source, 'professeur', 'professeur connecté : le sien l’emporte sur la classe gardée')
definirEtatOrdrePoints({ etat: 'sans-compte', ordre: null })
eg(ordrePointsDuSite().source, 'classe', 'déconnexion : la classe')
garderPage(CODE, { classe: '4e B', misAJour: null, professeur: null, interros: null, devoirs: null, seances: null, pasCompris: false, ordre: null }, new Date())
eg(localStorage.getItem(CLE_ORDRE_POINTS_CLASSE), null, 'page reçue sans points : clé retirée')
garderPage(CODE, { classe: '4e B', misAJour: null, professeur: null, interros: null, devoirs: null, seances: null, pasCompris: false, ordre: null, points: CLASSE }, new Date())
oublierClasse()
eg(localStorage.getItem(CLE_ORDRE_POINTS_CLASSE), null, '« Quitter cette classe » : effacé')
eg(ordrePointsDuSite().source, null, 'après « Quitter » : site')
const lu = lireReponsePageClasse({ statut: 'ok', classe: '4e B', points: { [CLE]: { ordre: [c, a], masques: [a] }, mauvais: 3 } })
eg(lu && lu.statut === 'ok' ? lu.page.points : 'x', { [CLE]: { ordre: [c, a], masques: [a] } }, 'réponse du serveur : points lus avec tolérance')
const sans = lireReponsePageClasse({ statut: 'ok', classe: '4e B' })
eg(sans && sans.statut === 'ok' ? sans.page.points : 'x', null, 'réponse sans points : null')

/* ------------------------------------------------------------- copie publiée par le carnet */
const classe4: Classe = { id: 'c1', ecole_id: 'e1', nom: '4e B', niveau: '4e', cree_le: '2026-09-01' }
const base = { classe: classe4, seances: [], evenements: [], grilles: [], format: 'numero' as const, aujourdhui: '2026-12-12', avecHeure: false }
definirEtatOrdreChapitres({ etat: 'active', ordre: null })
const AUTRE: OrdrePoints = { ...PROF, '5e-4h/suites': { ordre: ['x', 'y'], masques: [] } }
definirEtatOrdrePoints({ etat: 'active', ordre: AUTRE })
eg(construireContenuPage(base).points, PROF, 'copie : seulement les chapitres de l’année de la classe')
eg(construireContenuPage({ ...base, classe: { ...classe4, niveau: '6e-6h' } }).points, undefined, 'année sans réglage : pas de points')
eg(pointsPublies(null, AUTRE), undefined, 'classe sans niveau : pas de points')
definirEtatOrdrePoints({ etat: 'active', ordre: null })
eg(Object.keys(construireContenuPage(base)).sort(), ['devoirs', 'interros', 'seances', 'v'], 'sans réglage : mêmes clés qu’avant')

/* ------------------------------------------------------------- publication sans 0023 (repli) */
definirEtatOrdreChapitres({ etat: 'active', ordre: { niveaux: { '4e': ['calcul-vectoriel'] }, numeroter: true } })
definirEtatOrdrePoints({ etat: 'active', ordre: PROF })
const complet = construireContenuPage(base)
v(!!complet.ordre && !!complet.points, 'copie avec ordre et points')
const envois: Record<string, unknown>[] = []
const fauxClient = (refuser: (c: Record<string, unknown>) => boolean) =>
  ({
    from: () => {
      let valeur: { contenu: Record<string, unknown> }
      const r = {
        update: (x: { contenu: Record<string, unknown> }) => ((valeur = x), r),
        eq: () => r,
        select: () => r,
        maybeSingle: async () => {
          envois.push(valeur.contenu)
          if (refuser(valeur.contenu)) return { data: null, error: { code: '23514', message: 'new row for relation "pages_classe" violates check constraint "pages_classe_contenu_valide"' } }
          return { data: { publie_le: '2026-12-12T09:00:00Z' }, error: null }
        },
      }
      return r
    },
  }) as never
const r1 = await publierContenu(fauxClient(() => false), 'c1', complet)
v('points' in r1.contenu && envois.length === 1, 'avec 0023 : publié avec les points, une requête')
envois.length = 0
const r2 = await publierContenu(fauxClient((x) => 'points' in x), 'c1', complet)
v(envois.length === 2 && 'points' in envois[0] && !('points' in envois[1]) && 'ordre' in envois[1], 'sans 0023 (0022 là) : refus puis republiée SANS les points, ordre gardé')
v(!('points' in r2.contenu) && pointsPageRefuses() && !ordrePageRefuse(), 'sans 0023 : réussite, seul le refus des points retenu')
envois.length = 0
await publierContenu(fauxClient((x) => 'points' in x), 'c1', complet)
v(envois.length === 1 && !('points' in envois[0]), 'ensuite : directement sans les points (une requête)')
eg(Object.keys(contenuAPublier(complet)).sort(), ['devoirs', 'interros', 'ordre', 'seances', 'v'], 'copie comparée sans les points (pas de republication en boucle)')
envois.length = 0
await publierContenu(fauxClient((x) => 'ordre' in x || 'points' in x), 'c1', complet)
v(envois.length === 2 && !('ordre' in envois[1]) && !('points' in envois[1]), 'sans 0022 ni 0023 : publiée sans les deux, jamais un échec')
definirEtatOrdreChapitres({ etat: 'active', ordre: null })

/* ------------------------------------------------------------- projection : diapos dans l'ordre */
const diapos = construireDiapos(ch, { etapes: [c, a], inclure: INCLUSIONS_DEFAUT })
eg([...new Set(diapos.map((x) => x.section.id))], [c, a], 'diapos dans l’ordre des étapes choisies')
v(diapos[0].type === 'titre' && diapos[0].section.number === nums[2], `première diapo : « Point ${nums[2]} » (numéro du site)`)
eg([...new Set(construireDiapos(ch, { etapes: [a, c, a, 'zz'], inclure: INCLUSIONS_DEFAUT }).map((x) => x.section.id))], [a, c], 'doublon et id inconnu ignorés')
eg([...new Set(construireDiapos(ch, { etapes: ids, inclure: INCLUSIONS_DEFAUT }).map((x) => x.section.id))], ids, 'choix d’avant (ordre du site) : inchangé')

/* ------------------------------------------------------------- carnet : listes du professeur */
definirEtatOrdrePoints({ etat: 'active', ordre: PROF })
const st = structureChapitre(ch)
eg(st.map((x) => x.id).slice(0, 2), [c, a], 'carnet : points dans l’ordre du professeur')
eg(st.filter((x) => x.masque).map((x) => x.id), [a], 'carnet : point masqué signalé (gardé)')
eg(st.map((x) => x.numero).slice(0, 3), [1, 0, 2], 'carnet : numéros du professeur, 0 pour le point masqué (sans numéro)')
definirEtatOrdrePoints({ etat: 'sans-compte', ordre: null })
eg(structureChapitre(ch).map((x) => x.id), ids, 'carnet sans réglage : ordre du site')
v(!structureChapitre(ch).some((x) => x.masque), 'carnet sans réglage : rien de masqué')

/* ------------------------------------------------------------- recherche */
const titreA = ch.sections[0].titreCourt ?? ch.sections[0].title
const mot = titreA.replace(/\$[^$]*\$/g, '').split(/\s+/).find((m) => m.length > 4) ?? 'vecteur'
const trouveA = (p: Parameters<typeof chercher>[3]) => chercher(mot, '4e', null, p).resultats.some((r) => r.entree.type === 'etape' && r.entree.sectionId === a)
v(trouveA(null), `recherche « ${mot} » : point ${nums[0]} trouvé (visiteur)`)
v(!trouveA({ ordre: PROF, source: 'classe' }), 'recherche : point masqué absent pour l’élève avec le code')
v(trouveA({ ordre: PROF, source: 'professeur' }), 'recherche : point masqué trouvé par le professeur')
const etapes = chercher('vecteur', '4e', null, { ordre: { [CLE]: { ordre: [...ids].reverse(), masques: [] } }, source: 'classe' }).resultats.filter((r) => r.entree.type === 'etape' && r.entree.chapitreSlug === 'calcul-vectoriel').map((r) => r.entree.numero)
v(etapes.length > 0, `recherche : points trouvés (${etapes.join(', ')})`)

console.log(`${ok} vérifications, ${ko} échec(s)`)
if (ko) process.exit(1)
