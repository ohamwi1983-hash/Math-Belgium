import { chapitreDuSite, motPoint, ordrePointsDuSite } from '../lib/ordrePoints'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { SiteHeader } from '../components/SiteHeader'
import { RichText } from '../components/Math'
import '../components/eleve/classe.css'
import { findChapter } from '../content/chaptersIndex'
import { generatorLink } from '../lib/generatorLink'
import { lireParcours } from '../lib/parcoursChapitre'
import { chargerSupabase, supabaseConfigure } from '../lib/supabase'
import { usePageNonIndexee } from '../lib/useDocumentMeta'
import {
  chapitresInterro,
  codeAffiche,
  codeClasseValide,
  dateEleve,
  dateLocale,
  erreurCodeClasse,
  garderCode,
  garderPage,
  joursAvant,
  lienEtape,
  lienPlanRevision,
  lireCodeGarde,
  lirePageGardee,
  morceauxDate,
  nomInterro,
  normaliserCodeClasse,
  oublierClasse,
  pageAuJour,
  texteMiseAJour,
  type DevoirPublie,
  type InterroPubliee,
  type PageEleve,
  type SeancePubliee,
} from '../lib/pageClasse'
import {
  avecFait,
  chapitreEnCours,
  dansJours,
  elementsFrise,
  etatPoint,
  groupesSeances,
  lireDevoirsFaits,
  noterDevoirFait,
  pointReprise,
  pointsInterro,
  precisionSeance,
  quandJour,
  rangClasse,
  resumeClasse,
  segmentsChapitre,
  separerNumero,
  vuLe,
  type ChapitreEnCours,
  type ElementFrise,
  type Parcours,
} from '../lib/pageClasseVue'
import { lirePageClasse } from '../lib/pageClasseDonnees'
import { coursDuJour, groupesPrecedentes, TRANCHE_SEANCES, type GroupeSeances } from '../lib/pageClasseVue'
import { coursParChapitre, type CoursProjete } from '../lib/projection/synchroAnnotations'

/**
 * `/classe` — page de classe à code (élèves SANS compte, planche 12 des maquettes « côté élève »).
 * Publique, `noindex`, jamais pré-rendue (absente de `scripts/routes.mjs`).
 *
 * - L'élève tape le code (tirets, espaces, minuscules ignorés ; saisie jamais bloquée) ou ouvre le QR
 *   code (`/classe?code=K7Q4MX` : le code est retiré de l'adresse dès la lecture). Ensuite, la page
 *   s'ouvre directement sur cet appareil (code gardé dans `localStorage`, clé `classe:code`).
 * - Rien ne lui est demandé : aucun nom, aucune adresse, aucun compte. Rien n'est envoyé : la page ne
 *   fait que LIRE ce que le professeur publie (`lire_page_classe`, 0010).
 * - Hors ligne ou serveur indisponible : la dernière version vue (gardée sur l'appareil, datée).
 * - `?apercu=1` (« Voir comme un élève », carnet du professeur) : même page, rien n'est gardé.
 * - Page de la classe refaite le 04/12/2026 (maquette A « Ma semaine d'abord » + deux emprunts à B) : voir `VuePage` ;
 *   logique pure dans `lib/pageClasseVue.ts`. Case « J'ai fait mon devoir » : clé `classe:devoirs-faits`, jamais envoyée.
 */

type Etat =
  | { vue: 'saisie'; message?: string }
  | { vue: 'chargement'; code: string; gardee: { page: PageEleve; recueLe: string } | null }
  | { vue: 'page'; code: string; page: PageEleve; recueLe: string; avis?: Avis }
  | { vue: 'indisponible'; code: string; avis: Avis }

interface Avis {
  sorte: 'hors-ligne' | 'trop-essais' | 'absente'
  texte: string
}

/** Lit `?code=` et `?apercu=1` une seule fois, puis retire le code de l'adresse (historique, partage
 * d'écran, envoi du lien par erreur) AVANT tout appel réseau. */
let dejaLus: { adresse: string; resultat: { code: string | null; apercu: boolean } } | null = null

function lireParametres(): { code: string | null; apercu: boolean } {
  if (typeof window === 'undefined') return { code: null, apercu: false }
  // Lu une seule fois par adresse : un second appel (mode strict de React) ne doit pas perdre le code
  // déjà retiré de l'adresse.
  if (dejaLus && dejaLus.adresse === window.location.href) return dejaLus.resultat
  const url = new URL(window.location.href)
  const brut = url.searchParams.get('code')
  const apercu = url.searchParams.get('apercu') === '1'
  if (brut !== null) {
    url.searchParams.delete('code')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }
  const code = brut !== null ? normaliserCodeClasse(brut) : null
  const resultat = { code: code && codeClasseValide(code) ? code : null, apercu }
  dejaLus = { adresse: window.location.href, resultat }
  return resultat
}

