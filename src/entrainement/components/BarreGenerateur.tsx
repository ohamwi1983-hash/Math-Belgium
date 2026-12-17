import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { estClos, estConsultable, useEtatCadre, useStoreCadre } from "./cadreGenerateur";
import { BoutonLecture } from "../../components/lecture/BoutonLecture";
import { AidePage } from "../../components/eleve/AidePage";

interface Props {
  /** Lien vers le chapitre (et la section qui renvoie vers ce générateur, voir `EntrainementPage`). */
  lienChapitre: string;
  /** Texte complet du lien de retour, pour les lecteurs d'écran et l'infobulle. */
  libelleRetour: string;
  /** Ligne « niveau · chapitre », en petit. */
  contexte: string;
  /** Origine connue (`?depuis=`, `lib/retourGenerateur.ts`) : « ‹ » ouvre un petit menu à DEUX choix au lieu du lien. */
  choix?: ChoixRetour[];
  /** Générateur projeté en classe (`?projection=1`) : ni « ‹ » (on ferme depuis la projection) ni « Aa » (la taille se
   * règle par A− / A+ de la projection). */
  projection?: boolean;
  /** Interrupteur « Pas à pas ⁄ Énoncé complet » (`BasculeMode`, 17/12/2026) : placé après « niveau · chapitre » ; absent
   * pour un générateur sans adaptateur papier. */
  bascule?: ReactNode;
}

export interface ChoixRetour {
  to: string;
  /** État de navigation (`{ exercice }` : la carte du générateur est ramenée à l'écran à l'arrivée). */
  state?: unknown;
  libelle: string;
  /** Petite ligne sous le libellé (titre du point, nom de la liste). */
  detail?: string;
}

const FLECHE = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * « ‹ » à deux choix (demande du professeur du 01/12/2026) : popover ancré sous le bouton (≥ 640 px) ou feuille du bas
 * avec voile (téléphone). Rendu par portail dans `.entrainement` (la barre collante est un contexte d'empilement de
 * z-index 300 : la feuille du bas passerait sous la barre fixe [Aide][Valider]). Focus sur le premier choix, Tab tourne
 * entre les deux, Échap / clic à côté ferme et rend le focus au bouton.
 */
function RetourAChoix({ choix, libelleRetour }: { choix: ChoixRetour[]; libelleRetour: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [hote, setHote] = useState<HTMLElement | null>(null);
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null);
  const boutonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const fermer = useCallback((rendreFocus: boolean) => {
    setOuvert(false);
    if (rendreFocus) boutonRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!ouvert) return;
    const placer = () => {
      const r = boutonRef.current?.getBoundingClientRect();
      if (r) setPlace({ top: r.bottom + 8, left: r.left });
    };
    placer();
    setHote(boutonRef.current?.closest<HTMLElement>(".entrainement") ?? document.body);
    window.addEventListener("resize", placer);
    window.addEventListener("scroll", placer, { passive: true });
    return () => {
      window.removeEventListener("resize", placer);
      window.removeEventListener("scroll", placer);
    };
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert || !hote) return;
    const liens = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []);
    liens()[0]?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        fermer(true);
      } else if (e.key === "Tab") {
        const l = liens();
        if (!l.length) return;
        const i = l.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        l[(i + (e.shiftKey ? l.length - 1 : 1) + l.length) % l.length]?.focus();
      }
    };
    const surPointeur = (e: PointerEvent) => {
      const cible = e.target as Node;
      if (menuRef.current?.contains(cible) || boutonRef.current?.contains(cible)) return;
      fermer(true);
    };
    document.addEventListener("keydown", surTouche, true);
    document.addEventListener("pointerdown", surPointeur, true);
    return () => {
      document.removeEventListener("keydown", surTouche, true);
      document.removeEventListener("pointerdown", surPointeur, true);
    };
  }, [ouvert, hote, fermer]);

  return (
    <>
      <button
        ref={boutonRef}
        type="button"
        className="gen-barre-retour"
        aria-label={`${libelleRetour} : choisir où revenir`}
        title="Revenir…"
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        aria-controls={ouvert ? id : undefined}
        onClick={() => (ouvert ? fermer(true) : setOuvert(true))}
      >
        {FLECHE}
      </button>
      {ouvert &&
        hote &&
        createPortal(
          <>
            <div className="gen-retour-voile" aria-hidden="true" />
            <div
              ref={menuRef}
              id={id}
              className="gen-retour-menu no-export"
              role="dialog"
              aria-labelledby={`${id}-titre`}
              style={place ? ({ "--menu-top": `${place.top}px`, "--menu-left": `${place.left}px` } as CSSProperties) : undefined}
            >
              <p className="gen-retour-titre" id={`${id}-titre`}>
                Où veux-tu aller&nbsp;?
              </p>
              {choix.map((c, i) => (
                <Link key={i} className={`gen-retour-choix${i === 0 ? " gen-retour-choix-1" : ""}`} to={c.to} state={c.state}>
                  <span className="gen-retour-texte">
                    <span className="gen-retour-libelle">{c.libelle}</span>
                    {c.detail && <span className="gen-retour-detail">{c.detail}</span>}
                  </span>
                  <span className="gen-retour-fleche" aria-hidden="true">
                    ›
                  </span>
                </Link>
              ))}
            </div>
          </>,
          hote,
        )}
    </>
  );
}

