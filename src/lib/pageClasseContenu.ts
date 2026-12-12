/**
 * Page de classe à code — construction de la COPIE publiée (carnet du professeur ; logique PURE).
 *
 * Ce qui est publié pour UNE classe (jamais une autre), d'après ses séances et l'agenda (0006 / 0007) :
 * - prochaines interros (événements « Interrogation » de la classe à partir d'aujourd'hui, 3 au plus) :
 *   date, heure (si publiée), chapitre, étapes évaluées (parties de la séance qui l'a annoncée) avec une
 *   précision — sous-parties vues par la classe, ou « sans … » si certaines ne l'ont pas été —, et les
 *   générateurs « Pour t'entraîner » (retenus dans l'annonce, sinon ceux des étapes) ;
 * - devoirs à rendre (date de remise à partir d'aujourd'hui ; sans date : donnés ces 7 derniers jours),
 *   texte du devoir tel qu'écrit par le professeur et exercices en ligne joints ;
 * - les séances jusqu'à aujourd'hui : date, heure (si publiée), chapitre, étapes vues ; depuis le 09/12/2026 TOUTES
 *   celles de l'année scolaire en cours (rentrée FWB → aujourd'hui, les 3 dernières toujours), 250 au plus, plus
 *   récentes d'abord — la page des élèves en montre 3 dans « Mes dernières séances », puis « Voir les séances
 *   précédentes » ; « Le chapitre en cours » s'en sert aussi. Mesuré : ≈ 150 séances d'une année ≈ 60 Ko (voir
 *   `scripts/verif-projection/annotations-classe.test.ts`).
 * JAMAIS : la remarque de séance, l'objectif ou les compétences, l'école, le nom du professeur (ajouté
 * par la base seulement si l'interrupteur est coché), les autres classes, les événements autres que
 * les interros (sorties, absences…).
 */
import { findChapter } from '../content/chaptersIndex'
import { titreCourtChapitre } from '../entrainement/export/examen'
import { generateursChapitre, jourSemaine, numeroHeureTexte, plageTexte, structureChapitre, texteBrut, unitesCouvertes, unitesSection, type Classe, type FormatHoraire, type PartieSection, type Seance } from './carnet'
import { aUnDevoir } from './carnetDevoirs'
import type { Evenement } from './agendaEvenements'
import { heureDe, journee, plage, type GrilleHoraire } from './horaire'
import { rentreeDe } from './carnetAgenda'
import { MAX_SEANCES_PUBLIEES, TAILLE_MAX_CONTENU, rognerContenu, type ChapitrePublie, type ContenuPageClasse, type DevoirPublie, type EtapePubliee, type GenerateurPublie, type InterroPubliee, type SeancePubliee } from './pageClasse'
import { contenuEnregistre, typeDeNom, type ContenuEval } from './evaluationAnnoncee'
import { libelleChapitre, ordreCourant, ordrePublie } from './ordreChapitres'
import { pointsPublies } from './ordrePoints'

export const MAX_INTERROS = 3
export const MAX_DEVOIRS = 6
export const MAX_SEANCES = 3
const JOURS_DEVOIR_SANS_DATE = 7

export interface DonneesPublication {
  classe: Classe
  /** Toutes les séances du professeur (seules celles de la classe sont lues). */
  seances: Seance[]
  /** Événements de l'agenda (vide sans 0006). */
  evenements: Evenement[]
  grilles: GrilleHoraire[]
  format: FormatHoraire
  /** `AAAA-MM-JJ`. */
  aujourdhui: string
  /** Heure publiée (interrupteur « Heure de la séance ») : sinon aucune heure n'est même envoyée. */
  avecHeure: boolean
}

function ajouterJours(iso: string, n: number): string {
  const [a, m, j] = iso.split('-').map(Number)
  const d = new Date(Date.UTC(a, m - 1, j + n))
  return d.toISOString().slice(0, 10)
}

/** Titre publié : « Chapitre 3 — Suites » (numéro du professeur s'il a rangé ses chapitres et numérote
 * ses documents) ou « Suites » — jamais le numéro du site (« Mon ordre des chapitres »). */
export function titreChapitre(niveau: string, slug: string): string {
  const c = findChapter(niveau, slug)
  return c ? libelleChapitre(c, ordreCourant(), { titre: titreCourtChapitre(c.slug, c.title) }) : ''
}