export function ClassePage() {
  usePageNonIndexee('Ma classe')
  const [{ code: codeUrl, apercu }] = useState(lireParametres)
  useEffect(() => {
    // Lecture consommée : une prochaine visite de /classe ne reprendra pas ce code.
    dejaLus = null
  }, [])
  const configure = supabaseConfigure()
  const [etat, setEtat] = useState<Etat>(() => {
    const code = codeUrl ?? (apercu ? null : lireCodeGarde())
    if (!code) return { vue: 'saisie' }
    const g = apercu ? null : lirePageGardee(code)
    return { vue: 'chargement', code, gardee: g ? { page: g.page, recueLe: g.recueLe } : null }
  })
  const [maintenant, setMaintenant] = useState(() => new Date())
  const titreRef = useRef<HTMLHeadingElement>(null)
  const appel = useRef(0)

  const ouvrir = useCallback(
    async (code: string, origine: 'saisie' | 'garde') => {
      const n = ++appel.current
      const gardee = apercu ? null : lirePageGardee(code)
      setEtat({ vue: 'chargement', code, gardee: gardee ? { page: gardee.page, recueLe: gardee.recueLe } : null })
      const client = await chargerSupabase()
      const r = client ? await lirePageClasse(client, code) : ({ statut: 'injoignable' } as const)
      if (n !== appel.current) return
      const instant = new Date()
      setMaintenant(instant)
      if (r.statut === 'ok') {
        // Version gardée sur l'appareil, annotée « date changée » quand le professeur a déplacé une interro déjà vue.
        let page = r.page
        if (!apercu) {
          garderCode(code)
          page = garderPage(code, r.page, instant)
        }
        setEtat({ vue: 'page', code, page, recueLe: instant.toISOString() })
        return
      }
      if (r.statut === 'inconnu') {
        if (!apercu) oublierClasse()
        setEtat({
          vue: 'saisie',
          message:
            origine === 'garde'
              ? 'Ce code ne marche plus : ton professeur l’a sans doute changé ou coupé. Demande-lui le nouveau code.'
              : 'Ce code ne correspond à aucune classe : vérifie-le avec ton professeur.',
        })
        return
      }
      const avis: Avis =
        r.statut === 'trop_essais'
          ? { sorte: 'trop-essais', texte: `Trop d’essais de code depuis ce réseau : réessaie dans ${Math.max(1, Math.ceil(r.reessayerDans / 60))} minute${r.reessayerDans > 60 ? 's' : ''}.` }
          : r.statut === 'absente'
            ? { sorte: 'absente', texte: 'La page de classe n’est pas encore activée sur le site.' }
            : { sorte: 'hors-ligne', texte: 'Pas de connexion au serveur pour l’instant.' }
      if (gardee) setEtat({ vue: 'page', code, page: gardee.page, recueLe: gardee.recueLe, avis })
      else if (origine === 'saisie' && r.statut === 'trop_essais') setEtat({ vue: 'saisie', message: avis.texte })
      else setEtat({ vue: 'indisponible', code, avis })
    },
    [apercu],
  )

  // Premier chargement : code de l'adresse (QR) ou code gardé sur l'appareil.
  useEffect(() => {
    if (etat.vue === 'chargement' && configure) void ouvrir(etat.code, codeUrl ? 'saisie' : 'garde')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois, au montage
  }, [])

  // La page reprend la main en revenant en ligne.
  useEffect(() => {
    const enLigne = () => {
      if (etat.vue === 'page' && etat.avis?.sorte === 'hors-ligne') void ouvrir(etat.code, 'garde')
      if (etat.vue === 'indisponible' && etat.avis.sorte === 'hors-ligne') void ouvrir(etat.code, 'garde')
    }
    window.addEventListener('online', enLigne)
    return () => window.removeEventListener('online', enLigne)
  }, [etat, ouvrir])

  // Titre de la classe : le focus y va quand la page s'ouvre après la saisie (lecteur d'écran).
  const vue = etat.vue
  useEffect(() => {
    if (vue === 'page') titreRef.current?.focus({ preventScroll: true })
  }, [vue])

  function quitter() {
    oublierClasse()
    setEtat({ vue: 'saisie', message: 'C’est fait : le code est oublié sur cet appareil.' })
  }

  let contenu: ReactNode
  if (!configure) {
    contenu = (
      <div className="cl-encadre" role="status">
        <p>
          <strong>Page de classe indisponible.</strong> Le site n’est pas relié à son serveur (configuration manquante). Les cours et les exercices restent ouverts depuis{' '}
          <Link to="/">l’accueil</Link>.
        </p>
      </div>
    )
  } else if (etat.vue === 'saisie') {
    contenu = <Saisie message={etat.message} onCode={(c) => void ouvrir(c, 'saisie')} />
  } else if (etat.vue === 'chargement') {
    contenu = etat.gardee ? (
      <VuePage page={pageAuJour(etat.gardee.page, dateLocale(maintenant))} code={etat.code} maintenant={maintenant} apercu={apercu} titreRef={titreRef} onQuitter={quitter} miseAJour />
    ) : (
      <p className="cl-chargement" role="status" aria-live="polite">
        Ouverture de la page de ta classe…
      </p>
    )
  } else if (etat.vue === 'indisponible') {
    contenu = (
      <div className="cl-encadre cl-encadre-attention" role="alert">
        <p>
          <strong>{etat.avis.texte}</strong> {etat.avis.sorte === 'hors-ligne' ? 'Vérifie ta connexion, puis réessaie.' : ''}
        </p>
        <p className="cl-boutons">
          <button type="button" className="cl-bouton" onClick={() => void ouvrir(etat.code, 'garde')}>
            Réessayer
          </button>
          {!apercu && (
            <button type="button" className="cl-bouton cl-bouton-discret" onClick={quitter}>
              Changer de code
            </button>
          )}
        </p>
      </div>
    )
  } else {
    contenu = (
      <VuePage
        page={pageAuJour(etat.page, dateLocale(maintenant))}
        code={etat.code}
        maintenant={maintenant}
        apercu={apercu}
        titreRef={titreRef}
        onQuitter={quitter}
        avis={etat.avis}
        recueLe={etat.recueLe}
        onReessayer={() => void ouvrir(etat.code, 'garde')}
        lireCours={!etat.avis}
      />
    )
  }

  return (
    <>
      <SiteHeader />
      <main className={`cl-page${configure && (etat.vue === 'page' || (etat.vue === 'chargement' && etat.gardee)) ? ' cl-page-classe' : ''}`}>{contenu}</main>
    </>
  )
}

/* ------------------------------------------------------------------------------- saisie du code */

