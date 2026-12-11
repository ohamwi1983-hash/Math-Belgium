// « Mon ordre des chapitres » appliqué au SITE (décision du professeur du 11/12/2026) — logique pure : esbuild + node.
//   node scripts/verif-ordre-site/tester.mjs
// Règle « quel ordre s'applique » (professeur connecté > classe de l'élève > site), ordre partiel, slug inconnu, autre
// année, « ne pas numéroter », lecture tolérante de l'ordre publié, copie publiée par le carnet, recherche.
import './globaux'
import {
  chapitresDuSite,
  definirEtatOrdreChapitres,
  numeroAffiche,
  numeroDuSite,
  ordreDepuisPublie,
  ordreDuSite,
  ordrePublie,
  ordreQuiSApplique,
  rangDuSite,
  type OrdreChapitres,
} from '../../src/lib/ordreChapitres'
import { CLE_ORDRE_CLASSE, garderCode, garderOrdreClasse, garderPage, lireOrdreClasseGarde, lireOrdrePublie, lirePageGardee, lireReponsePageClasse, oublierClasse } from '../../src/lib/pageClasse'
import { construireContenuPage } from '../../src/lib/pageClasseContenu'
import { contenuAPublier, publierContenu, ordrePageRefuse } from '../../src/lib/pageClasseDonnees'
import { chercher } from '../../src/lib/rechercheIndex'
import { LEVELS, findChapter } from '../../src/content/chaptersIndex'
import type { Classe } from '../../src/lib/carnet'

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

const site4 = LEVELS.find((l) => l.slug === '4e')!.chapters.map((c) => c.slug)
const c = (slug: string) => findChapter('4e', slug)!
const RANGE = ['geometrie-dans-espace', 'calcul-vectoriel', 'fonction-second-degre']
const prof: OrdreChapitres = { niveaux: { '4e': RANGE }, numeroter: true }

/* ------------------------------------------------------------- règle « quel ordre s'applique » */
eg(ordreQuiSApplique({ etat: 'sans-compte', ordre: null }, null), { ordre: null, source: null }, 'visiteur sans code : ordre du site')
const classe = { niveau: '5e-4h', chapitres: ['suites', 'trigonometrie'], numeroter: true }
eg(ordreQuiSApplique({ etat: 'sans-compte', ordre: null }, classe).source, 'classe', 'élève avec code : ordre de la classe')
eg(ordreQuiSApplique({ etat: 'active', ordre: prof }, classe).source, 'professeur', 'professeur connecté avec un ordre : le sien, même avec un code gardé')
eg(ordreQuiSApplique({ etat: 'active', ordre: null }, classe).source, 'classe', 'professeur sans ordre : celui de la classe s’il y en a une')
eg(ordreQuiSApplique({ etat: 'chargement', ordre: null }, null).source, null, 'lecture en cours, sans code : site')
eg(ordreQuiSApplique({ etat: 'absente', ordre: null }, null).source, null, '0011 absente : site')

/* ------------------------------------------------------------- ordre partiel, slug inconnu, autre année */
const ranges = chapitresDuSite('4e', prof).map((x) => x.slug)
eg(ranges.slice(0, 3), RANGE, 'rangés d’abord, dans l’ordre du professeur')
eg(ranges.slice(3), site4.filter((s) => !RANGE.includes(s)), 'absents du rangement à la fin, dans l’ordre du site')
eg(chapitresDuSite('4e', { niveaux: { '4e': ['inconnu', 'calcul-vectoriel'] }, numeroter: true }).map((x) => x.slug)[0], 'calcul-vectoriel', 'slug inconnu ignoré')
eg(chapitresDuSite('5e-4h', prof).map((x) => x.slug), LEVELS[1].chapters.map((x) => x.slug), 'autre année : ordre du site')
eg(numeroDuSite(c('calcul-vectoriel'), prof), 2, 'numéro du professeur (2)')
eg(numeroDuSite(c('statistique-descriptive'), prof), 6, 'chapitre absent du rangement : numéroté à la suite (6 : après les 3 rangés et 2 absents qui le précèdent sur le site)')
eg(numeroDuSite(LEVELS[1].chapters[2], prof), LEVELS[1].chapters[2].chapterNumber, 'autre année : numéro du site')
eg(numeroDuSite(c('calcul-vectoriel'), null), c('calcul-vectoriel').chapterNumber, 'sans ordre : numéro du site')
eg(rangDuSite('4e', 'fonction-second-degre', prof), 2, 'rang pour trier')
eg(rangDuSite('4e', 'fonction-second-degre', null), 0, 'rang du site')