/** Titre publié d'un chapitre d'évaluation : titre complet (« Fonctions exponentielles »), numéro du professeur
 * s'il numérote ses documents — jamais le numéro du site. */
function titreChapitreLong(niveau: string, slug: string): string {
  const c = findChapter(niveau, slug)
  return c ? libelleChapitre(c, ordreCourant(), { titre: texteBrut(c.title) }) : ''
}

/** Heure d'une interro : « 2e heure » (réglage « numéro ») ou « 09h35 → 10h25 » (réglage « plage »,
 * calculée sur la grille de l'école de la classe ; repli sur le numéro). */
export function heureInterro(e: Pick<Evenement, 'du' | 'journee_entiere' | 'heure_debut' | 'heure_fin'>, classe: Pick<Classe, 'ecole_id'>, grilles: GrilleHoraire[], format: FormatHoraire): string | null {
  if (e.journee_entiere || e.heure_debut === null) return null
  const fin = e.heure_fin !== null && e.heure_fin > e.heure_debut ? e.heure_fin : null
  if (format === 'plage') {
    const g = grilles.find((x) => x.ecole_id === classe.ecole_id)
    if (g) {
      const j = journee(g, jourSemaine(e.du))
      const a = heureDe(j, e.heure_debut)
      const b = heureDe(j, fin ?? e.heure_debut)
      if (a && b) return plage(a.debut, b.fin)
    }
  }
  return numeroHeureTexte(e.heure_debut, fin)
}

/** Heure d'une séance pour l'élève : même règle (jamais « H2 », vocabulaire du carnet). */
export function heureSeance(s: Pick<Seance, 'heure_debut' | 'heure_fin' | 'numero_heure' | 'numero_heure_fin'>, format: FormatHoraire): string | null {
  const numero = s.numero_heure !== null && s.numero_heure !== undefined ? numeroHeureTexte(s.numero_heure, s.numero_heure_fin) : null
  const p = plageTexte(s.heure_debut, s.heure_fin)
  return format === 'numero' ? (numero ?? p) : (p ?? numero)
}

/** Étapes évaluées avec leur précision, d'après ce que la CLASSE a vu dans ce chapitre jusqu'à la date
 * de l'interro (une étape jamais cochée dans une séance : pas de précision non plus). */
export function etapesEvaluees(sections: PartieSection[], vues: Set<string>): EtapePubliee[] {
  return sections.map((s) => {
    const titres = s.sousParties
    let precision = ''
    if (titres.length > 0) {
      const vuesIci = titres.filter((p) => vues.has(p.id))
      const manquent = titres.filter((p) => !vues.has(p.id))
      // Étape vue en entier : pas de précision (une longue liste de sous-titres gênerait la lecture).
      // Vue en partie : la liste la plus courte — « seulement : … » ou « sans : … ».
      if (vuesIci.length > 0 && manquent.length > 0) {
        precision = vuesIci.length <= manquent.length ? `seulement : ${vuesIci.map((p) => minuscule(p.titre)).join(' ; ')}` : `sans : ${manquent.map((p) => minuscule(p.titre)).join(' ; ')}`
      }
    }
    return { id: s.id, numero: s.numero, titre: s.titre, precision: precision.slice(0, 400) }
  })
}

/** Minuscule initiale (sauf sigle ou formule en tête) : « Raison q » → « raison q ». */
function minuscule(t: string): string {
  if (/^\$|^[A-Z]{2}/.test(t)) return t
  return t.charAt(0).toLowerCase() + t.slice(1)
}

function generateursPublies(niveau: string, chapitre: string, ids: string[]): GenerateurPublie[] {
  const c = findChapter(niveau, chapitre)
  const tous = c ? generateursChapitre(c) : []
  return ids.slice(0, 12).map((id) => ({ id, titre: texteBrut(tous.find((g) => g.id === id)?.titre ?? id) }))
}

/** Interro publiée d'après l'événement et sa séance d'annonce (chapitres, points, exercices, compétences, nom) —
 * aussi l'APERÇU « Ce que verront tes élèves » de l'écran d'annonce et de la fiche (même fonction : même bloc). */
