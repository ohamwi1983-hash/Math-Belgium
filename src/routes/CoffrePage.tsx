import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ClavierReact, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import '../components/carnet/carnet.css'
import { MenuActions } from '../components/carnet/MenuActions'
import { copierTexte } from '../components/carnet/outilsCarnet'
import { Champ } from '../components/compte/Champ'
import { BandeauEspace } from '../components/compte/BandeauEspace'
import { MenuEspace } from '../components/compte/MenuEspace'
import { ProjectionsAnnotees } from '../components/compte/ProjectionsAnnotees'
import { QuestionsFigeesBloc, type EtatTableFigees } from '../components/compte/QuestionsFigeesBloc'
import { VersionsDocument } from '../components/compte/VersionsDocument'
import { lireRattachement, titreRattrapage } from '../lib/documentConception'
import { ajouterVersion, listerClassesCoffre, type ClasseCoffre } from '../lib/documentConceptionDonnees'
import { nomAvecNumero, numeroDuDocument, prochainNumero, type SeparateurNom } from '../lib/nomDocument'
import { useFormatNomDocuments } from '../lib/formatNomCompte'
import { EnTeteCompte, PageCompte, PageReservee } from '../components/compte/PageReservee'
import '../components/compte/profil.css'
import '../components/compte/coffre.css'
import { cartoucheEffectif, type CartoucheEcole } from '../entrainement/export/cartouche'
import type { SupabaseClient } from '@supabase/supabase-js'
import { copierFigees, listerDatesFigees } from '../lib/coffreFigees'
import { ecolesAvecLogo, useLogosEcoles } from '../lib/logoEcole'
import {
  chapitresTexte,
  classesDesDocuments,
  cleClasseDocument,
  compteType,
  correspondRecherche,
  dateCourte,
  dateLongue,
  datesTexte,
  liensRemediation,
  NOMS_PROCESSUS,
  nombreTexte,
  ORDRE_TYPES,
  parDateDecroissante,
  pluriel,
  rangerParChapitre,
  rangNiveau,
  resumerPlan,
  texteRecherche,
  lireTriCoffre,
  SANS_CLASSE,
  trierCoffre,
  TRIS_COFFRE,
  TYPES,
  libelleNiveau,
  type ResumePlan,
  type TriCoffre,
} from '../lib/coffreResume'
import { estConnecteActif, useCompte } from '../lib/compteContexte'
import { dupliquerPlan, enregistrerPlanCoffre, importerPlansLocaux, listerPlans, renommerPlan, supprimerPlanCoffre, type PlanCoffre } from '../lib/compteDonnees'
import { cartoucheDepuisCompte, ecoleParDefaut, erreurTitrePlan, messageErreur, plansLocauxAImporter, routeDuPlan, type PlanLocal, type TypePlan } from '../lib/compteValidation'
import { arreterPartage, creerPartage, etatPartage, listerPartages, partageDuPlan, PartagesAbsents, texteAjouts, urlPartage, type PartagePlan } from '../lib/partages'

const CLE_ENREGISTREES = 'math-belgium-evaluations-enregistrees'
/** 0009 pas appliquée : texte du bouton « Partager » (décision du 25/11/2026). */
const MESSAGE_0009 =
  'Appliquez la migration 0009 pour partager : dans Supabase, SQL Editor → New query → collez tout le fichier supabase/migrations/0009_partages_plans.sql → Run. Vos documents restent utilisables en attendant.'
/** Tri choisi (17/12/2026 : « récents », « anciens », « nom », « nom-inverse », « chapitre » — clé d'avant gardée : un
 * « chapitre » déjà mémorisé reste valable). */
const CLE_RANGEMENT = 'math-belgium-coffre-ranger'

type Rangement = TriCoffre

/** Enregistrements du navigateur (même lecture que `evaluationLocal.ts::lirePlansEnregistres`,
 * recopiée ici pour ne pas charger tout le pipeline d'export sur cette page). */
function lirePlansLocaux(): PlanLocal[] {
  try {
    const brut = localStorage.getItem(CLE_ENREGISTREES)
    const liste = brut ? (JSON.parse(brut) as PlanLocal[]) : []
    return Array.isArray(liste) ? liste.filter((p) => p?.plan?.version === 1) : []
  } catch {
    return []
  }
}

/** « Trier par » mémorisé par appareil (commodité ; rien d'important n'en dépend). */
function lireRangement(): Rangement {
  try {
    return lireTriCoffre(localStorage.getItem(CLE_RANGEMENT))
  } catch {
    return 'recents'
  }
}

function useTelephone(): boolean {
  const requete = '(max-width: 759px)'
  const [etroit, setEtroit] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(requete).matches)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const m = window.matchMedia(requete)
    const suivre = () => setEtroit(m.matches)
    suivre()
    m.addEventListener('change', suivre)
    return () => m.removeEventListener('change', suivre)
  }, [])
  return etroit
}

/**
 * `/coffre` — refonte du 21/11/2026 (proposition B « Liste et fiche détaillée », maquettes
 * `BListe` / `Telephone`, plus « Ranger par : récents / chapitre ») : menu « Mon espace »
 * (`MenuEspace`), bandeau sombre (comptes par type), import des enregistrements du navigateur,
 * filtres (type, niveau, recherche sans accents), liste compacte et fiche de l'enregistrement choisi
 * (`?id=`) : miniature, étiquettes, contenu lu dans le plan stocké (questions, points, processus),
 * remédiation ↔ évaluation d'origine, Ouvrir dans le panneau / Renommer / Dupliquer / Supprimer
 * (confirmation dans la page). Téléphone : la fiche est un tiroir en bas d'écran.
 */
export function CoffrePage() {
  return (
    <PageCompte titre="Mes documents" large sansTete>
      <TeteDeRepli />
      <PageReservee>
        <Coffre />
      </PageReservee>
    </PageCompte>
  )
}

/** Titre habituel tant que la page n'est pas prête (le bandeau porte le `<h1>`). */
function TeteDeRepli() {
  const compte = useCompte()
  return estConnecteActif(compte) ? null : <EnTeteCompte titre="Mes documents" />
}

const classeType = (t: TypePlan) => `coffre-t-${t}`