/* ------------------------------------------------------------- « ne pas numéroter » */
const sansNum: OrdreChapitres = { niveaux: { '4e': RANGE }, numeroter: false }
eg(numeroDuSite(c('calcul-vectoriel'), sansNum), null, 'ne pas numéroter : titre seul sur le site')
eg(chapitresDuSite('4e', sansNum).map((x) => x.slug).slice(0, 3), RANGE, 'ne pas numéroter : l’ordre reste')
eg(numeroDuSite(LEVELS[1].chapters[0], sansNum), LEVELS[1].chapters[0].chapterNumber, 'ne pas numéroter, année non rangée : numéro du site')
eg(numeroDuSite(c('calcul-vectoriel'), { niveaux: {}, numeroter: false }), c('calcul-vectoriel').chapterNumber, 'aucune année rangée : numéro du site')

/* ------------------------------------------------------------- lecture tolérante de l'ordre publié */
eg(lireOrdrePublie({ niveau: '4e', chapitres: RANGE, numeroter: true }), { niveau: '4e', chapitres: RANGE, numeroter: true }, 'ordre valide lu')
eg(lireOrdrePublie({ niveau: '4e', chapitres: RANGE }), { niveau: '4e', chapitres: RANGE, numeroter: true }, 'numeroter absent : numéroté')
eg(lireOrdrePublie({ niveau: '4e', chapitres: RANGE, numeroter: false })!.numeroter, false, 'numeroter faux gardé')
for (const [nom, x] of [
  ['null', null],
  ['tableau', ['4e']],
  ['niveau absent', { chapitres: RANGE }],
  ['niveau majuscule', { niveau: '4E', chapitres: RANGE }],
  ['liste vide', { niveau: '4e', chapitres: [] }],
  ['41 chapitres', { niveau: '4e', chapitres: Array.from({ length: 41 }, (_, i) => `c${i}`) }],
  ['doublon', { niveau: '4e', chapitres: ['a', 'a'] }],
  ['slug mal formé', { niveau: '4e', chapitres: ['Calcul vectoriel'] }],
  ['slug nombre', { niveau: '4e', chapitres: [3] }],
] as const)
  eg(lireOrdrePublie(x), null, `ordre publié refusé : ${nom}`)
const lu = lireReponsePageClasse({ statut: 'ok', classe: '4e B', mis_a_jour: null, ordre: { niveau: '4e', chapitres: RANGE, numeroter: true } })
v(lu?.statut === 'ok' && lu.page.ordre?.chapitres[0] === 'geometrie-dans-espace', 'lire_page_classe : ordre lu')
const sans = lireReponsePageClasse({ statut: 'ok', classe: '4e B', mis_a_jour: null })
v(sans?.statut === 'ok' && sans.page.ordre === null, 'sans 0022 (pas de clé) : ordre null')
const abime = lireReponsePageClasse({ statut: 'ok', classe: '4e B', mis_a_jour: null, ordre: 'n’importe quoi' })
v(abime?.statut === 'ok' && abime.page.ordre === null, 'ordre abîmé : null, le reste de la page lu')
eg(chapitresDuSite('4e', ordreDepuisPublie({ niveau: '4e', chapitres: ['retire-du-site', 'calcul-vectoriel'], numeroter: true }))[0].slug, 'calcul-vectoriel', 'ordre publié : chapitre retiré du site ignoré')