export function interroPubliee(
  e: Pick<Evenement, 'id' | 'du' | 'journee_entiere' | 'heure_debut' | 'heure_fin' | 'intitule' | 'chapitre'>,
  contenu: ContenuEval,
  o: { classe: Pick<Classe, 'ecole_id'>; seancesClasse: Pick<Seance, 'niveau' | 'chapitre' | 'parties' | 'date_seance'>[]; grilles: GrilleHoraire[]; format: FormatHoraire; avecHeure: boolean },
): InterroPubliee {
  const chapitres: ChapitrePublie[] = contenu.chapitres.map((ch) => {
    const c = findChapter(ch.niveau, ch.slug)
    const structure = c ? structureChapitre(c) : []
    const vues = unitesCouvertes(
      o.seancesClasse.filter((s) => s.niveau === ch.niveau && s.chapitre === ch.slug && s.date_seance <= e.du).flatMap((s) => s.parties),
      structure,
    )
    const precisions = etapesEvaluees(structure.filter((s) => ch.points.some((p) => p.id === s.id)), vues)
    return {
      niveau: ch.niveau,
      chapitre: ch.slug,
      titre: titreChapitreLong(ch.niveau, ch.slug),
      points: ch.points.map((p) => ({
        id: p.id,
        numero: p.numero,
        titre: p.titre,
        precision: precisions.find((x) => x.id === p.id)?.precision ?? '',
        exercices: p.exercices.slice(0, 20).map((x) => ({ id: x.id, titre: x.titre, competence: x.competence })),
      })),
      connaitre: ch.connaitre ? (ch.quiz ? [ch.quiz] : []) : null,
    }
  })
  const premier = chapitres[0]
  const heure = o.avecHeure ? heureInterro(e, o.classe, o.grilles, o.format) : null
  return {
    date: e.du,
    ...(heure ? { heure } : {}),
    type: typeDeNom(contenu.nom) === 'bilan' ? 'bilan' : 'interro',
    titre: premier?.titre ?? '',
    niveau: premier?.niveau ?? '',
    chapitre: premier?.chapitre ?? '',
    etapes: premier ? premier.points.map(({ id, numero, titre, precision }) => ({ id, numero, titre, precision })) : [],
    generateurs: chapitres.flatMap((c) => c.points.flatMap((p) => p.exercices)).slice(0, 40),
    ...(e.id ? { id: e.id } : {}),
    nom: contenu.nom,
    competences: contenu.competences,
    chapitres,
  }
}

function interrosPubliees(d: DonneesPublication, seancesClasse: Seance[]): InterroPubliee[] {
  return d.evenements
    .filter((e) => e.type === 'interrogation' && e.classe_id === d.classe.id && e.du >= d.aujourdhui)
    .sort((a, b) => (a.du < b.du ? -1 : a.du > b.du ? 1 : (a.heure_debut ?? -1) - (b.heure_debut ?? -1)))
    .slice(0, MAX_INTERROS)
    .map((e) => {
      const annonce = seancesClasse.find((s) => s.evaluation_evenement === e.id)
      return interroPubliee(e, contenuEnregistre(e, annonce), { classe: d.classe, seancesClasse, grilles: d.grilles, format: d.format, avecHeure: d.avecHeure })
    })
}

function devoirsPublies(d: DonneesPublication, seancesClasse: Seance[]): DevoirPublie[] {
  const depuis = ajouterJours(d.aujourdhui, -JOURS_DEVOIR_SANS_DATE)
  return seancesClasse
    .filter((s) => aUnDevoir(s) && (s.devoir_pour ? s.devoir_pour >= d.aujourdhui : s.date_seance >= depuis && s.date_seance <= d.aujourdhui))
    .sort((a, b) => {
      const pa = a.devoir_pour ?? '9999'
      const pb = b.devoir_pour ?? '9999'
      return pa < pb ? -1 : pa > pb ? 1 : a.date_seance < b.date_seance ? -1 : 1
    })
    .slice(0, MAX_DEVOIRS)
    .map((s) => ({
      pour: s.devoir_pour ?? null,
      donne_le: s.date_seance,
      texte: s.devoir.trim(),
      niveau: s.niveau,
      chapitre: s.chapitre,
      generateurs: generateursPublies(s.niveau, s.chapitre, s.devoir_generateurs ?? []),
    }))
}