function Coffre() {
  const compte = useCompte()
  const client = compte.client
  const id = useId()
  const telephone = useTelephone()
  const [params, setParams] = useSearchParams()
  const idUrl = params.get('id')
  const [plans, setPlans] = useState<PlanCoffre[] | null>(null)
  const [erreurChargement, setErreurChargement] = useState<string | null>(null)
  const [locaux] = useState(lirePlansLocaux)
  const [message, setMessage] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [filtreType, setFiltreType] = useState<TypePlan | null>(null)
  const [filtreNiveau, setFiltreNiveau] = useState<string | null>(null)
  /** Filtre « Classe » (17/12/2026) : clé `cleClasseDocument` (id de la classe du carnet, ou nom gardé), ou `SANS_CLASSE`. */
  const [filtreClasse, setFiltreClasse] = useState<string | null>(null)
  /** Classes du carnet, archivées comprises (nom actuel, « an passé ») ; une panne ou un carnet absent : [] (les noms
   * gardés dans les documents suffisent). */
  const [classesCarnet, setClassesCarnet] = useState<ClasseCoffre[]>([])
  // `?q=` (et `?niveau=`) : coffre ouvert depuis le carnet (« Choisir dans mon coffre »), filtré sur le
  // chapitre et le niveau de la séance.
  const [recherche, setRecherche] = useState(() => (params.get('q') ?? '').slice(0, 80))
  const [ranger, setRanger] = useState<Rangement>(lireRangement)
  const [renommage, setRenommage] = useState<{ id: string; titre: string; erreur: string | null } | null>(null)
  const [aSupprimer, setASupprimer] = useState<string | null>(null)
  const [tiroirOuvert, setTiroirOuvert] = useState(false)
  /** Liens de partage (0009) : `absent` = migration pas appliquée (le coffre marche comme avant). */
  const [partages, setPartages] = useState<PartagePlan[]>([])
  const [etatPartages, setEtatPartages] = useState<'chargement' | 'actif' | 'absent' | 'erreur'>('chargement')
  /** Bloc « Partager » d'un enregistrement : message (migration absente, erreur, lien copié…). */
  const [infoPartage, setInfoPartage] = useState<{ planId: string; texte: string; erreur?: boolean; repli?: boolean } | null>(null)
  const [aArreter, setAArreter] = useState<string | null>(null)
  /** Copie figée des questions (0019) : dates des copies par enregistrement ; `absent` = migration pas
   * appliquée (le coffre marche comme avant, la fiche le dit). Les données ne sont lues que pour la fiche. */
  const [datesFigees, setDatesFigees] = useState<Record<string, string>>({})
  const [etatFigees, setEtatFigees] = useState<EtatTableFigees>('chargement')
  const connecte = estConnecteActif(compte)
  const etatLogos = useLogosEcoles(connecte ? client : null, connecte ? compte.profil.id : null)
  // Format du nom des documents (17/12/2026) : séparateur des fichiers téléchargés depuis la fiche (copies figées).
  const formatNom = useFormatNomDocuments(connecte ? client : null, connecte ? compte.profil.id : null)
  /** Lien qui vient d'être créé : focus sur « Copier le lien » dès que le bloc est rendu. */
  const focusCopie = useRef(false)
  useEffect(() => {
    if (!focusCopie.current) return
    focusCopie.current = false
    requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>('[data-action="copier-lien"]')?.focus())
  }, [partages])
  /** Téléphone : focus à placer sur le titre du tiroir dès qu'il s'affiche (la navigation qui pose
   * `?id=` est une transition : le tiroir n'existe pas encore au moment du choix). */
  const focusTiroir = useRef(false)
  /** Ordinateur étroit (liste et fiche l'une sous l'autre) : amener la fiche à l'écran après un choix. */
  const defilerFiche = useRef(false)
  const racine = useRef<HTMLDivElement>(null)

  const recharger = useCallback(async () => {
    if (!client) return
    try {
      setPlans(await listerPlans(client))
      setErreurChargement(null)
    } catch (ex) {
      setErreurChargement(messageErreur(ex))
    }
  }, [client])

  useEffect(() => {
    void recharger()
  }, [recharger])

  const rechargerPartages = useCallback(async () => {
    if (!client) return
    try {
      const r = await listerPartages(client)
      if (r.actif) {
        setPartages(r.partages)
        setEtatPartages('actif')
      } else setEtatPartages('absent')
    } catch {
      // Une panne de lecture des partages ne bloque jamais le coffre : « Partager » réessaiera.
      setEtatPartages('erreur')
    }
  }, [client])

  useEffect(() => {
    void rechargerPartages()
  }, [rechargerPartages])

  const rechargerFigees = useCallback(async () => {
    if (!client) return
    try {
      const r = await listerDatesFigees(client)
      if (r.actif) {
        setDatesFigees(r.dates)
        setEtatFigees('actif')
      } else setEtatFigees('absent')
    } catch {
      // Une panne de lecture des copies figées ne bloque jamais le coffre.
      setEtatFigees('erreur')
    }
  }, [client])

  useEffect(() => {
    void rechargerFigees()
  }, [rechargerFigees])

  useEffect(() => {
    if (!client) return
    let actif = true
    listerClassesCoffre(client)
      .then((k) => actif && setClassesCarnet(k))
      .catch(() => undefined)
    return () => {
      actif = false
    }
  }, [client])

  // Filtres demandés par l'adresse (carnet) : appliqués une fois les plans lus, puis retirés de l'URL.
  // Le niveau n'est retenu que si le coffre en contient (sinon aucune pastille ne permettrait de l'ôter).
  const filtresUrl = useRef(params.get('niveau') !== null || params.get('q') !== null)
  useEffect(() => {
    if (!plans || !filtresUrl.current) return
    filtresUrl.current = false
    const niveau = params.get('niveau')
    if (niveau && plans.some((p) => p.contenu.levelSlug === niveau)) setFiltreNiveau(niveau)
    setParams(
      (prec) => {
        const p = new URLSearchParams(prec)
        p.delete('niveau')
        p.delete('q')
        return p
      },
      { replace: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois, à la première lecture des plans
  }, [plans])

  // `?voir=questions` (fiche d'une évaluation du carnet → « Imprimer ») : la section « Questions » de la fiche est
  // amenée à l'écran une fois les plans lus, puis le paramètre est retiré de l'adresse.
  const voirQuestions = useRef(params.get('voir') === 'questions')
  useEffect(() => {
    if (!plans || !voirQuestions.current) return
    voirQuestions.current = false
    setParams(
      (prec) => {
        const p = new URLSearchParams(prec)
        p.delete('voir')
        return p
      },
      { replace: true },
    )
    window.setTimeout(() => racine.current?.querySelector<HTMLElement>('.coffre-fiche [data-bloc="questions"]')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 300)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois, à la première lecture des plans
  }, [plans])

  const liens = useMemo(() => liensRemediation(plans ?? []), [plans])
  const resumes = useMemo(() => new Map((plans ?? []).map((p) => [p.id, resumerPlan(p.contenu, p.type)])), [plans])
  const textes = useMemo(() => new Map((plans ?? []).map((p) => [p.id, texteRecherche(p)])), [plans])
  const tous = useMemo(() => parDateDecroissante(plans ?? []), [plans])
  // Filtres combinés : niveau + recherche, puis classe, puis type ; chaque rangée de pastilles compte ce que les AUTRES
  // filtres laissent (comme avant pour le type).
  const base = useMemo(() => tous.filter((p) => (filtreNiveau === null || p.contenu.levelSlug === filtreNiveau) && correspondRecherche(textes.get(p.id) ?? '', recherche)), [tous, filtreNiveau, recherche, textes])
  const avantType = useMemo(() => base.filter((p) => filtreClasse === null || cleClasseDocument(p) === filtreClasse), [base, filtreClasse])
  const avantClasse = useMemo(() => base.filter((p) => filtreType === null || p.type === filtreType), [base, filtreType])
  const visibles = useMemo(() => trierCoffre(avantType.filter((p) => filtreType === null || p.type === filtreType), ranger), [avantType, filtreType, ranger])
  const classesDocs = useMemo(() => classesDesDocuments(tous, classesCarnet), [tous, classesCarnet])
  const choisi = visibles.find((p) => p.id === idUrl) ?? (telephone ? null : (visibles[0] ?? null))

  // Téléphone : un nouveau choix ouvre le tiroir réduit et y place le focus (titre).
  const idChoisi = choisi?.id ?? null
  useEffect(() => {
    if (!telephone || !idChoisi || !focusTiroir.current) return
    focusTiroir.current = false
    requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>('.coffre-tiroir [data-titre-fiche]')?.focus({ preventScroll: true }))
  }, [idChoisi, telephone])

  useEffect(() => {
    if (telephone || !idChoisi || !defilerFiche.current) return
    defilerFiche.current = false
    requestAnimationFrame(() => {
      const fiche = racine.current?.querySelector<HTMLElement>('.coffre-fiche')
      const liste = racine.current?.querySelector<HTMLElement>('.coffre-liste')
      if (!fiche || !liste) return
      const empilees = fiche.getBoundingClientRect().top > liste.getBoundingClientRect().top + 10
      if (empilees && fiche.getBoundingClientRect().top > window.innerHeight * 0.6) fiche.scrollIntoView({ block: 'start', behavior: 'smooth' })
    })
  }, [idChoisi, telephone])

  // Téléphone : Échap referme le tiroir (le renommage, la confirmation et le menu « … » gèrent
  // leur propre Échap et ne le laissent pas remonter).
  useEffect(() => {
    if (!telephone || !idChoisi) return
    const echap = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      fermerTiroir(idChoisi)
    }
    document.addEventListener('keydown', echap)
    return () => document.removeEventListener('keydown', echap)
  })

  if (!estConnecteActif(compte) || !client) return null

  function choisir(planId: string | null) {
    setParams(
      (prec) => {
        const p = new URLSearchParams(prec)
        if (planId) p.set('id', planId)
        else p.delete('id')
        return p
      },
      { replace: true },
    )
    if (planId !== idChoisi) {
      setRenommage(null)
      setASupprimer(null)
      setAArreter(null)
      setInfoPartage(null)
    }
    if (telephone && planId) {
      if (planId !== idChoisi) {
        setTiroirOuvert(false)
        focusTiroir.current = true
      }
    }
  }

  function fermerTiroir(planId: string) {
    choisir(null)
    setTiroirOuvert(false)
    requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>(`[data-plan="${CSS.escape(planId)}"]`)?.focus())
  }

  /** Sélectionne un enregistrement lié (« voir ») ; s'il est masqué par les filtres, ils sont effacés. */
  function voir(planId: string) {
    if (!visibles.some((p) => p.id === planId)) effacerFiltres()
    choisir(planId)
    if (!telephone) requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>('.coffre-fiche [data-titre-fiche]')?.focus({ preventScroll: false }))
  }

  function effacerFiltres() {
    setFiltreType(null)
    setFiltreNiveau(null)
    setFiltreClasse(null)
    setRecherche('')
  }

  function changerRangement(r: Rangement) {
    setRanger(r)
    try {
      localStorage.setItem(CLE_RANGEMENT, r)
    } catch {
      /* stockage indisponible : le choix vaut pour cette visite */
    }
  }

  async function agir<T>(action: () => Promise<T>, succes: string | ((r: T) => string)): Promise<{ ok: true; valeur: T } | { ok: false }> {
    setOccupe(true)
    setErreur(null)
    setMessage(null)
    try {
      const valeur = await action()
      await recharger()
      setMessage(typeof succes === 'function' ? succes(valeur) : succes)
      return { ok: true, valeur }
    } catch (ex) {
      setErreur(messageErreur(ex))
      return { ok: false }
    } finally {
      setOccupe(false)
    }
  }

  const focusDans = (selecteur: string) => requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>(selecteur)?.focus())

  async function validerRenommage(e: FormEvent, plan: PlanCoffre) {
    e.preventDefault()
    if (!renommage) return
    const err = erreurTitrePlan(renommage.titre)
    if (err) {
      setRenommage({ ...renommage, erreur: err })
      focusDans('.coffre-renommage input')
      return
    }
    const r = await agir(() => renommerPlan(client!, plan.id, renommage.titre), `Enregistrement renommé : « ${renommage.titre.trim()} ».`)
    if (r.ok) {
      setRenommage(null)
      focusDans('[data-action="renommer"]')
    }
  }

  async function dupliquer(plan: PlanCoffre) {
    const r = await agir(
      async () => {
        // Numéro neuf (17/12/2026) : « 12 – 4e B – Interro » → « 13 – 4e B – Interro (copie) ».
        const copie = await dupliquerPlan(client!, plan, plans ?? [], formatNom)
        // La copie figée des questions suit (même texte, même date de copie côté documents).
        if (datesFigees[plan.id]) await copierFigees(client!, plan.id, copie.id)
        return copie
      },
      (copie) => `Enregistrement dupliqué : « ${copie.titre} ».`,
    )
    if (r.ok) {
      void rechargerFigees()
      choisir(r.valeur.id)
    }
  }

  /** « Faire une version de rattrapage » (09/12/2026) : copie du document avec un AUTRE tirage (même structure, mêmes
   * points, mêmes séries : pipeline du panneau, `partageTirage.ts::nouveauTirage`, chargé à la demande), nommée
   * « … — rattrapage », rattachée à la même classe / évaluation du carnet. Ses questions se figent ensuite depuis sa fiche. */
  async function rattrapage(plan: PlanCoffre) {
    const r = await agir(
      async () => {
        const { nouveauTirage } = await import('../lib/partageTirage')
        const tire = await nouveauTirage(plan.contenu)
        const ratt = lireRattachement(plan.contenu.rattachement) ?? {}
        // Numéro neuf (17/12/2026) : « 12 – 4e B – Interro » → « 13 – 4e B – Interro — rattrapage » (un ancien nom sans
        // numéro le reçoit en tête si le format du professeur commence par le numéro).
        const numero = prochainNumero(plans ?? [])
        const titre = titreRattrapage(nomAvecNumero(plan.titre, numeroDuDocument(plan.titre, plan.contenu), numero, formatNom))
        const contenu = { ...tire, numeroDocument: numero, entete: { ...tire.entete, titre: titreRattrapage(plan.contenu.entete.titre), ...(plan.contenu.entete.cartouche ? { cartouche: plan.contenu.entete.cartouche } : {}) }, rattachement: { ...ratt, role: 'rattrapage' as const, rattrapageDe: plan.id } }
        const cree = await enregistrerPlanCoffre(client!, titre, contenu)
        await ajouterVersion(client!, cree.id, titre, contenu, 'rattrapage').catch(() => null)
        return cree
      },
      (cree) => `Version de rattrapage créée : « ${cree.titre} » — autre tirage, même structure et mêmes points. Figez ses questions (section « Questions ») pour l’imprimer depuis sa fiche.`,
    )
    if (r.ok) choisir(r.valeur.id)
  }

  async function revenu(plan: PlanCoffre, texte: string) {
    await recharger()
    void rechargerFigees()
    setErreur(null)
    setMessage(texte)
    choisir(plan.id)
  }

  async function supprimer(plan: PlanCoffre) {
    const suivant = visibles[visibles.findIndex((p) => p.id === plan.id) + 1] ?? visibles.find((p) => p.id !== plan.id) ?? null
    const r = await agir(() => supprimerPlanCoffre(client!, plan.id), `« ${plan.titre} » supprimé de votre coffre.`)
    if (!r.ok) return
    setASupprimer(null)
    setTiroirOuvert(false)
    if (telephone || !suivant) choisir(null)
    else choisir(suivant.id)
    focusDans(suivant ? `[data-plan="${CSS.escape(suivant.id)}"]` : '.coffre-recherche')
  }

  /** « Partager » : crée un lien (jeton tiré par la base, copie figée sans cartouche, 30 jours). */
  async function partager(plan: PlanCoffre) {
    setAArreter(null)
    if (etatPartages === 'absent') {
      setInfoPartage({ planId: plan.id, texte: MESSAGE_0009 })
      return
    }
    setOccupe(true)
    setInfoPartage(null)
    try {
      const cree = await creerPartage(client!, plan)
      setPartages((liste) => [cree, ...liste])
      setEtatPartages('actif')
      setInfoPartage({ planId: plan.id, texte: 'Lien de partage créé : copiez-le et envoyez-le à votre collègue.' })
      focusCopie.current = true
    } catch (ex) {
      // Migration pas encore appliquée (lecture initiale en panne, puis table absente) : même message.
      if (ex instanceof PartagesAbsents) {
        setEtatPartages('absent')
        setInfoPartage({ planId: plan.id, texte: MESSAGE_0009 })
      } else setInfoPartage({ planId: plan.id, texte: messageErreur(ex), erreur: true })
    } finally {
      setOccupe(false)
    }
  }

  async function copierLien(partage: PartagePlan, planId: string) {
    const ok = await copierTexte(urlPartage(partage.jeton))
    setInfoPartage(
      ok
        ? { planId, texte: 'Lien copié : collez-le dans un message à votre collègue (e-mail, Smartschool…).' }
        : { planId, texte: 'Copie impossible ici : sélectionnez le lien ci-dessus et copiez-le à la main.', erreur: true, repli: true },
    )
    if (!ok) focusDans('.coffre-partage-lien input')
  }

  async function arreter(partage: PartagePlan, planId: string) {
    setOccupe(true)
    try {
      await arreterPartage(client!, partage.id)
      setPartages((liste) => liste.map((p) => (p.id === partage.id ? { ...p, revoque: true } : p)))
      setAArreter(null)
      setInfoPartage({ planId, texte: 'Partage arrêté : le lien ne fonctionne plus. Les collègues qui l’avaient déjà ajouté gardent leur copie.' })
      focusDans('[data-action="partager"]')
    } catch (ex) {
      setInfoPartage({ planId, texte: messageErreur(ex), erreur: true })
    } finally {
      setOccupe(false)
    }
  }

  const aImporter = plans ? plansLocauxAImporter(locaux, plans) : []
  const comptesTypes = ORDRE_TYPES.map((t) => ({ type: t, total: tous.filter((p) => p.type === t).length, filtre: avantType.filter((p) => p.type === t).length })).filter((c) => c.total > 0)
  const niveaux = [...new Set(tous.map((p) => p.contenu.levelSlug))].sort((a, b) => rangNiveau(a) - rangNiveau(b))
  const filtresActifs = filtreType !== null || filtreNiveau !== null || filtreClasse !== null || recherche.trim() !== ''
  const cartouche = cartoucheEffectif(cartoucheDepuisCompte(compte.profil, ecoleParDefaut(compte.ecoles)))
  // « Figer les questions » d'un enregistrement d'avant : documents produits avec l'école par défaut (et
  // son logo s'il est connu), comme le panneau l'aurait fait.
  const cartoucheFiger = cartoucheDepuisCompte(compte.profil, ecoleParDefaut(ecolesAvecLogo(compte.ecoles, etatLogos)))
  const surtitreMiniature = [cartouche.ecoleNom, cartouche.professeur].filter(Boolean).join(' · ')

  const propsFiche = (plan: PlanCoffre) => ({
    plan,
    client,
    separateur: formatNom.separateur,
    etatFigees,
    figeLe: datesFigees[plan.id],
    cartoucheFiger,
    onFige: (planId: string, date: string) => setDatesFigees((d) => ({ ...d, [planId]: date })),
    onTableAbsente: () => setEtatFigees('absent'),
    partage: etatPartages === 'actif' ? partageDuPlan(partages, plan.id) : null,
    partagesPrets: etatPartages !== 'chargement',
    infoPartage: infoPartage?.planId === plan.id ? infoPartage : null,
    confirmationArret: aArreter === plan.id,
    onPartager: () => void partager(plan),
    onCopierLien: (p: PartagePlan) => void copierLien(p, plan.id),
    onArreter: () => {
      setInfoPartage(null)
      setAArreter(plan.id)
    },
    onAnnulerArret: () => {
      setAArreter(null)
      focusDans('[data-action="arreter-partage"]')
    },
    onConfirmerArret: (p: PartagePlan) => void arreter(p, plan.id),
    resume: resumes.get(plan.id)!,
    surtitre: surtitreMiniature,
    origine: (() => {
      const o = liens.origine.get(plan.id)
      return o ? (tous.find((p) => p.id === o) ?? null) : null
    })(),
    remediations: (liens.remediations.get(plan.id) ?? []).map((rid) => tous.find((p) => p.id === rid)).filter((p): p is PlanCoffre => !!p),
    titreId: `${id}-fiche`,
    occupe,
    renommage: renommage?.id === plan.id ? renommage : null,
    confirmation: aSupprimer === plan.id,
    onVoir: voir,
    onOuvrir: () => choisir(plan.id),
    onRenommer: () => {
      setASupprimer(null)
      setRenommage({ id: plan.id, titre: plan.titre, erreur: null })
    },
    onSaisieRenommage: (titre: string) => setRenommage((r) => (r ? { ...r, titre } : r)),
    onValiderRenommage: (e: FormEvent) => void validerRenommage(e, plan),
    onAnnulerRenommage: () => {
      setRenommage(null)
      focusDans('[data-action="renommer"]')
    },
    onDupliquer: () => void dupliquer(plan),
    onRattrapage: () => void rattrapage(plan),
    onRevenu: (p: PlanCoffre, texte: string) => void revenu(p, texte),
    onSupprimer: () => {
      setRenommage(null)
      setASupprimer(plan.id)
    },
    onAnnulerSuppression: () => {
      setASupprimer(null)
      focusDans('[data-action="supprimer"]')
    },
    onConfirmerSuppression: () => void supprimer(plan),
  })

  const ligneListe = (plan: PlanCoffre, mode: Rangement, liee = false) => {
    const resume = resumes.get(plan.id)!
    const classe = plan.contenu.rattachement?.classeNom?.trim() ?? ''
    const meta =
      mode !== 'chapitre'
        ? [TYPES[plan.type].singulier, classe, resume.niveau, chapitresTexte(resume.chapitres)]
        : [TYPES[plan.type].singulier, classe, resume.chapitres.length > 1 && !liee ? chapitresTexte(resume.chapitres) : '', contenuCourt(resume)]
    const partage = etatPartages === 'actif' ? partageDuPlan(partages, plan.id) : null
    if (partage && etatPartage(partage) === 'actif') meta.push('partagé')
    const actif = choisi?.id === plan.id
    return (
      <button
        type="button"
        className={`coffre-ligne ${classeType(plan.type)}${actif ? ' actif' : ''}${liee ? ' liee' : ''}`}
        data-plan={plan.id}
        aria-current={actif ? 'true' : undefined}
        onClick={() => {
          if (!actif) defilerFiche.current = true
          choisir(plan.id)
        }}
      >
        <span className="coffre-point" aria-hidden="true" />
        <span className="coffre-ligne-texte">
          <span className="coffre-ligne-titre">{plan.titre}</span>
          <span className="coffre-ligne-meta">{meta.filter(Boolean).join(' · ')}</span>
        </span>
        <time className="coffre-date" dateTime={plan.modifie_le}>
          {dateCourte(plan.modifie_le)}
        </time>
        <span className="coffre-chevron" aria-hidden="true">
          ›
        </span>
      </button>
    )
  }

  const liste =
    visibles.length === 0 ? (
      <div className="coffre-aucun" role="status">
        <p>Aucun enregistrement ne correspond {recherche.trim() ? `à « ${recherche.trim()} »` : 'à ces filtres'}.</p>
        <button type="button" className="carnet-bouton" onClick={effacerFiltres}>
          Effacer les filtres
        </button>
      </div>
    ) : ranger !== 'chapitre' ? (
      <ul className="coffre-lignes">
        {visibles.map((p) => (
          <li key={p.id}>{ligneListe(p, ranger)}</li>
        ))}
      </ul>
    ) : (
      <div className="coffre-groupes">
        {rangerParChapitre(visibles, liens).map((niveau) => (
          <section key={niveau.slug} className="coffre-groupe-niveau" aria-labelledby={`${id}-n-${niveau.slug}`}>
            <h3 id={`${id}-n-${niveau.slug}`}>
              {niveau.libelle} <span className="coffre-groupe-compte">{pluriel(niveau.nombre, 'enregistrement')}</span>
            </h3>
            {niveau.chapitres.map((g) => (
              <div key={g.cle} className="coffre-groupe-chapitre">
                <h4>
                  {g.numero !== null && <span className="coffre-groupe-numero">{g.numero}</span>}
                  {g.titre}
                </h4>
                <ul className="coffre-lignes">
                  {g.entrees.map(({ plan, liees }) => (
                    <li key={plan.id}>
                      {ligneListe(plan, 'chapitre')}
                      {liees.length > 0 && (
                        <ul className="coffre-lignes coffre-liees" aria-label={`Remédiation${liees.length > 1 ? 's' : ''} de « ${plan.titre} »`}>
                          {liees.map((r) => (
                            <li key={r.id}>{ligneListe(r, 'chapitre', true)}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    )

  const nombre = plans?.length ?? 0
  const partagesActifs = etatPartages === 'actif' ? partages.filter((x) => etatPartage(x) === 'actif') : []

  return (
    <div className="coffre" ref={racine}>
      <MenuEspace>
        <div className={`coffre-contenu${telephone && choisi ? ' avec-tiroir' : ''}`}>
          <BandeauEspace
            titreId={`${id}-titre`}
            surtitre="Mes documents"
            titre="Ce que vous avez enregistré"
            classe="coffre-bandeau"
            classeIcone="coffre-icone"
            icone={<IconeCoffre />}
            apresTitre={
              <p className="coffre-bandeau-sous-titre">
                {plans === null ? 'Pour le réimprimer ou le partager : vos enregistrements suivent votre compte sur tous vos appareils' : `${nombre === 0 ? 'Aucun enregistrement' : pluriel(nombre, 'enregistrement')} · ${nombre > 1 ? 'suivent' : 'suit'} votre compte sur tous vos appareils`}
              </p>
            }
            etiquettePastilles="Enregistrements par type"
            pastilles={comptesTypes.map((c) => (
              <li key={c.type} className={`profil-bandeau-ecole ${classeType(c.type)}`}>
                <span className="coffre-point" aria-hidden="true" />
                {compteType(c.type, c.total)}
              </li>
            ))}
          />

          {(message || erreur) && (
            <p className={`profil-message ${erreur ? 'compte-erreur-champ' : 'compte-message'}`} role={erreur ? 'alert' : 'status'}>
              {erreur ?? message}
            </p>
          )}

          {aImporter.length > 0 && (
            <section className="coffre-import" aria-labelledby={`${id}-import`}>
              <h2 id={`${id}-import`} className="carnet-sr">
                Enregistrements de ce navigateur
              </h2>
              <p>
                <strong>
                  {pluriel(aImporter.length, 'enregistrement')} de ce navigateur
                </strong>{' '}
                {aImporter.length > 1 ? 'ne sont' : "n'est"} pas encore dans vos documents.<span className="coffre-large"> {aImporter.length > 1 ? 'Ils restent' : 'Il reste'} aussi dans le navigateur.</span>
              </p>
              <button
                type="button"
                className="carnet-bouton"
                disabled={occupe || plans === null}
                onClick={() => void agir(() => importerPlansLocaux(client, locaux, plans ?? []), `${aImporter.length} enregistrement${aImporter.length > 1 ? 's importés' : ' importé'} dans vos documents.`)}
              >
                <span className="coffre-large">Importer dans mes documents</span>
                <span className="coffre-court">Importer</span>
              </button>
            </section>
          )}

          {plans === null && !erreurChargement ? (
            <p className="compte-chargement" role="status" aria-live="polite">
              Chargement de vos documents…
            </p>
          ) : plans === null ? (
            <div className="compte-encadre compte-erreur" role="alert">
              <p>{erreurChargement}</p>
              <p>
                <button type="button" className="carnet-bouton" onClick={() => void recharger()}>
                  Réessayer
                </button>
              </p>
            </div>
          ) : plans.length === 0 ? (
            <section className="profil-carte coffre-vide" aria-labelledby={`${id}-vide`}>
              <div className="profil-carte-corps">
                <h2 id={`${id}-vide`}>Aucun document enregistré pour l’instant</h2>
                <p>
                  Générez un document dans le panneau de conception, puis cliquez sur « Enregistrer dans mes documents » : il suivra votre compte sur tous vos appareils et se
                  rechargera à l'identique (mêmes exercices).
                </p>
                <div className="profil-actions">
                  <Link className="carnet-bouton principal" to="/exercice">
                    Créer une feuille d'exercices
                  </Link>
                  <Link className="carnet-bouton" to="/evaluation">
                    Créer une évaluation ou un examen
                  </Link>
                </div>
              </div>
            </section>
          ) : (
            <>
              {erreurChargement && (
                <p className="profil-message compte-erreur-champ" role="alert">
                  {erreurChargement}{' '}
                  <button type="button" className="profil-lien-bouton" onClick={() => void recharger()}>
                    Réessayer
                  </button>
                </p>
              )}
              <div className="coffre-filtres">
                <div className="coffre-pastilles" role="group" aria-label="Type d'enregistrement">
                  <button type="button" className="coffre-pastille" aria-pressed={filtreType === null} onClick={() => setFiltreType(null)}>
                    Tout <b>{avantType.length}</b>
                  </button>
                  {comptesTypes.map((c) => (
                    <button key={c.type} type="button" className={`coffre-pastille ${classeType(c.type)}`} aria-pressed={filtreType === c.type} onClick={() => setFiltreType(filtreType === c.type ? null : c.type)}>
                      <span className="coffre-point" aria-hidden="true" />
                      <span className="coffre-large">{TYPES[c.type].pluriel}</span>
                      <span className="coffre-court">{TYPES[c.type].court}</span> <b>{c.filtre}</b>
                    </button>
                  ))}
                  {niveaux.length > 1 && (
                    <>
                      <span className="coffre-separateur" aria-hidden="true" />
                      {niveaux.map((n) => (
                        <button
                          key={n}
                          type="button"
                          className="coffre-pastille niveau"
                          aria-pressed={filtreNiveau === n}
                          aria-label={libelleNiveau(n)}
                          onClick={() => setFiltreNiveau(filtreNiveau === n ? null : n)}
                        >
                          {n.split('-')[0]}
                        </button>
                      ))}
                    </>
                  )}
                </div>
                {classesDocs.classes.length > 0 && (
                  <div className="coffre-pastilles coffre-classes" role="group" aria-label="Classe">
                    <span className="coffre-filtre-titre" aria-hidden="true">
                      Classe
                    </span>
                    <button type="button" className="coffre-pastille" aria-pressed={filtreClasse === null} onClick={() => setFiltreClasse(null)}>
                      Toutes
                    </button>
                    {classesDocs.classes.map((k, i) => {
                      const n = avantClasse.filter((p) => cleClasseDocument(p) === k.cle).length
                      const premiereArchivee = k.archivee && !classesDocs.classes[i - 1]?.archivee
                      return (
                        <Fragment key={k.cle}>
                          {premiereArchivee && <span className="coffre-separateur" aria-hidden="true" />}
                          <button
                            type="button"
                            className={`coffre-pastille classe${k.archivee ? ' archivee' : ''}`}
                            aria-pressed={filtreClasse === k.cle}
                            aria-label={`${k.nom}${k.archivee ? ` (${k.annee ? `année ${k.annee}` : 'an passé'})` : ''} : ${pluriel(n, 'document')}`}
                            onClick={() => setFiltreClasse(filtreClasse === k.cle ? null : k.cle)}
                          >
                            {k.nom}
                            {k.archivee && <span className="coffre-pastille-annee">{k.annee ?? 'an passé'}</span>} <b>{n}</b>
                          </button>
                        </Fragment>
                      )
                    })}
                    {classesDocs.sansClasse > 0 && (
                      <button
                        type="button"
                        className="coffre-pastille classe"
                        aria-pressed={filtreClasse === SANS_CLASSE}
                        onClick={() => setFiltreClasse(filtreClasse === SANS_CLASSE ? null : SANS_CLASSE)}
                      >
                        Sans classe <b>{avantClasse.filter((p) => cleClasseDocument(p) === SANS_CLASSE).length}</b>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="coffre-grille">
                <section className="coffre-liste" aria-labelledby={`${id}-liste`}>
                  <h2 id={`${id}-liste`} className="carnet-sr">
                    Mes enregistrements
                  </h2>
                  <div className="coffre-outils">
                    <input
                      type="search"
                      className="coffre-recherche"
                      placeholder={telephone ? 'Chercher un titre, un chapitre…' : 'Chercher…'}
                      aria-label="Chercher dans mes documents (titre, chapitre)"
                      value={recherche}
                      onChange={(e) => setRecherche(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <label className="coffre-ranger">
                      <span>Trier par</span>
                      <select value={ranger} onChange={(e) => changerRangement(lireTriCoffre(e.target.value))} data-action="trier">
                        {TRIS_COFFRE.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.libelle}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {filtresActifs ? (
                    <p className="coffre-compte" aria-live="polite">
                      <span>{`${pluriel(visibles.length, 'document affiché', 'documents affichés')} sur ${nombre}`}</span>
                      {visibles.length > 0 && (
                        <button type="button" className="profil-lien-bouton" onClick={effacerFiltres}>
                          Effacer les filtres
                        </button>
                      )}
                    </p>
                  ) : (
                    <p className="carnet-sr" aria-live="polite" />
                  )}
                  {liste}
                </section>

                {!telephone && choisi && <Fiche {...propsFiche(choisi)} />}
              </div>

              {telephone && choisi && (
                <Tiroir
                  {...propsFiche(choisi)}
                  ouvert={tiroirOuvert}
                  onBasculer={() => setTiroirOuvert((o) => !o)}
                  onFermer={() => fermerTiroir(choisi.id)}
                  onRenommerTiroir={() => {
                    setTiroirOuvert(true)
                    setASupprimer(null)
                    setRenommage({ id: choisi.id, titre: choisi.titre, erreur: null })
                  }}
                  onSupprimerTiroir={() => {
                    setTiroirOuvert(true)
                    setRenommage(null)
                    setASupprimer(choisi.id)
                  }}
                  onVoirQuestions={() => {
                    setTiroirOuvert(true)
                    requestAnimationFrame(() => requestAnimationFrame(() => racine.current?.querySelector<HTMLElement>('.coffre-tiroir [data-bloc="questions"]')?.scrollIntoView({ block: 'start' })))
                  }}
                  onPartagerTiroir={() => {
                    setTiroirOuvert(true)
                    const p = etatPartages === 'actif' ? partageDuPlan(partages, choisi.id) : null
                    if (!p || etatPartage(p) !== 'actif') void partager(choisi)
                  }}
                />
              )}
            </>
          )}

          <section className="profil-carte ep-ancre" id="partages" aria-labelledby={`${id}-partages`}>
            <div className="profil-carte-tete">
              <h2 id={`${id}-partages`}>Partagés</h2>
            </div>
            <div className="profil-carte-corps coffre-partages">
              <h3>Par moi</h3>
              {etatPartages === 'absent' ? (
                <p className="profil-intro">{MESSAGE_0009}</p>
              ) : etatPartages === 'chargement' ? (
                <p className="compte-chargement">Chargement des partages…</p>
              ) : partagesActifs.length === 0 ? (
                <p className="compte-vide">Aucun lien de partage actif. Pour partager un document avec un collègue, choisissez-le dans la liste, puis « Partager ».</p>
              ) : (
                <ul className="ep-partages">
                  {partagesActifs.map((x) => (
                    <li key={x.id}>
                      {x.plan_id && plans?.some((pl) => pl.id === x.plan_id) ? (
                        <button type="button" className="profil-lien-bouton" onClick={() => voir(x.plan_id as string)}>
                          {x.titre}
                        </button>
                      ) : (
                        <strong>{x.titre}</strong>
                      )}
                      <span className="ep-partage-detail">
                        {texteAjouts(x.nombre_ajouts)} · expire le {dateLongue(x.expire_le)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <h3>Avec moi</h3>
              <p className="profil-intro">
                Quand un collègue vous partage un document, vous l'ouvrez par son lien et vous cliquez « Ajouter à mes documents » : une copie arrive dans votre liste ci-dessus, avec vos
                autres enregistrements (elle n'est pas marquée à part).
              </p>
            </div>
          </section>

          <ProjectionsAnnotees />
        </div>
      </MenuEspace>
    </div>
  )
}

/** « 7 questions · 40 pts » (feuille d'exercices : « 3 questions · 9 exercices »). */
function contenuCourt(r: ResumePlan): string {
  const q = pluriel(r.questions.length, 'question')
  if (r.sansPoints) return `${q} · ${pluriel(r.exercices, 'exercice')}`
  return `${q} · ${nombreTexte(r.totalFixe ?? r.points)} pts`
}

interface ProprietesFiche {
  plan: PlanCoffre
  client: SupabaseClient
  /** Séparateur du format du nom des documents (fichiers des copies figées téléchargées). */
  separateur: SeparateurNom
  etatFigees: EtatTableFigees
  figeLe: string | undefined
  cartoucheFiger: CartoucheEcole
  onFige: (planId: string, figeLe: string) => void
  onTableAbsente: () => void
  resume: ResumePlan
  surtitre: string
  origine: PlanCoffre | null
  remediations: PlanCoffre[]
  titreId: string
  occupe: boolean
  renommage: { titre: string; erreur: string | null } | null
  confirmation: boolean
  onVoir: (id: string) => void
  onOuvrir: () => void
  onRenommer: () => void
  onSaisieRenommage: (titre: string) => void
  onValiderRenommage: (e: FormEvent) => void
  onAnnulerRenommage: () => void
  onDupliquer: () => void
  /** « Faire une version de rattrapage » (autre tirage, même structure et mêmes points). */
  onRattrapage: () => void
  /** Après « Revenir à cette version » (section « Versions », 0021). */
  onRevenu: (plan: PlanCoffre, texte: string) => void
  onSupprimer: () => void
  onAnnulerSuppression: () => void
  onConfirmerSuppression: () => void
  /** Dernier lien de partage de l'enregistrement (0009 ; `null` : jamais partagé ou migration absente). */
  partage: PartagePlan | null
  partagesPrets: boolean
  infoPartage: { texte: string; erreur?: boolean; repli?: boolean } | null
  confirmationArret: boolean
  onPartager: () => void
  onCopierLien: (p: PartagePlan) => void
  onArreter: () => void
  onAnnulerArret: () => void
  onConfirmerArret: (p: PartagePlan) => void
}

const lienPanneau = (plan: PlanCoffre) => `${routeDuPlan(plan.type)}?plan=${encodeURIComponent(plan.id)}`

function PastilleType({ type }: { type: TypePlan }) {
  return (
    <span className={`coffre-pastille-type ${classeType(type)}`}>
      <span className="coffre-point" aria-hidden="true" />
      {TYPES[type].singulier}
    </span>
  )
}

/** Fiche de l'enregistrement choisi (colonne de droite, ou tiroir ouvert sur téléphone). */
function Fiche(p: ProprietesFiche & { dansTiroir?: boolean }) {
  const { plan, resume } = p
  const rattachement = lireRattachement(plan.contenu.rattachement)
  const annuler = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (p.confirmation) annuler.current?.focus()
  }, [p.confirmation])

  const etiquettes = [
    resume.niveau,
    ...(resume.chapitres.length <= 2 ? resume.chapitres.map((c) => chapitresTexte([c])) : [chapitresTexte(resume.chapitres)]),
    resume.series.length > 1 ? `Séries ${resume.series.join(', ')}` : '',
    resume.calculatrice ? `Calculatrice ${resume.calculatrice === 'interdite' ? 'interdite' : 'autorisée'}` : '',
    plan.contenu.entete.typeDocument === 'examen' && plan.contenu.entete.session?.trim() ? plan.contenu.entete.session.trim() : '',
    plan.contenu.entete.versionAmenagee ? 'Version aménagée' : '',
    // Document en cours du panneau (09/12/2026) : classe du carnet, date du document, évaluation annoncée.
    rattachement?.classeNom ? `Classe ${rattachement.classeNom}` : '',
    /^\d{4}-\d{2}-\d{2}$/.test(plan.contenu.entete.date ?? '') ? `Date du document : ${plan.contenu.entete.date.split('-').reverse().join('/')}` : '',
    rattachement?.evenementId ? 'Lié à une évaluation de Mes classes' : '',
    rattachement?.role === 'rattrapage' ? 'Version de rattrapage' : '',
  ].filter(Boolean)
  const totalProcessus = resume.parProcessus.reduce((t, n) => t + n, 0)
  const remediation = plan.contenu.remediation

  const echapDans = (e: ClavierReact, annulerAction: () => void) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      annulerAction()
    }
  }

  return (
    <section className={`coffre-fiche ${classeType(plan.type)}${p.dansTiroir ? ' dans-tiroir' : ''}`} aria-labelledby={p.titreId}>
      <div className="coffre-fiche-tete">
        <Miniature surtitre={p.surtitre} titre={plan.titre} />
        <div className="coffre-fiche-infos">
          <PastilleType type={plan.type} />
          {p.renommage ? (
            <form className="coffre-renommage" noValidate onSubmit={p.onValiderRenommage} onKeyDown={(e) => echapDans(e, p.onAnnulerRenommage)}>
              <h2 id={p.titreId} className="carnet-sr" data-titre-fiche tabIndex={-1}>
                Renommer « {plan.titre} »
              </h2>
              <Champ label="Nouveau titre" valeur={p.renommage.titre} onChange={p.onSaisieRenommage} erreur={p.renommage.erreur} autoFocus autoComplete="off" />
              <div className="profil-actions">
                <button type="submit" className="carnet-bouton principal" disabled={p.occupe}>
                  Enregistrer le titre
                </button>
                <button type="button" className="carnet-bouton" onClick={p.onAnnulerRenommage}>
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <h2 id={p.titreId} className="coffre-fiche-titre" data-titre-fiche tabIndex={-1}>
              {plan.titre}
            </h2>
          )}
          {etiquettes.length > 0 && (
            <ul className="coffre-etiquettes" aria-label="Caractéristiques">
              {etiquettes.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          <p className="coffre-dates">{datesTexte(plan.cree_le, plan.modifie_le)}</p>
        </div>
      </div>

      <div className="coffre-fiche-bloc">
        <div className="coffre-fiche-ligne-titre">
          <h3 className="coffre-etiquette-bloc">Contenu</h3>
          <span className="coffre-mono">
            {pluriel(resume.questions.length, 'question')}
            {resume.sansPoints ? ` · ${pluriel(resume.exercices, 'exercice')}` : ` · ${nombreTexte(resume.totalFixe ?? resume.points)} pts`}
          </span>
        </div>
        {remediation && (
          <p className="coffre-note">
            {remediation.questions.length > 1 ? `Questions ${listeNumeros(remediation.questions)}` : `Question ${remediation.questions[0] ?? '?'}`} de l'évaluation d'origine ·{' '}
            {pluriel(remediation.exercicesParQuestion, 'exercice')} par question
          </p>
        )}
        {resume.totalFixe !== null && Math.abs(resume.totalFixe - resume.points) > 0.001 && (
          <p className="coffre-note">Total fixé par partie : les points des questions ci-dessous ({nombreTexte(resume.points)} pts) sont mis à l'échelle à l'impression.</p>
        )}
        {totalProcessus > 0 ? (
          <>
            <div className="coffre-barre" aria-hidden="true">
              {resume.parProcessus.map((n, i) => (n > 0 ? <span key={i} className={`coffre-p${i + 1}`} style={{ flexGrow: n }} /> : null))}
            </div>
            <ul className="coffre-legende" aria-label="Répartition par processus">
              {resume.parProcessus.map((n, i) =>
                n > 0 ? (
                  <li key={i} className={`coffre-p${i + 1}`}>
                    <span className="coffre-point" aria-hidden="true" />
                    {NOMS_PROCESSUS[(i + 1) as 1 | 2 | 3]} · {n}
                  </li>
                ) : null,
              )}
            </ul>
            <ol className="coffre-questions" aria-label="Questions (série A)">
              {resume.questions.map((q, i) => (
                <li key={i} className={`coffre-p${q.processus}`}>
                  <span className="coffre-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="coffre-q-titre">
                    <span className="carnet-sr">Question {i + 1}, {NOMS_PROCESSUS[q.processus]} : </span>
                    {q.titre}
                    {q.nombre > 1 && <span className="coffre-q-nombre"> · {q.nature === 'vraiFaux' ? pluriel(q.nombre, 'affirmation') : pluriel(q.nombre, 'exercice')}</span>}
                  </span>
                  {!resume.sansPoints && <span className="coffre-mono coffre-q-points">{nombreTexte(q.points)} pts</span>}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="coffre-note">Aucune question enregistrée dans ce plan.</p>
        )}
      </div>

      <QuestionsFigeesBloc plan={plan} client={p.client} etatTable={p.etatFigees} figeLe={p.figeLe} cartouche={p.cartoucheFiger} onFige={p.onFige} onTableAbsente={p.onTableAbsente} separateur={p.separateur} />

      <VersionsDocument client={p.client} plan={plan} occupe={p.occupe} onRevenu={p.onRevenu} />

      {(p.origine || p.remediations.length > 0 || remediation) && (
        <div className="coffre-fiche-bloc coffre-liee">
          {remediation &&
            (p.origine ? (
              <LigneLiee type={p.origine.type} onVoir={() => p.onVoir(p.origine!.id)} titreVoir={p.origine.titre}>
                Évaluation d'origine : <strong>{p.origine.titre}</strong>
              </LigneLiee>
            ) : (
              <LigneLiee type="evaluation">
                Évaluation d'origine : <strong>{remediation.titreSource}</strong> (pas dans vos documents)
              </LigneLiee>
            ))}
          {p.remediations.map((r) => (
            <LigneLiee key={r.id} type="remediation" onVoir={() => p.onVoir(r.id)} titreVoir={r.titre}>
              Liée : <strong>{r.titre}</strong>
              {r.contenu.remediation?.questions.length ? ` (${r.contenu.remediation.questions.length > 1 ? 'questions' : 'question'} ${listeNumeros(r.contenu.remediation.questions)})` : ''}
            </LigneLiee>
          ))}
        </div>
      )}

      <BlocPartage {...p} />

      <div className="coffre-fiche-actions">
        {p.confirmation ? (
          <div className="profil-confirmation coffre-confirmation" role="group" aria-labelledby={`${p.titreId}-conf`} onKeyDown={(e) => echapDans(e, p.onAnnulerSuppression)}>
            <p id={`${p.titreId}-conf`} className="profil-confirmation-titre">
              Supprimer « {plan.titre} » de vos documents ?
            </p>
            <p>
              Il disparaît de tous vos appareils ; les enregistrements de ce navigateur ne sont pas touchés.
              {p.remediations.length > 0 ? ` ${p.remediations.length > 1 ? 'Les remédiations liées restent' : 'La remédiation liée reste'} dans vos documents.` : ''}
            </p>
            <div className="profil-actions">
              <button ref={annuler} type="button" className="carnet-bouton" onClick={p.onAnnulerSuppression}>
                Annuler
              </button>
              <button type="button" className="carnet-bouton coffre-danger-plein" disabled={p.occupe} onClick={p.onConfirmerSuppression}>
                Supprimer définitivement
              </button>
            </div>
          </div>
        ) : (
          <div className="profil-actions">
            <Link className="carnet-bouton principal" to={lienPanneau(plan)} onClick={p.onOuvrir}>
              Ouvrir dans le panneau
            </Link>
            <button type="button" className="carnet-bouton" data-action="renommer" disabled={p.occupe || !!p.renommage} onClick={p.onRenommer}>
              Renommer
            </button>
            {!(p.partage && etatPartage(p.partage) === 'actif') && (
              <button type="button" className="carnet-bouton" data-action="partager" disabled={p.occupe || !p.partagesPrets} onClick={p.onPartager}>
                {p.partage ? 'Partager à nouveau' : 'Partager'}
              </button>
            )}
            <button type="button" className="carnet-bouton" disabled={p.occupe} onClick={p.onDupliquer}>
              Dupliquer
            </button>
            <button
              type="button"
              className="carnet-bouton"
              data-action="rattrapage"
              disabled={p.occupe || !!remediation}
              title={remediation ? 'Une feuille de remédiation ne se re-tire pas.' : 'Copie avec un autre tirage : même structure, mêmes points, nommée « … — rattrapage »'}
              onClick={p.onRattrapage}
            >
              Faire une version de rattrapage
            </button>
            <button type="button" className="carnet-bouton coffre-danger" data-action="supprimer" disabled={p.occupe} onClick={p.onSupprimer}>
              Supprimer…
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

/** Bloc « Partager avec un collègue » de la fiche : lien actif (copier, état, arrêter) ou dernier lien
 * arrêté / expiré ; message « Applique la migration 0009… » quand la base n'a pas encore les partages. */
function BlocPartage(p: ProprietesFiche) {
  const annuler = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (p.confirmationArret) annuler.current?.focus()
  }, [p.confirmationArret])
  if (!p.partage && !p.infoPartage) return null
  const etat = p.partage ? etatPartage(p.partage) : null
  const idTitre = `${p.titreId}-partage`
  const echap = (e: ClavierReact) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      p.onAnnulerArret()
    }
  }
  return (
    <section className="coffre-fiche-bloc coffre-partage" aria-labelledby={idTitre}>
      <h3 id={idTitre} className="coffre-etiquette-bloc">
        Partager avec un collègue
      </h3>
      {p.partage && etat === 'actif' && (
        <>
          <p className="coffre-partage-etat">
            <span className="profil-pastille ok">Partagé</span> {texteAjouts(p.partage.nombre_ajouts)} · expire le {dateLongue(p.partage.expire_le)}
          </p>
          <div className="coffre-partage-lien">
            <input type="text" readOnly value={urlPartage(p.partage.jeton)} aria-label="Lien de partage" onFocus={(e) => e.currentTarget.select()} spellCheck={false} />
            <button type="button" className="carnet-bouton principal" data-action="copier-lien" onClick={() => p.onCopierLien(p.partage!)}>
              Copier le lien
            </button>
          </div>
        </>
      )}
      {p.partage && etat !== 'actif' && (
        <p className="coffre-partage-etat">
          <span className="profil-pastille attention">{etat === 'arrete' ? 'Partage arrêté' : 'Lien expiré'}</span>{' '}
          {etat === 'expire' ? `le ${dateLongue(p.partage.expire_le)} · ` : ''}
          {texteAjouts(p.partage.nombre_ajouts)}
        </p>
      )}
      {p.infoPartage && (
        <p className={`coffre-note${p.infoPartage.erreur ? ' compte-erreur-champ' : ''}`} role={p.infoPartage.erreur ? 'alert' : 'status'}>
          {p.infoPartage.texte}
        </p>
      )}
      {p.partage && etat === 'actif' && (
        <>
          <p className="coffre-note">
            Votre collègue doit être connecté à son compte professeur. Il ajoute une copie à ses documents (mêmes exercices ou nouveau tirage) : vos changements ne lui parviennent pas, et
            inversement. Votre école et votre nom ne sont pas transmis : il imprime avec les siens. La copie figée des questions (qui les porte) reste chez vous :
            votre collègue reçoit les exercices et peut figer ses propres documents.
          </p>
          {p.confirmationArret ? (
            <div className="profil-confirmation coffre-confirmation" role="group" aria-labelledby={`${idTitre}-conf`} onKeyDown={echap}>
              <p id={`${idTitre}-conf`} className="profil-confirmation-titre">
                Arrêter le partage ?
              </p>
              <p>Le lien ne fonctionnera plus, tout de suite. Les collègues qui l’ont déjà ajouté gardent leur copie.</p>
              <div className="profil-actions">
                <button ref={annuler} type="button" className="carnet-bouton" onClick={p.onAnnulerArret}>
                  Annuler
                </button>
                <button type="button" className="carnet-bouton coffre-danger-plein" disabled={p.occupe} onClick={() => p.onConfirmerArret(p.partage!)}>
                  Arrêter le partage
                </button>
              </div>
            </div>
          ) : (
            <div className="profil-actions">
              <button type="button" className="carnet-bouton coffre-danger" data-action="arreter-partage" disabled={p.occupe} onClick={p.onArreter}>
                Arrêter le partage
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

function LigneLiee({ type, onVoir, titreVoir, children }: { type: TypePlan; onVoir?: () => void; titreVoir?: string; children: ReactNode }) {
  return (
    <p className={`coffre-liee-ligne ${classeType(type)}`}>
      <span className="coffre-point" aria-hidden="true" />
      <span className="coffre-liee-texte">{children}</span>
      {onVoir && (
        <button type="button" className="profil-lien-bouton" onClick={onVoir} aria-label={`Voir « ${titreVoir} »`}>
          voir
        </button>
      )}
    </p>
  )
}

/** « 2, 4 et 6 ». */
function listeNumeros(n: number[]): string {
  if (n.length <= 1) return n.join('')
  return `${n.slice(0, -1).join(', ')} et ${n[n.length - 1]}`
}

/** Miniature papier stylisée (pas un rendu du document) : cartouche (école · professeur, titre). */
function Miniature({ surtitre, titre }: { surtitre: string; titre: string }) {
  return (
    <div className="coffre-miniature" aria-hidden="true">
      <div className="coffre-miniature-cartouche">
        {surtitre && <div className="coffre-miniature-surtitre">{surtitre}</div>}
        <div className="coffre-miniature-titre">{titre}</div>
      </div>
      {[0, 1].map((bloc) => (
        <div key={bloc} className="coffre-miniature-bloc">
          <span className="coffre-miniature-filet" />
          {[92, 70, 84, 55].map((w, i) => (
            <span key={i} className="coffre-miniature-ligne" style={{ width: `${w}%` }} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Téléphone : fiche en tiroir au-dessus de la barre « Mon espace » — réduit (type, date, titre,
 * résumé, « Ouvrir dans le panneau » + « … ») ou ouvert (fiche complète). */
function Tiroir(
  p: ProprietesFiche & {
    ouvert: boolean
    onBasculer: () => void
    onFermer: () => void
    onRenommerTiroir: () => void
    onSupprimerTiroir: () => void
    onPartagerTiroir: () => void
    onVoirQuestions: () => void
  },
) {
  const { plan, resume } = p
  const idCorps = `${p.titreId}-corps`
  const ouvert = p.ouvert || !!p.renommage || p.confirmation || p.confirmationArret
  const partageActif = !!p.partage && etatPartage(p.partage) === 'actif'
  const resumeTexte = [resume.niveau, chapitresTexte(resume.chapitres, false), contenuCourt(resume), resume.series.length > 1 ? `séries ${resume.series.join(', ')}` : ''].filter(Boolean).join(' · ')
  return (
    <div className={`coffre-tiroir${ouvert ? ' ouvert' : ''}`}>
      <div className="coffre-tiroir-barre">
        <button type="button" className="coffre-tiroir-poignee" aria-expanded={ouvert} aria-controls={idCorps} onClick={p.onBasculer}>
          <span className="coffre-tiroir-trait" aria-hidden="true" />
          <span className="coffre-tiroir-libelle">{ouvert ? 'Réduire la fiche' : 'Toute la fiche'}</span>
        </button>
        <button type="button" className="carnet-bouton carnet-fermer coffre-tiroir-fermer" aria-label="Fermer la fiche" onClick={p.onFermer}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div id={idCorps} className="coffre-tiroir-corps">
        {ouvert ? (
          <Fiche {...p} dansTiroir />
        ) : (
          <section className={`coffre-tiroir-resume ${classeType(plan.type)}`} aria-labelledby={p.titreId}>
            <span className="coffre-tiroir-ligne">
              <PastilleType type={plan.type} />
              <time className="coffre-date" dateTime={plan.modifie_le}>
                {dateCourte(plan.modifie_le)}
              </time>
            </span>
            <h2 id={p.titreId} className="coffre-tiroir-titre" data-titre-fiche tabIndex={-1}>
              {plan.titre}
            </h2>
            <p className="coffre-ligne-meta">{resumeTexte}</p>
            <div className="coffre-tiroir-actions">
              <Link className="carnet-bouton principal" to={lienPanneau(plan)} onClick={p.onOuvrir}>
                Ouvrir dans le panneau
              </Link>
              <MenuActions
                libelle={`Autres actions — « ${plan.titre} » : voir le contenu, voir les questions, partager, renommer, dupliquer, supprimer`}
                actions={[
                  { texte: 'Voir le contenu', onChoisir: p.onBasculer },
                  { texte: 'Voir les questions', onChoisir: p.onVoirQuestions },
                  { texte: partageActif ? 'Lien de partage' : 'Partager', onChoisir: p.onPartagerTiroir, desactive: p.occupe || !p.partagesPrets },
                  { texte: 'Renommer', onChoisir: p.onRenommerTiroir, desactive: p.occupe },
                  { texte: 'Dupliquer', onChoisir: p.onDupliquer, desactive: p.occupe },
                  { texte: 'Supprimer…', onChoisir: p.onSupprimerTiroir, danger: true, desactive: p.occupe },
                ]}
              />
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function IconeCoffre() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5h8v2" />
    </svg>
  )
}