/* ------------------------------------------------------------- mémoire de l'appareil (élève) */
const CODE = 'K7QM4X'
garderCode(CODE)
let evenements = 0
window.addEventListener('classe:ordre-modifie', () => evenements++)
const page = lu!.statut === 'ok' ? lu!.page : null!
garderPage(CODE, page, new Date('2026-12-11T08:00:00Z'))
eg(lireOrdreClasseGarde(), { niveau: '4e', chapitres: RANGE, numeroter: true }, 'ordre gardé avec le code')
v(evenements === 1, 'événement émis à la réception')
eg(lirePageGardee(CODE)?.page.ordre?.chapitres, RANGE, 'dernière version gardée avec son ordre (hors ligne)')
eg(ordreDuSite().source, 'classe', 'site : ordre de la classe appliqué')
eg(numeroDuSite(c('geometrie-dans-espace'), ordreDuSite().ordre), 1, 'site : géométrie dans l’espace = chapitre 1 pour l’élève')
eg(numeroDuSite(LEVELS[3].chapters[1], ordreDuSite().ordre), LEVELS[3].chapters[1].chapterNumber, 'site : autre année inchangée pour l’élève')
eg(numeroAffiche(c('geometrie-dans-espace')), null, 'documents : jamais le numéro de la classe (ordre du professeur connecté seulement)')
garderPage(CODE, page, new Date())
v(evenements === 1, 'même ordre reçu : rien de réécrit')
garderPage(CODE, sans!.statut === 'ok' ? sans!.page : null!, new Date())
eg(localStorage.getItem(CLE_ORDRE_CLASSE), null, 'page reçue sans ordre : ordre oublié')
eg(ordreDuSite().source, null, 'site : retour à l’ordre du site')
garderOrdreClasse(CODE, { niveau: '4e', chapitres: RANGE, numeroter: false })
eg(ordreDuSite().ordre?.numeroter, false, 'ne pas numéroter reçu de la classe')
eg(numeroDuSite(c('calcul-vectoriel'), ordreDuSite().ordre), null, 'élève : titres seuls')
garderCode('ABCDEF')
window.dispatchEvent(new Event('classe:ordre-modifie'))
eg(lireOrdreClasseGarde(), null, 'ordre gardé pour un AUTRE code : ignoré')
eg(ordreDuSite().source, null, 'autre code : site')
garderCode(CODE)
window.dispatchEvent(new Event('classe:ordre-modifie'))
eg(ordreDuSite().source, 'classe', 'code d’origine : ordre revenu')
localStorage.setItem(CLE_ORDRE_CLASSE, '{pas du json')
window.dispatchEvent(new Event('classe:ordre-modifie'))
eg(ordreDuSite().source, null, 'stockage abîmé : site, aucune erreur')
garderOrdreClasse(CODE, { niveau: '4e', chapitres: RANGE, numeroter: true })
oublierClasse()
eg([localStorage.getItem('classe:code'), localStorage.getItem(CLE_ORDRE_CLASSE)], [null, null], '« Quitter cette classe » : code et ordre oubliés')
eg(ordreDuSite().source, null, 'après oubli : site')

/* ------------------------------------------------------------- professeur connecté */
garderCode(CODE)
garderOrdreClasse(CODE, { niveau: '5e-4h', chapitres: ['suites'], numeroter: true })
definirEtatOrdreChapitres({ etat: 'active', ordre: prof })
eg(ordreDuSite().source, 'professeur', 'professeur connecté : son ordre l’emporte')
eg(numeroDuSite(LEVELS[1].chapters.find((x) => x.slug === 'suites')!, ordreDuSite().ordre), LEVELS[1].chapters.find((x) => x.slug === 'suites')!.chapterNumber, 'professeur sans rangement de 5e : numéro du site en 5e')
const s1 = ordreDuSite()
definirEtatOrdreChapitres({ etat: 'active', ordre: { niveaux: { '4e': [...RANGE] }, numeroter: true } })
v(ordreDuSite() === s1, 'même ordre relu : même instantané (pas de rendu inutile)')
definirEtatOrdreChapitres({ etat: 'sans-compte', ordre: null })
eg(ordreDuSite().source, 'classe', 'déconnexion : ordre de la classe')
oublierClasse()