function seancesPubliees(d: DonneesPublication, seancesClasse: Seance[]): SeancePubliee[] {
  const triees = seancesClasse
    // Une séance sans matière vue (annonce d'une évaluation ou d'un devoir faite hors cours, « Annoncer une
    // évaluation ») n'a rien à montrer parmi les dernières séances.
    .filter((s) => s.date_seance <= d.aujourdhui && (s.parties.length > 0 || s.generateurs.length > 0))
    .sort((a, b) => (a.date_seance > b.date_seance ? -1 : a.date_seance < b.date_seance ? 1 : (b.numero_heure ?? 0) - (a.numero_heure ?? 0) || (a.cree_le > b.cree_le ? -1 : 1)))
  // Les 3 dernières, puis les séances antérieures du chapitre en cours (chapitre de la dernière séance).
  // Toute l'année scolaire en cours (09/12/2026, « Voir les séances précédentes ») ; les 3 dernières toujours, même
  // d'avant la rentrée (une page ouverte en septembre montre encore le dernier cours de juin).
  const rentree = rentreeDe(d.aujourdhui)
  return triees
    .filter((s, i) => i < MAX_SEANCES || s.date_seance >= rentree)
    .slice(0, MAX_SEANCES_PUBLIEES)
    .map((s) => {
      const contenu = findChapter(s.niveau, s.chapitre)
      const structure = contenu ? structureChapitre(contenu) : []
      const couvertes = unitesCouvertes(s.parties, structure)
      const etapes: EtapePubliee[] = structure
        .filter((sec) => unitesSection(sec).some((u) => couvertes.has(u)))
        .map((sec) => {
          const toutes = unitesSection(sec).every((u) => couvertes.has(u))
          const sous = toutes ? [] : sec.sousParties.filter((p) => couvertes.has(p.id)).map((p) => minuscule(p.titre))
          return { id: sec.id, numero: sec.numero, titre: sec.titre, precision: sous.join(', ').slice(0, 400) }
        })
      const heure = d.avecHeure ? heureSeance(s, d.format) : null
      return { date: s.date_seance, ...(heure ? { heure } : {}), niveau: contenu ? s.niveau : '', chapitre: contenu ? s.chapitre : '', titre: contenu ? titreChapitre(s.niveau, s.chapitre) : '', etapes }
    })
}

/** La copie à publier pour la classe (toujours les trois rubriques : la base retire celles qui ne
 * sont pas cochées, et l'heure si elle ne l'est pas — ici aussi, par prudence). */
export function construireContenuPage(d: DonneesPublication): ContenuPageClasse {
  const seancesClasse = d.seances.filter((s) => s.classe_id === d.classe.id)
  // « Mon ordre des chapitres » de l'année de la classe (0022, 11/12/2026) : l'élève qui a le code voit le site dans cet ordre.
  const ordre = ordrePublie(d.classe.niveau)
  // « Mon ordre des points » des chapitres de cette année (0023, 12/12/2026) : ordre et points masqués, pour l'élève qui a le code.
  const points = pointsPublies(d.classe.niveau)
  const contenu: ContenuPageClasse = {
    v: 1,
    interros: interrosPubliees(d, seancesClasse),
    devoirs: devoirsPublies(d, seancesClasse),
    seances: seancesPubliees(d, seancesClasse),
    ...(ordre ? { ordre } : {}),
    ...(points ? { points } : {}),
  }
  // Garde-fou de taille (0010 : 64 Ko) : seules les séances antérieures du chapitre en cours peuvent partir.
  return rognerContenu(contenu, TAILLE_MAX_CONTENU, MAX_SEANCES)
}

/** JSON à clés triées (Postgres range les clés d'un jsonb à sa façon : l'ordre ne doit pas compter). */
function jsonStable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(jsonStable).join(',')}]`
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${jsonStable(o[k])}`).join(',')}}`
  }
  return JSON.stringify(v ?? null)
}

/** Même contenu ? (comparaison stable : évite de republier à chaque ouverture du carnet). */
export function memeContenu(a: unknown, b: unknown): boolean {
  return jsonStable(a ?? {}) === jsonStable(b ?? {})
}