const LIBELLES: Record<string, string> = {
  correcte: "réussi",
  aide: "réussi avec aide",
  revele: "réponse révélée",
  courante: "en cours",
  "a-venir": "à venir",
  "sans-objet": "sans objet",
};

/**
 * Barre du haut de la page d'un générateur (maquette A) : une seule ligne — retour au chapitre
 * (cible ≥ 44 px), « niveau · chapitre » en petit, progression des étapes en segments et « Étape n / N ».
 * Remplace le fil d'Ariane, le lien de retour sur deux lignes, le surtitre et la ligne du chapitre ;
 * le `<h1>` du générateur reste dans la page, juste en dessous.
 *
 * Les segments sont ceux que le générateur publie via `ProgressionPuces` (mêmes états, mêmes
 * couleurs : vert juste, jaune juste avec aide, rouge révélée, orange en cours). Un segment clos reste
 * cliquable quand le générateur a une fiche (même `onSegmentClick` qu'avant) : zone de toucher de toute
 * la hauteur de la barre de progression, pas seulement le trait de 6 px.
 *
 * Retour (01/12/2026) : origine connue (`choix`, voir `lib/retourGenerateur.ts`) → « ‹ » ouvre `RetourAChoix`
 * (liste des exercices / point du cours) ; sinon le lien d'avant vers le point du cours.
 *
 * Bouton « ? » (aide de la page, `AidePage`, 12/12/2026) puis bouton « Aa » (confort de lecture, côté élève, lot G) en bout de barre : il ouvre le panneau commun
 * (taille, police, couleurs…), qui s'applique aussi au générateur (`confortLecture.css`).
 */
export function BarreGenerateur({ lienChapitre, libelleRetour, contexte, choix, projection = false, bascule }: Props) {
  const { segments, consultable } = useEtatCadre();
  const store = useStoreCadre();
  const total = segments?.length ?? 0;
  const indexCourant = segments ? segments.findIndex((s) => s === "courante") : -1;
  const etape = total === 0 ? 0 : indexCourant >= 0 ? indexCourant + 1 : Math.min(total, segments!.filter(estClos).length + 1);

  return (
    <div className={`gen-barre no-export${projection ? " gen-barre-projection" : ""}`}>
      {projection ? null : choix && choix.length > 1 ? (
        <RetourAChoix choix={choix} libelleRetour={libelleRetour} />
      ) : (
        <Link className="gen-barre-retour" to={lienChapitre} aria-label={libelleRetour} title={libelleRetour}>
          {FLECHE}
        </Link>
      )}
      <div className="gen-barre-milieu">
        <p className="gen-barre-contexte">{contexte}</p>
        {segments && total > 0 && (
          <div className="gen-barre-segments" role="list" aria-label="Progression des étapes">
            {segments.map((etat, index) => {
              const libelle = `Étape ${index + 1} : ${LIBELLES[etat] ?? etat}`;
              return consultable && store && estConsultable(etat) ? (
                <button
                  key={index}
                  type="button"
                  role="listitem"
                  className={`gen-segment gen-segment-${etat} gen-segment-cliquable`}
                  onClick={() => store.revoir(index)}
                  aria-label={`Revoir l'écran ${index + 1} (${LIBELLES[etat]})`}
                  title={`Revoir l'écran ${index + 1}`}
                />
              ) : (
                <span key={index} role="listitem" className={`gen-segment gen-segment-${etat}`} aria-label={libelle} aria-current={etat === "courante" ? "step" : undefined} />
              );
            })}
          </div>
        )}
      </div>
      {bascule}
      {total > 0 && (
        <p className="gen-barre-etape">
          Étape {etape}&nbsp;/&nbsp;{total}
        </p>
      )}
      {/* Aide « ? » (12/12/2026) : deux phrases + « En savoir plus » (fiche « Faire un exercice », ou « Je bloque » quand le bouton est là). */}
      {!projection && <AidePage variante="generateur" />}
      {!projection && <BoutonLecture variante="etape" />}
    </div>
  );
}