/* ------------------------------------------------------------- copie publiée par le carnet */
const classe4: Classe = { id: 'c1', ecole_id: 'e1', nom: '4e B', niveau: '4e', cree_le: '2026-09-01' }
const base = { classe: classe4, seances: [], evenements: [], grilles: [], format: 'numero' as const, aujourdhui: '2026-12-11', avecHeure: false }
definirEtatOrdreChapitres({ etat: 'active', ordre: prof })
const contenu = construireContenuPage(base)
eg(contenu.ordre, { niveau: '4e', chapitres: chapitresDuSite('4e', prof).map((x) => x.slug), numeroter: true }, 'copie : ordre COMPLET de l’année (absents à la fin)')
eg(construireContenuPage({ ...base, classe: { ...classe4, niveau: '5e-4h' } }).ordre, undefined, 'classe d’une année non rangée : pas d’ordre')
eg(construireContenuPage({ ...base, classe: { ...classe4, niveau: null } }).ordre, undefined, 'classe sans niveau : pas d’ordre')
definirEtatOrdreChapitres({ etat: 'active', ordre: sansNum })
eg(construireContenuPage(base).ordre?.numeroter, false, 'copie : « ne pas numéroter » publié')
definirEtatOrdreChapitres({ etat: 'active', ordre: null })
eg(construireContenuPage(base).ordre, undefined, 'professeur sans ordre : pas d’ordre publié')
eg(Object.keys(construireContenuPage(base)).sort(), ['devoirs', 'interros', 'seances', 'v'], 'sans ordre : mêmes clés qu’avant (0010)')
eg(ordrePublie('4e', prof)?.chapitres.length, site4.length, 'ordrePublie : toute l’année')

/* ------------------------------------------------------------- publication sans 0022 (repli) */
definirEtatOrdreChapitres({ etat: 'active', ordre: prof })
const avecOrdre = construireContenuPage(base)
const envois: unknown[] = []
const fauxClient = (refuserOrdre: boolean) =>
  ({
    from: () => {
      let valeur: { contenu: Record<string, unknown> }
      const r = {
        update: (x: { contenu: Record<string, unknown> }) => ((valeur = x), r),
        eq: () => r,
        select: () => r,
        maybeSingle: async () => {
          envois.push(valeur.contenu)
          if (refuserOrdre && 'ordre' in valeur.contenu) return { data: null, error: { code: '23514', message: 'new row for relation "pages_classe" violates check constraint "pages_classe_contenu_valide"' } }
          return { data: { publie_le: '2026-12-11T09:00:00Z' }, error: null }
        },
      }
      return r
    },
  }) as never
const r1 = await publierContenu(fauxClient(false), 'c1', avecOrdre)
v('ordre' in r1.contenu && envois.length === 1, 'avec 0022 : publié avec l’ordre, une requête')
envois.length = 0
const r2 = await publierContenu(fauxClient(true), 'c1', avecOrdre)
v(envois.length === 2 && 'ordre' in (envois[0] as object) && !('ordre' in (envois[1] as object)), 'sans 0022 : refus 23514 puis republiée SANS l’ordre')
v(!('ordre' in r2.contenu) && r2.publieLe === '2026-12-11T09:00:00Z', 'sans 0022 : publication réussie (jamais un échec)')
v(ordrePageRefuse(), 'refus retenu pour la visite')
envois.length = 0
await publierContenu(fauxClient(true), 'c1', avecOrdre)
v(envois.length === 1 && !('ordre' in (envois[0] as object)), 'ensuite : directement sans l’ordre (une seule requête)')
eg(Object.keys(contenuAPublier(avecOrdre)).sort(), ['devoirs', 'interros', 'seances', 'v'], 'copie comparée sans l’ordre (pas de republication en boucle)')

/* ------------------------------------------------------------- recherche */
const res = chercher('vectoriel', '4e', prof).resultats.find((x) => x.entree.type === 'chapitre')
eg(res?.contexte, 'Chapitre 2 · 4e', 'recherche : numéro du professeur')
eg(chercher('vectoriel', '4e', null).resultats.find((x) => x.entree.type === 'chapitre')?.contexte, `Chapitre ${c('calcul-vectoriel').chapterNumber} · 4e`, 'recherche : numéro du site sans ordre')
eg(chercher('vectoriel', '4e', sansNum).resultats.find((x) => x.entree.type === 'chapitre')?.contexte, 'Chapitre · 4e', 'recherche : ne pas numéroter')
const fonctions = chercher('fonction', '4e', prof).resultats.filter((x) => x.entree.type === 'chapitre' && x.entree.levelSlug === '4e').map((x) => x.entree.chapitreSlug)
v(fonctions.length > 0, `recherche : chapitres trouvés (${fonctions.join(', ')})`)

console.log(`${ok} vérifications, ${ko} échec(s)`)
if (ko) process.exitCode = 1