function Saisie({ message, onCode }: { message?: string; onCode: (code: string) => void }) {
  const [valeur, setValeur] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const id = useId()
  const champ = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (message) champ.current?.focus()
  }, [message])

  function envoyer(e: FormEvent) {
    e.preventDefault()
    const err = erreurCodeClasse(valeur)
    setErreur(err)
    if (err) {
      champ.current?.focus()
      return
    }
    onCode(normaliserCodeClasse(valeur))
  }

  const aide = `${id}-aide`
  const err = `${id}-erreur`
  return (
    <>
      <p className="cl-surtitre">Page de classe</p>
      <h1 className="cl-titre">Rejoindre ma classe</h1>
      <p className="cl-chapeau">Ton professeur t’a donné un code ou un QR code. Tu ne le tapes qu’une fois : ensuite, la page de ta classe s’ouvre directement sur cet appareil.</p>
      {message && (
        <p className="cl-encadre cl-encadre-attention" role="status">
          {message}
        </p>
      )}
      <form className="cl-bloc" onSubmit={envoyer} noValidate>
        <div className="cl-champ">
          <label htmlFor={id}>Code de la classe</label>
          <input
            ref={champ}
            id={id}
            type="text"
            value={valeur}
            onChange={(e) => {
              setValeur(e.target.value)
              if (erreur) setErreur(null)
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="go"
            aria-describedby={erreur ? `${aide} ${err}` : aide}
            aria-invalid={erreur ? true : undefined}
          />
          <p id={aide} className="cl-aide">
            6 lettres ou chiffres ; les tirets et les espaces ne comptent pas.
          </p>
          {erreur && (
            <p id={err} className="cl-erreur" role="alert">
              {erreur}
            </p>
          )}
        </div>
        <button type="submit" className="cl-bouton cl-bouton-plein cl-pleine-largeur">
          Ouvrir la page de ma classe
        </button>
        <p className="cl-ou">ou</p>
        <p className="cl-qr">
          <IconeQr />
          <span>
            <strong>Tu as un QR code ?</strong> Scanne-le avec l’appareil photo de ton téléphone : la page de ta classe s’ouvre directement, sans rien taper.
          </span>
        </p>
      </form>
      <section className="cl-bloc" aria-labelledby={`${id}-rien`}>
        <h2 id={`${id}-rien`} className="cl-etiquette">
          <IconeBouclier /> Rien ne t’est demandé
        </h2>
        <ul className="cl-rien">
          <li>
            <span className="cl-coche" aria-hidden="true">
              ✓
            </span>
            <span>
              <strong>Aucun nom, aucune adresse, aucun compte.</strong> La page ne sait pas qui la lit.
            </span>
          </li>
          <li>
            <span className="cl-coche" aria-hidden="true">
              ✓
            </span>
            <span>
              Tu vois seulement ce que ton professeur <strong>publie</strong> : interros, devoirs, matière vue.
            </span>
          </li>
          <li>
            <span className="cl-coche" aria-hidden="true">
              ✓
            </span>
            <span>
              Le code est gardé <strong>sur cet appareil</strong>. Ce que tu fais sur le site (points lus, exercices, cartes) n’est jamais envoyé, ni à ton professeur ni à personne.
            </span>
          </li>
        </ul>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------- page de la classe */

/**
 * Page de la classe (04/12/2026, maquette A « Ma semaine d'abord » + deux emprunts à B) : en-tête de classe et UNE
 * phrase-résumé ; « Mes prochains jours » (frise : devoirs en tickets compacts avec la case « fait », interro en grande
 * carte de nuit) ; « Le chapitre en cours » (barre par point, ce que la classe a vu, ta progression, pastille de
 * l'interro) ; raccourcis (ordinateur) ; « Mes dernières séances » regroupées par chapitre. Ordinateur : deux colonnes.
 */
function VuePage({
  page,
  code,
  maintenant,
  apercu,
  titreRef,
  onQuitter,
  avis,
  recueLe,
  onReessayer,
  miseAJour = false,
  lireCours = false,
}: {
  lireCours?: boolean
  page: PageEleve
  code: string
  maintenant: Date
  apercu: boolean
  titreRef: RefObject<HTMLHeadingElement | null>
  onQuitter: () => void
  avis?: Avis
  recueLe?: string
  onReessayer?: () => void
  miseAJour?: boolean
}) {
  const aujourdhui = dateLocale(maintenant)
  const id = useId()
  const parQui = page.professeur ? `Publié par ${page.professeur}` : 'Publié par ton professeur'
  // Cases « J'ai fait mon devoir » : dans CE navigateur seulement ; l'aperçu du professeur ne garde rien.
  const [faits, setFaits] = useState<string[]>(() => (apercu ? [] : lireDevoirsFaits()))
  const basculerFait = useCallback(
    (cle: string, fait: boolean) => setFaits((liste) => (apercu ? avecFait(liste, cle, fait) : noterDevoirFait(cle, fait))),
    [apercu],
  )
  const version = useVersionStockage()
  // Progression personnelle (pages de chapitre), lecture seule ; jamais dans l'aperçu du professeur.
  const parcoursDe = useCallback(
    (niveau: string, slug: string): Parcours | null => {
      void version
      if (apercu) return null
      const c = findChapter(niveau, slug)
      return c ? lireParcours(c) : null
    },
    [apercu, version],
  )

  // Cours projetés publiés (0020) : lus seulement une fois la page confirmée par le serveur (jamais pour un code douteux).
  const cours = useCoursProjetes(code, lireCours)
  const chapitre = useMemo(() => (page.seances ? chapitreEnCours(page.seances) : null), [page.seances])
  const resume = resumeClasse({ interros: page.interros, devoirs: page.devoirs, faits, aujourdhui, chapitre: chapitre ? { titre: chapitre.titre } : null })
  const frise = page.interros === null && page.devoirs === null ? null : elementsFrise(page.interros, page.devoirs)
  const rienPublie = page.interros === null && page.devoirs === null && page.seances === null
  const prochaine = (page.interros ?? []).find((i) => i.date >= aujourdhui) ?? null
  const plein = Boolean(frise && frise.length > 0)

  return (
    <div className="cl-classe">
      {apercu && (
        <p className="cl-encadre cl-apercu" role="note">
          <strong>Aperçu professeur :</strong> exactement ce que voient vos élèves avec le code {codeAffiche(code)}. Rien n’est gardé sur cet appareil.
        </p>
      )}
      <section className="cl-tete" aria-labelledby={`${id}-classe`}>
        <div className="cl-tete-id">
          <span className="cl-tuile cl-tuile-classe">
            <Icone nom="classe" taille={28} />
          </span>
          <div>
            <p className="cl-tete-sur">Ma classe · Maths</p>
            <h1 className="cl-classe-nom" id={`${id}-classe`} ref={titreRef} tabIndex={-1}>
              {page.classe || 'Ma classe'}
            </h1>
          </div>
        </div>
        <div className="cl-tete-texte">
          {resume.length > 0 && (
            <p className="cl-resume">
              {resume.map((m, k) =>
                m.fort ? <strong key={k}>{m.t}</strong> : m.accent ? <span key={k} className="cl-resume-tps">{m.t}</span> : <span key={k}>{m.t}</span>,
              )}
            </p>
          )}
          <p className="cl-maj">
            {parQui} · {page.misAJour ? `mis à jour ${texteMiseAJour(page.misAJour, maintenant)}` : 'rien n’a encore été publié'}
            {miseAJour && <span className="cl-maj-encours"> · vérification des nouveautés…</span>}
          </p>
        </div>
      </section>

      {avis && (
        <div className={`cl-encadre ${avis.sorte === 'hors-ligne' ? 'cl-encadre-hors-ligne' : 'cl-encadre-attention'}`} role="status">
          <p>
            <strong>{avis.texte}</strong> Voici la dernière version vue sur cet appareil{recueLe ? `, reçue ${texteMiseAJour(recueLe, maintenant)}` : ''}.
          </p>
          {onReessayer && (
            <p className="cl-boutons">
              <button type="button" className="cl-bouton" onClick={onReessayer}>
                Réessayer
              </button>
            </p>
          )}
        </div>
      )}

      {rienPublie ? (
        <p className="cl-encadre">Ton professeur ne publie rien pour l’instant sur cette page.</p>
      ) : (
        <div className={`cl-deux ${plein ? 'plein' : 'calme'}${frise === null ? ' sans-frise' : ''}`}>
          {frise !== null && (
            <div className="cl-zone-frise">
              <ProchainsJours
                elements={frise}
                interrosPubliees={page.interros !== null}
                devoirsPublies={page.devoirs !== null}
                aujourdhui={aujourdhui}
                faits={faits}
                onFait={basculerFait}
                parcoursDe={parcoursDe}
              />
            </div>
          )}
          <div className="cl-zone-droite cl-pile">
            {chapitre && <CarteChapitre chapitre={chapitre} interros={page.interros} aujourdhui={aujourdhui} parcoursDe={parcoursDe} pasCompris={page.pasCompris} />}
            <Raccourcis chapitre={chapitre} prochaine={prochaine} aujourdhui={aujourdhui} />
          </div>
          {(page.seances !== null || cours.length > 0) && (
            <div className="cl-zone-seances cl-pile">
              {page.seances !== null && <DernieresSeances seances={page.seances} aujourdhui={aujourdhui} cours={cours} code={code} apercu={apercu} />}
              <CoursProjetes cours={cours} code={code} apercu={apercu} />
            </div>
          )}
        </div>
      )}

      <footer className="cl-pied-page">
        <p className="cl-confiance">
          <Icone nom="bouclier" taille={18} />
          <span>
            <strong>Rien ne t’est demandé, aucun nom.</strong> Cette page ne fait que lire ce que ton professeur publie ; elle ne sait pas qui tu es. Le code est gardé sur cet appareil. Rien
            n’est envoyé.
          </span>
        </p>
        <p className="cl-pied">
          <span>
            Code de la classe : <strong className="cl-code">{codeAffiche(code)}</strong>
          </span>
          {!apercu && (
            <button type="button" className="cl-lien" onClick={onQuitter}>
              Quitter cette classe sur cet appareil
            </button>
          )}
        </p>
      </footer>
    </div>
  )
}

/** Relit la progression quand elle change ailleurs (autre onglet, retour sur la page). */
function useVersionStockage(): number {
  const [v, setV] = useState(0)
  useEffect(() => {
    const plus = () => setV((x) => x + 1)
    const visible = () => {
      if (document.visibilityState === 'visible') plus()
    }
    window.addEventListener('storage', plus)
    document.addEventListener('visibilitychange', visible)
    return () => {
      window.removeEventListener('storage', plus)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [])
  return v
}

type ParcoursDe = (niveau: string, slug: string) => Parcours | null

/** Lien interne (navigation sans rechargement) ou externe (générateur encore sur plateforme-maths). */
function Lien({ href, className, children, ariaLabel }: { href: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  )
}

/** Générateurs d'un point (cartes « S'entraîner » de la section), d'après le contenu du chapitre. */
function generateursPoint(niveau: string, slug: string, sectionId: string): { id: string; titre: string; href: string }[] {
  const section = findChapter(niveau, slug)?.sections.find((s) => s.id === sectionId)
  if (!section) return []
  return section.blocks.flatMap((b) => (b.kind === 'entrainement' ? [{ id: b.generatorId, titre: b.title, href: generatorLink(b.chantier, b.generatorId) }] : []))
}

function Chevron() {
  return (
    <span className="cl-chev" aria-hidden="true">
      ›
    </span>
  )
}

function PuceDate({ iso, nuit = false }: { iso: string | null; nuit?: boolean }) {
  const m = iso ? morceauxDate(iso) : null
  return (
    <span className={`cl-puce-date${nuit ? ' nuit' : ''}`} aria-hidden="true">
      {m ? (
        <>
          <span className="j">{m.jour}</span>
          <span className="n">{m.numero}</span>
          <span className="m">{m.mois}</span>
        </>
      ) : (
        <>
          <span className="n">—</span>
          <span className="m">sans date</span>
        </>
      )}
    </span>
  )
}

/* ---------------------------------------------------------------- mes prochains jours */

function ProchainsJours({
  elements,
  interrosPubliees,
  devoirsPublies,
  aujourdhui,
  faits,
  onFait,
  parcoursDe,
}: {
  elements: ElementFrise[]
  interrosPubliees: boolean
  devoirsPublies: boolean
  aujourdhui: string
  faits: string[]
  onFait: (cle: string, fait: boolean) => void
  parcoursDe: ParcoursDe
}) {
  const id = useId()
  const n = elements.length
  const rien = interrosPubliees && devoirsPublies ? ' : ni interro, ni devoir.' : interrosPubliees ? ' : aucune interro.' : ' : aucun devoir.'
  const avecDevoirs = elements.some((e) => e.sorte === 'devoir')
  return (
    <section className={`cl-carte${n > 0 ? ' cl-semaine' : ''}`} aria-labelledby={`${id}-h`}>
      <h2 className="cl-h2" id={`${id}-h`}>
        <span className="cl-tuile ton-semaine">
          <Icone nom="calendrier" taille={22} />
        </span>
        Mes prochains jours
        {n > 0 && <span className="cl-h2-suite">{n} à venir</span>}
      </h2>
      {n === 0 ? (
        <p className="cl-rien">
          <Icone nom="soleil" taille={22} />
          <span>
            <b>Rien d’annoncé</b>
            {rien}
          </span>
        </p>
      ) : (
        <>
          <ol className="cl-frise">
            <li className="cl-jour cl-aujourdhui">
              <span className="cl-jour-point" aria-hidden="true" />
              <p>
                <b>Aujourd’hui</b> · {dateEleve(aujourdhui, aujourdhui).toLowerCase()}
              </p>
            </li>
            {elements.map((e, k) =>
              e.sorte === 'interro' ? (
                <li key={`i${k}`} className="cl-jour cl-jour-interro">
                  <PuceDate iso={e.date} nuit />
                  <CarteInterro interro={e.interro} aujourdhui={aujourdhui} parcoursDe={parcoursDe} />
                </li>
              ) : (
                <li key={`d${k}`} className="cl-jour">
                  <PuceDate iso={e.date} />
                  <TicketDevoir devoir={e.devoir} aujourdhui={aujourdhui} fait={faits.includes(e.cle)} onFait={(f) => onFait(e.cle, f)} />
                </li>
              ),
            )}
          </ol>
          {avecDevoirs && <p className="cl-legende-fait">« fait » : pour toi seul, gardé sur ce téléphone. Rien n’est envoyé.</p>}
        </>
      )}
    </section>
  )
}

/** Devoir en ticket compact (emprunt à B) : « Devoir », texte du professeur, « dans 3 jours », exercice joint en lien
 * discret, case « fait » de 48 px (gardée sur l'appareil, jamais envoyée). */
function TicketDevoir({ devoir, aujourdhui, fait, onFait }: { devoir: DevoirPublie; aujourdhui: string; fait: boolean; onFait: (fait: boolean) => void }) {
  const quand = devoir.pour ? `pour ${dateEleve(devoir.pour, aujourdhui).toLowerCase()}` : 'sans date de remise'
  const nom = devoir.texte.trim().split('\n')[0].slice(0, 80)
  return (
    <article className={`cl-ticket${fait ? ' est-fait' : ''}`}>
      <div className="cl-ticket-corps">
        <p className="cl-ticket-k">
          {fait ? '✓ Devoir fait' : 'Devoir'}
          <span className="cl-sr"> {quand}</span>
        </p>
        {devoir.texte && <p className="cl-ticket-t">{insecables(devoir.texte)}</p>}
        <p className="cl-ticket-dans">
          {devoir.pour ? dansJours(devoir.pour, aujourdhui) : devoir.donne_le ? `donné le ${dateEleve(devoir.donne_le, aujourdhui).replace(/^\S+ /, '')}, sans date de remise` : 'sans date de remise'}
        </p>
        {devoir.generateurs.map((g) => (
          <Lien key={g.id} href={generatorLink(devoir.niveau || '6e-6h', g.id)} className="cl-ticket-gen" ariaLabel={`Exercice joint : ${g.titre} (${g.id})`}>
            <Icone nom="entrainer" taille={16} />
            <span>Exercice : {g.titre}</span>
            <Chevron />
          </Lien>
        ))}
      </div>
      <label className="cl-fait">
        <input type="checkbox" className="cl-fait-input" checked={fait} onChange={(e) => onFait(e.target.checked)} aria-label={`J’ai fait mon devoir${nom ? ` : ${nom}` : ''} (${quand}) — pour toi seul, gardé sur ce téléphone`} />
        <span className="cl-fait-case" aria-hidden="true">
          <Icone nom="coche" taille={16} epaisseur={3.2} />
        </span>
        <span className="cl-fait-t" aria-hidden="true">
          fait
        </span>
      </label>
    </article>
  )
}

/** Texte du professeur affiché tel quel, avec l'espace insécable française devant « : ; ? ! » et dans « … ». */
const insecables = (t: string) => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')

const JOURS_COURTS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']
const jourCourt = (iso: string) => `${JOURS_COURTS[new Date(`${iso}T12:00:00Z`).getUTCDay()]}. ${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`
const MAX_EXERCICES_VISIBLES = 4

/** Grande carte de nuit de l'interro (A) : points à savoir avec l'état de l'élève, exercices, « Préparer mon interro ». */
function CarteInterro({ interro, aujourdhui, parcoursDe }: { interro: InterroPubliee; aujourdhui: string; parcoursDe: ParcoursDe }) {
  const id = useId()
  const [tous, setTous] = useState(false)
  const chapitres = chapitresInterro(interro).filter((c) => c.points.length > 0 || c.titre)
  const n = joursAvant(interro.date, aujourdhui)
  const titre = chapitres.map((c) => separerNumero(c.titre).titre).filter(Boolean).join(' et ') || 'Mathématiques'
  const niveau = chapitres.find((c) => c.niveau)?.niveau ?? interro.niveau
  const vus = new Set<string>()
  const exercices = (interro.chapitres ? chapitres.flatMap((c) => c.points.flatMap((p) => p.exercices)) : interro.generateurs).filter((g) => (vus.has(g.id) ? false : (vus.add(g.id), true)))
  const quiz = interro.chapitres ? [...new Set(chapitres.flatMap((c) => c.connaitre ?? []))] : []
  const visibles = tous ? exercices : exercices.slice(0, MAX_EXERCICES_VISIBLES)
  const plan = lienPlanRevision(interro)
  return (
    <article className="cl-interro" aria-labelledby={`${id}-t`}>
      <div className="cl-interro-haut">
        <div>
          <span className="cl-tag-interro">
            <Icone nom="interro" taille={14} epaisseur={2.2} />
            {nomInterro(interro)}
            {interro.heure ? ` · ${interro.heure}` : ''}
          </span>
          <h3 className="cl-interro-titre" id={`${id}-t`}>
            <span className="cl-sr">{nomInterro(interro)} : </span>
            {titre}
          </h3>
          <p className="cl-interro-date">
            {dateEleve(interro.date, aujourdhui)}
            {interro.avant && <span className="cl-change">date changée — avant : {jourCourt(interro.avant)}</span>}
          </p>
        </div>
        <p className="cl-decompte" aria-label={dansJours(interro.date, aujourdhui)}>
          {n >= 2 ? (
            <>
              <span aria-hidden="true">dans</span>
              <b aria-hidden="true">{n}</b>
              <span aria-hidden="true">jours</span>
            </>
          ) : (
            <b className="mot" aria-hidden="true">
              {n <= 0 ? 'aujourd’hui' : 'demain'}
            </b>
          )}
        </p>
      </div>
      {chapitres.some((c) => c.points.length > 0) && (
        <>
          <p className="cl-sous">À savoir</p>
          <ol className="cl-points-interro">
            {chapitres.flatMap((c) => {
              const p = parcoursDe(c.niveau, c.chapitre)
              const tete =
                chapitres.length > 1
                  ? [
                      <li key={`${c.chapitre}-t`} className="cl-pi-chap" aria-hidden="true">
                        {separerNumero(c.titre).titre}
                      </li>,
                    ]
                  : []
              return [
                ...tete,
                ...c.points.map((pt) => {
                  const href = lienEtape(c.niveau, c.chapitre, pt.id)
                  const etat = etatPoint(pt.id, p)
                  return (
                    <li key={`${c.chapitre}-${pt.id}`}>
                      <span className="num" aria-hidden="true">
                        {pt.numero || '•'}
                      </span>
                      <span className="txt">
                        {href ? (
                          <Lien href={href}>
                            <span className="cl-sr">{pt.numero > 0 ? `Point ${pt.numero}` : 'Point'} : </span>
                            <RichText text={pt.titre} />
                          </Lien>
                        ) : (
                          <RichText text={pt.titre} />
                        )}
                        {pt.precision && (
                          <span className="cl-precision-nuit">
                            <RichText text={pt.precision} />
                          </span>
                        )}
                      </span>
                      {etat && <span className={`cl-etat-nuit ${etat}`}>{etat === 'compris' ? '✓ compris' : 'en cours'}</span>}
                    </li>
                  )
                }),
              ]
            })}
          </ol>
        </>
      )}
      {(exercices.length > 0 || quiz.length > 0) && (
        <>
          <p className="cl-sous">Pour t’entraîner</p>
          <ul className="cl-gens">
            {visibles.map((g) => (
              <li key={g.id}>
                <Lien href={generatorLink(niveau, g.id)} className="cl-gen">
                  <span className="ic">
                    <Icone nom="entrainer" taille={18} />
                  </span>
                  <span className="t">
                    <small>
                      Exercice · <span className="cl-gen-id">{g.id}</span>
                    </small>
                    {g.titre}
                  </span>
                  <Chevron />
                </Lien>
              </li>
            ))}
            {quiz.map((q) => (
              <li key={q}>
                <Lien href={generatorLink(niveau, q)} className="cl-gen">
                  <span className="ic">
                    <Icone nom="entrainer" taille={18} />
                  </span>
                  <span className="t">
                    <small>
                      Connaître · <span className="cl-gen-id">{q}</span>
                    </small>
                    Quiz vrai ou faux
                  </span>
                  <Chevron />
                </Lien>
              </li>
            ))}
          </ul>
          {exercices.length > MAX_EXERCICES_VISIBLES && (
            <button type="button" className="cl-plus-nuit" aria-expanded={tous} onClick={() => setTous((t) => !t)}>
              {tous ? 'Moins d’exercices' : `Voir les ${exercices.length - MAX_EXERCICES_VISIBLES} autres exercices`}
            </button>
          )}
        </>
      )}
      {plan && (
        <Lien href={plan} className="cl-bouton cl-bouton-plein cl-pleine-largeur cl-preparer">
          <Icone nom="interro" taille={20} />
          Préparer mon interro
          <Chevron />
        </Lien>
      )}
    </article>
  )
}

/* ---------------------------------------------------------------- le chapitre en cours */

function CarteChapitre({
  chapitre,
  interros,
  aujourdhui,
  parcoursDe,
  pasCompris,
}: {
  chapitre: ChapitreEnCours
  interros: InterroPubliee[] | null
  aujourdhui: string
  parcoursDe: ParcoursDe
  pasCompris: boolean
}) {
  const id = useId()
  // « Mon ordre des points » (0023) : points dans l'ordre du professeur, sans les points masqués pour la classe.
  const trouve = findChapter(chapitre.niveau, chapitre.chapitre)
  const contenu = trouve ? chapitreDuSite(trouve, ordrePointsDuSite()) : undefined
  const ids = contenu ? contenu.sections.map((s) => s.id) : chapitre.points.map((p) => p.id)
  const total = ids.length
  const vus = new Set(chapitre.points.map((p) => p.id))
  const p = parcoursDe(chapitre.niveau, chapitre.chapitre)
  const compris = p ? p.lues.filter((x) => ids.includes(x)).length : 0
  const segments = segmentsChapitre(ids, vus, p)
  const rang = rangClasse(ids, vus)
  const nbVus = ids.filter((x) => vus.has(x)).length
  const reprise = pointReprise(ids, vus, p)
  const numeroReprise = reprise ? (contenu?.sections.find((s) => s.id === reprise)?.number ?? chapitre.points.find((x) => x.id === reprise)?.numero ?? 0) : 0
  const genReprise = reprise ? generateursPoint(chapitre.niveau, chapitre.chapitre, reprise)[0] : undefined
  const interro = pointsInterro(interros, chapitre.niveau, chapitre.chapitre, aujourdhui)
  const titre = contenu ? contenu.title : chapitre.titre
  const dejaCommence = Boolean(p && (p.lues.length > 0 || p.derniere))
  const lienReprise = reprise ? lienEtape(chapitre.niveau, chapitre.chapitre, reprise) : null
  const lienChapitre = contenu ? `/${chapitre.niveau}/${chapitre.chapitre}` : null
  const lienPasCompris = pasCompris && lienReprise ? `/${chapitre.niveau}/${chapitre.chapitre}?aides=1#${reprise}` : null
  const droite = total > 0 && rang / total > 0.55
  const resumeBarre = `Toi : ${compris} point${compris > 1 ? 's' : ''} compris. Ta classe : ${nbVus} point${nbVus > 1 ? 's' : ''} vu${nbVus > 1 ? 's' : ''} sur ${total}.`
  return (
    <section className="cl-carte cl-chapitre" aria-labelledby={`${id}-t`}>
      <h2 className="cl-h2">
        <span className="cl-tuile ton-cours">
          <Icone nom="cours" taille={22} />
        </span>
        Le chapitre en cours
      </h2>
      {chapitre.numero && <p className="cl-chap-sur">Chapitre {chapitre.numero}</p>}
      <h3 className="cl-chap-titre" id={`${id}-t`}>
        <RichText text={titre} />
      </h3>
      {total > 0 && (
        <div className="cl-progression">
          <div className="cl-segments" role="img" aria-label={resumeBarre} style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
            {segments.map((s, k) => (
              <span key={k} className={s} />
            ))}
          </div>
          {rang > 0 && (
            <div className="cl-repere" aria-hidden="true">
              <span className={droite ? 'droite' : ''} style={{ left: `${((rang - 0.5) / total) * 100}%` }}>
                ta classe en est ici
              </span>
            </div>
          )}
          <p className="cl-legende" aria-hidden="true">
            <span>
              <i className="lg-ok" />
              <b>Toi</b> : {compris} point{compris > 1 ? 's' : ''} compris
            </span>
            <span>
              <i className="lg-c" />
              <b>Ta classe</b> : {nbVus} point{nbVus > 1 ? 's' : ''} vu{nbVus > 1 ? 's' : ''} sur {total}
            </span>
          </p>
        </div>
      )}
      {chapitre.points.length > 0 && (
        <>
          <p className="cl-points-titre">Vus en classe</p>
          <ol className="cl-points">
            {chapitre.points.map((pt) => {
              const etat = etatPoint(pt.id, p)
              const href = lienEtape(chapitre.niveau, chapitre.chapitre, pt.id)
              const corps = (
                <>
                  <span className={`cl-pastille ${etat === 'compris' ? 'ok' : etat === 'en-cours' ? 'cours' : ''}`} aria-hidden="true">
                    {etat === 'compris' ? <Icone nom="coche" taille={16} epaisseur={3} /> : pt.numero || '•'}
                  </span>
                  <span className="cl-point-nom">
                    <span className="cl-sr">{pt.numero > 0 ? `Point ${pt.numero}` : 'Point'} : </span>
                    <RichText text={pt.titre} />
                    <span className="cl-point-meta">
                      {etat && <span className={`cl-pill ${etat === 'compris' ? 'ok' : 'cours'}`}>{etat === 'compris' ? '✓ compris' : 'en cours'}</span>}
                      {interro?.ids.has(pt.id) && <span className="cl-pill interro">{interro.libelle}</span>}
                      <small>vu en classe {vuLe(pt.vuLe, aujourdhui)}</small>
                    </span>
                  </span>
                </>
              )
              return (
                <li key={pt.id}>
                  {href ? (
                    <Lien href={href} className={`cl-point${etat === 'en-cours' ? ' en-cours' : ''}`}>
                      {corps}
                    </Lien>
                  ) : (
                    <span className="cl-point">{corps}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </>
      )}
      {(lienReprise || genReprise) && (
        <div className="cl-actions">
          {lienReprise && (
            <Lien href={lienReprise} className="cl-bouton cl-bouton-plein">
              {dejaCommence ? 'Reprendre' : 'Commencer'} au point{numeroReprise > 0 ? ` ${numeroReprise}` : ''}
              <Chevron />
            </Lien>
          )}
          {genReprise && (
            <Lien href={genReprise.href} className="cl-bouton" ariaLabel={`M’entraîner sur ce point : ${genReprise.titre}`}>
              <Icone nom="entrainer" taille={20} />
              M’entraîner sur ce point
            </Lien>
          )}
        </div>
      )}
      <p className="cl-note">
        <Icone nom="cadenas" taille={16} epaisseur={2} />
        Ta progression reste sur cet appareil. Rien n’est envoyé.
      </p>
      {(lienChapitre || lienPasCompris) && (
        <div className="cl-chap-pied">
          {lienChapitre && (
            <Lien href={lienChapitre} className="cl-lien-texte discret">
              Voir les {total} points du chapitre
            </Lien>
          )}
          {lienPasCompris && (
            <Lien href={lienPasCompris} className="cl-lien-texte">
              <Icone nom="message" taille={18} />
              Un point pas clair ? Prévenir sans mon nom
            </Lien>
          )}
        </div>
      )}
    </section>
  )
}

/** Raccourcis de l'ordinateur (sur téléphone, la barre du bas les porte déjà : masqués en CSS). */
function Raccourcis({ chapitre, prochaine, aujourdhui }: { chapitre: ChapitreEnCours | null; prochaine: InterroPubliee | null; aujourdhui: string }) {
  const entrainer = chapitre ? `/entrainer?niveau=${chapitre.niveau}&chapitre=${chapitre.chapitre}` : '/entrainer'
  const plan = (prochaine && lienPlanRevision(prochaine)) || '/suivi/plan'
  return (
    <nav className="cl-raccourcis" aria-label="Raccourcis">
      <Link className="cl-porte" to={entrainer}>
        <span className="cl-tuile ton-entrainer">
          <Icone nom="entrainer" taille={24} />
        </span>
        <span className="cl-porte-corps">
          <span className="cl-porte-titre">M’entraîner</span>
          <span className="cl-porte-texte">Des exercices corrigés pas à pas.</span>
        </span>
        <Chevron />
      </Link>
      <Link className="cl-porte" to={plan}>
        <span className="cl-tuile ton-interro">
          <Icone nom="interro" taille={24} />
        </span>
        <span className="cl-porte-corps">
          <span className="cl-porte-titre">Préparer mon interro</span>
          <span className="cl-porte-texte">{prochaine ? `Ton plan de révision jusqu’à ${quandJour(prochaine.date, aujourdhui).replace(/ \(.*\)$/, '')}.` : 'Un plan de révision jour par jour.'}</span>
        </span>
        <Chevron />
      </Link>
    </nav>
  )
}

/* ---------------------------------------------------------------- mes dernières séances */

function dateCourte(iso: string): string {
  const m = morceauxDate(iso)
  return m ? `${m.jour.charAt(0).toUpperCase()}${m.jour.slice(1)} ${m.numero} ${m.mois}` : iso
}

/** Lien « Revoir le cours de ce jour » (cours projeté publié pour cette classe, ce chapitre et ce jour). */
function LienCoursDuJour({ id, code, apercu }: { id: string; code: string; apercu: boolean }) {
  return (
    <Link to={`/classe/cours/${id}`} state={{ code, apercu }} className="cl-puce cl-revoir-cours">
      <Icone nom="cours" taille={18} />
      Revoir le cours de ce jour
    </Link>
  )
}

function GroupesSeances({ groupes, aujourdhui, cours, code, apercu }: { groupes: GroupeSeances[]; aujourdhui: string; cours: CoursProjete[]; code: string; apercu: boolean }) {
  return groupes.map((g, k) => (
    <div key={k} className="cl-groupe">
      <h3 className="cl-groupe-titre">
        {g.titre || 'Séance'}
        {g.enCours && <span className="cl-pill cours">en cours</span>}
      </h3>
      {g.seances.map((s, j) => (
        <LigneSeance key={j} s={s} aujourdhui={aujourdhui} cours={coursDuJour(cours, s)} code={code} apercu={apercu} />
      ))}
    </div>
  ))
}

function DernieresSeances({ seances, aujourdhui, cours, code, apercu }: { seances: SeancePubliee[]; aujourdhui: string; cours: CoursProjete[]; code: string; apercu: boolean }) {
  const id = useId()
  const groupes = groupesSeances(seances)
  // « Voir les séances précédentes » (09/12/2026) : toute l'année publiée, par tranches de 15, repliable.
  const [nombre, setNombre] = useState(0)
  const prec = groupesPrecedentes(seances, nombre)
  const total = groupesPrecedentes(seances, 0).total
  const listeRef = useRef<HTMLDivElement>(null)
  return (
    <section className="cl-carte" aria-labelledby={`${id}-h`}>
      <h2 className="cl-h2" id={`${id}-h`}>
        <span className="cl-tuile ton-seances">
          <Icone nom="chrono" taille={22} />
        </span>
        Mes dernières séances
      </h2>
      {groupes.length === 0 ? (
        <p className="cl-vide">Aucune séance publiée pour l’instant.</p>
      ) : (
        <GroupesSeances groupes={groupes} aujourdhui={aujourdhui} cours={cours} code={code} apercu={apercu} />
      )}
      {total > 0 && (
        <div className="cl-precedentes">
          {nombre > 0 && (
            <div className="cl-precedentes-liste" id={`${id}-prec`} ref={listeRef} tabIndex={-1} aria-label="Séances précédentes">
              <p className="cl-precedentes-titre">Séances précédentes</p>
              <GroupesSeances groupes={prec.groupes} aujourdhui={aujourdhui} cours={cours} code={code} apercu={apercu} />
            </div>
          )}
          <p className="cl-boutons cl-precedentes-boutons">
            {nombre === 0 ? (
              <button
                type="button"
                className="cl-bouton"
                aria-expanded={false}
                aria-controls={`${id}-prec`}
                onClick={() => {
                  setNombre(TRANCHE_SEANCES)
                  window.setTimeout(() => listeRef.current?.focus({ preventScroll: true }), 0)
                }}
              >
                Voir les séances précédentes ({total})
              </button>
            ) : (
              <>
                {prec.montrees < total && (
                  <button type="button" className="cl-bouton" onClick={() => setNombre((n) => n + TRANCHE_SEANCES)}>
                    Voir plus ({total - prec.montrees} encore)
                  </button>
                )}
                <button type="button" className="cl-bouton cl-bouton-discret" aria-expanded aria-controls={`${id}-prec`} onClick={() => setNombre(0)}>
                  Masquer les séances précédentes
                </button>
              </>
            )}
          </p>
        </div>
      )}
    </section>
  )
}

function LigneSeance({ s, aujourdhui, cours, code, apercu }: { s: SeancePubliee; aujourdhui: string; cours: string | null; code: string; apercu: boolean }) {
  return (
              <div className="cl-seance">
                <p className="cl-seance-date">
                  <span className="d">{dateCourte(s.date)}</span>
                  {s.heure && <span className="cl-heure">{s.heure}</span>}
                  <span className="cl-sr">{` (${vuLe(s.date, aujourdhui)})`}</span>
                </p>
                {s.etapes.length === 0 ? (
                  <p className="cl-precision">Exercices en classe.</p>
                ) : (
                  s.etapes.map((e) => {
                    const href = lienEtape(s.niveau, s.chapitre, e.id)
                    const gen = generateursPoint(s.niveau, s.chapitre, e.id)[0]
                    const precision = precisionSeance(e.precision)
                    return (
                      <div key={e.id} className="cl-seance-pt">
                        <p className="cl-seance-point">
                          {e.numero > 0 && <span className="n">{e.numero}.</span>}
                          <RichText text={e.titre} />
                        </p>
                        {precision && (
                          <p className="cl-precision">
                            <RichText text={precision} />
                          </p>
                        )}
                        {(href || gen) && (
                          <div className="cl-seance-actions">
                            {href && (
                              <Lien href={href} className="cl-puce" ariaLabel={`Revoir le ${motPoint(e.numero, e.titre)}`}>
                                <Icone nom="cours" taille={18} />
                                Revoir le point
                              </Lien>
                            )}
                            {gen && (
                              <Lien href={gen.href} className="cl-puce entrainer" ariaLabel={`M’entraîner sur le ${motPoint(e.numero, e.titre)} : ${gen.titre}`}>
                                <Icone nom="entrainer" taille={18} />
                                M’entraîner
                              </Lien>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
                {cours && (
                  <div className="cl-seance-actions">
                    <LienCoursDuJour id={cours} code={code} apercu={apercu} />
                  </div>
                )}
              </div>
  )
}

/** « Cours projetés » : les projections annotées publiées par le professeur (par chapitre, plus récentes d'abord). */
function CoursProjetes({ cours, code, apercu }: { cours: CoursProjete[]; code: string; apercu: boolean }) {
  const id = useId()
  const groupes = coursParChapitre(cours)
  if (groupes.length === 0) return null
  return (
    <section className="cl-carte cl-cours-projetes" aria-labelledby={`${id}-h`}>
      <h2 className="cl-h2" id={`${id}-h`}>
        <span className="cl-tuile ton-seances">
          <Icone nom="cours" taille={22} />
        </span>
        Cours projetés
      </h2>
      <p className="cl-precision">Les diapos du cours avec ce que ton professeur a écrit au tableau.</p>
      {groupes.map((g) => (
        <div key={g.chapitre} className="cl-groupe">
          <h3 className="cl-groupe-titre">{g.titre || 'Cours'}</h3>
          <ul className="cl-cours-liste">
            {g.cours.map((c) => (
              <li key={c.id}>
                <Link to={`/classe/cours/${c.id}`} state={{ code, apercu }} className="cl-puce cl-revoir-cours">
                  <Icone nom="cours" taille={18} />
                  {dateCourte(c.jour)}
                  {c.pdf && <span className="cl-cours-pdf"> · PDF</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

/** Cours projetés publiés pour la classe (0020) : lus par le code, une fois la page ouverte. */
function useCoursProjetes(code: string, actif: boolean): CoursProjete[] {
  const [cours, setCours] = useState<CoursProjete[]>([])
  useEffect(() => {
    if (!actif) return
    let vivant = true
    void (async () => {
      const client = await chargerSupabase()
      if (!client) return
      const { lireCoursProjetes } = await import('../lib/projection/publicationsCours')
      const r = await lireCoursProjetes(client, code)
      if (vivant && r.statut === 'ok') setCours(r.cours)
    })()
    return () => {
      vivant = false
    }
  }, [code, actif])
  return cours
}

/* ------------------------------------------------------------------------------- icônes */

const TRACES: Record<string, ReactNode> = {
  classe: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.4c1.6.6 2.7 2.2 3 4.6" />
    </>
  ),
  cours: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  entrainer: (
    <>
      <path d="M15.5 4.5 19.5 8.5 9 19H5v-4L15.5 4.5Z" />
      <path d="M13 7l4 4" />
    </>
  ),
  interro: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" />
    </>
  ),
  chrono: <path d="M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 9.5V13l2.5 2M10 3.5h4" />,
  calendrier: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  bouclier: (
    <>
      <path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6l-7-2.5Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  coche: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  cadenas: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  message: <path d="M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z" />,
  soleil: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
    </>
  ),
}

function Icone({ nom, taille = 24, epaisseur = 1.9 }: { nom: keyof typeof TRACES; taille?: number; epaisseur?: number }) {
  return (
    <svg className="cl-icone" width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={epaisseur} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {TRACES[nom]}
    </svg>
  )
}

function IconeBouclier() {
  return <Icone nom="bouclier" taille={18} epaisseur={2} />
}

function IconeQr() {
  return (
    <span className="cl-icone-qr">
      <Icone nom="qr" taille={22} epaisseur={2} />
    </span>
  )
}
