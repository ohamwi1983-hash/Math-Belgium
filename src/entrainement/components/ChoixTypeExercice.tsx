import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { repriseUtilisee, varianteEnAttente } from "../export/exerciceAffiche";
import {
  choixValide,
  choixVide,
  estAuHasard,
  facettesDe,
  libelleHasard,
  resumeChoix,
  idsCompatibles,
  tirerId,
  titreAxe,
  valeurPossible,
  type ChoixFacettes,
  type Facettes,
  type OptionVariante,
  type ValeurFacette,
} from "./facettesVariantes";
import "./choixTypeExercice.css";

/**
 * « Type d'exercice » des générateurs (17/12/2026, maquette validée « Pastilles en 2 lignes ») — remplace le lien
 * « Choisir une variante spécifique » + liste déroulante. MÊMES props que l'ancien `SelecteurVarianteDev` (les trois
 * copies 4e / 5e (4h) / 6e (6h) réexportent ce composant) : aucun des 324 appels n'est touché.
 *
 * - Pastille repliée sous le titre : « Type d'exercice : Au hasard ▾ » (ou le type choisi, « Jet d'eau · Équation »).
 * - Ouverte : rangées de pastilles (`facettesVariantes.ts` : « La situation », « Ce qu'on cherche », ou une seule rangée,
 *   ou une pastille par libellé en repli), « Nouvel exercice de ce type », « Revenir au hasard ». Combinaison sans variante :
 *   pastille grisée. Ordinateur : sous la pastille ; téléphone (< 760 px) : feuille du bas (`<dialog>` modal).
 * - Le choix est GARDÉ : tant qu'il n'est pas « Au hasard », un clic sur le bouton qui relance le générateur
 *   (« Nouvel exercice », « Exercice suivant »… — y compris celui que « Un autre exercice » de la fin d'exercice clique)
 *   est intercepté (écouteur en phase de bulle sur `.entrainement`, AVANT celui de React posé sur la racine de l'appli) et
 *   remplacé par `onGenerer(id tiré parmi les variantes du type)`. Appli remontée (fin d'exercice sans bouton) ou page
 *   rechargée : le type est réappliqué au premier montage du tour (`data-tour` de la page), une seule fois.
 * - Mémoire : par générateur, sur l'appareil (`localStorage` `generateur:type:<id>`, try/catch), jamais envoyée.
 */

/** Boutons d'un générateur qui relancent un exercice (sous-ensemble de `FinExercice.NOUVEL_EXERCICE` : ni « Recommencer »
 * ni « Nouvel essai », qui peuvent refaire LE MÊME exercice). */
const RELANCE = /^\s*(nouvel exercice|exercice suivant|un autre exercice|nouveau tirage|nouvelle série|nouvelle question)/i;

const MEMOIRE_SESSION = new Map<string, ChoixFacettes>();
/**
 * Page de générateur (`.entrainement`) → tour (`data-tour` d'`EntrainementPage`) où le type gardé a déjà été appliqué au
 * montage. Par TOUR et non par racine d'appli : certaines applis remontent le sous-arbre du sélecteur à chaque variante
 * forcée (`AppDeuxCopies64`, `AppMixte56`…) ; réappliquer à chaque remontage bouclerait.
 */
const APPLIQUE = new WeakMap<Element, string>();

function idGenerateur(): string | null {
  if (typeof location === "undefined") return null;
  const m = /\/entrainement\/[^/]+\/([^/?#]+)/.exec(location.pathname);
  return m ? decodeURIComponent(m[1]) : null;
}

function cleMemoire(f: Facettes): string | null {
  const id = idGenerateur();
  if (!id) return null;
  // Deux sélecteurs dans un même générateur (rare) : un choix par liste d'options.
  return `generateur:type:${id}:${f.variantes.length}`;
}

function lireChoix(cle: string | null, f: Facettes): ChoixFacettes | null {
  if (!cle) return null;
  if (MEMOIRE_SESSION.has(cle)) return choixValide(f, MEMOIRE_SESSION.get(cle));
  try {
    const brut = localStorage.getItem(cle);
    return brut ? choixValide(f, JSON.parse(brut)) : null;
  } catch {
    return null;
  }
}

function garderChoix(cle: string | null, choix: ChoixFacettes) {
  if (!cle) return;
  MEMOIRE_SESSION.set(cle, choix);
  try {
    if (estAuHasard(choix)) localStorage.removeItem(cle);
    else localStorage.setItem(cle, JSON.stringify(choix));
  } catch {
    // Stockage refusé (navigation privée…) : le choix tient pour cette page.
  }
}

function codeDansUrl(): boolean {
  try {
    return new URLSearchParams(location.search).has("code");
  } catch {
    return false;
  }
}

function useEcranEtroit(): boolean {
  const requete = "(max-width: 759px)";
  const [etroit, setEtroit] = useState(() => typeof matchMedia !== "undefined" && matchMedia(requete).matches);
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const m = matchMedia(requete);
    const suivre = () => setEtroit(m.matches);
    suivre();
    m.addEventListener?.("change", suivre);
    return () => m.removeEventListener?.("change", suivre);
  }, []);
  return etroit;
}

function TexteValeur({ v }: { v: ValeurFacette }) {
  return (
    <>
      {v.texte}
      {v.precision && <span className="ct-precision"> ({v.precision})</span>}
    </>
  );
}

interface Props {
  options: OptionVariante[];
  onGenerer: (id: string) => void;
}

export function ChoixTypeExercice({ options, onGenerer }: Props) {
  const signature = useMemo(() => JSON.stringify(options.map((o) => [o.id, o.label])), [options]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- la signature suffit (options souvent recréées à chaque rendu).
  const f = useMemo(() => facettesDe(options), [signature]);
  const cle = useMemo(() => cleMemoire(f), [f]);
  const [choix, setChoix] = useState<ChoixFacettes>(() => lireChoix(cle, f) ?? choixVide(f));
  const [brouillon, setBrouillon] = useState<ChoixFacettes>(choix);
  const [ouvert, setOuvert] = useState(false);
  const [annonce, setAnnonce] = useState("");
  const etroit = useEcranEtroit();
  const racine = useRef<HTMLDivElement>(null);
  const declencheur = useRef<HTMLButtonElement>(null);
  const feuille = useRef<HTMLDialogElement>(null);
  const panneauId = useId();
  const titreId = useId();
  const onGenererRef = useRef(onGenerer);
  onGenererRef.current = onGenerer;
  const choixRef = useRef(choix);
  choixRef.current = choix;

  // Autre liste d'options (rare : options calculées) : choix relu pour elle.
  const premier = useRef(true);
  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    const c = lireChoix(cle, f) ?? choixVide(f);
    setChoix(c);
    setBrouillon(c);
  }, [cle, f]);

  const generer = useCallback(
    (c: ChoixFacettes, prefere?: string | null) => {
      const id = prefere && idsCompatibles(f, c).includes(prefere) ? prefere : tirerId(f, c);
      if (id === null) return;
      // Repères de vérification (Playwright) : dernière variante tirée par le choix du type, nombre de tirages — sur la page
      // (`.entrainement`), qui survit aux applis qui remontent le sélecteur à chaque variante.
      const el = racine.current?.closest(".entrainement") ?? racine.current;
      if (el) {
        el.setAttribute("data-dernier-id", id);
        el.setAttribute("data-generations", String(Number(el.getAttribute("data-generations") ?? "0") + 1));
      }
      onGenererRef.current(id);
    },
    [f],
  );

  // Type gardé réappliqué au premier montage dans cette appli (rechargement, appli remontée), jamais sur un exercice
  // imprimé (`?code=`). Avant l'affichage : l'exercice tiré au hasard n'apparaît pas.
  useLayoutEffect(() => {
    const zone = racine.current?.closest(".entrainement") ?? null;
    if (!zone) return;
    // Un autre générateur ouvert dans la même page (navigation interne) : autre clé.
    const tour = `${idGenerateur() ?? ""}|${zone.getAttribute("data-tour") ?? "0"}`;
    if (APPLIQUE.get(zone) === tour) return;
    APPLIQUE.set(zone, tour);
    // Ni sur l'exercice repris en changeant de mode (« Pas à pas ⁄ Énoncé complet », `exerciceAffiche.ts`) : le même exercice.
    // Exercice d'« Énoncé complet » que l'appli doit rejouer elle-même (variante du type gardé) : cette variante-là.
    if (!estAuHasard(choixRef.current) && !codeDansUrl() && !repriseUtilisee()) generer(choixRef.current, varianteEnAttente());
  }, [generer]);

  // « Nouvel exercice » du générateur : tiré dans le type gardé.
  const actif = !estAuHasard(choix);
  useEffect(() => {
    const zone = racine.current?.closest(".entrainement");
    if (!actif || !zone) return;
    const surClic = (e: Event) => {
      const b = e.target instanceof Element ? e.target.closest("button") : null;
      if (!b || b.disabled || b.closest(".selecteur-variante-bloc, .ge-fin-ex")) return;
      if (!RELANCE.test(b.textContent ?? "")) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      generer(choixRef.current);
    };
    zone.addEventListener("click", surClic);
    return () => zone.removeEventListener("click", surClic);
  }, [actif, generer]);

  // Feuille du bas (téléphone).
  useEffect(() => {
    const d = feuille.current;
    if (!d) return;
    if (ouvert && etroit && !d.open) {
      try {
        d.showModal();
      } catch {
        d.setAttribute("open", "");
      }
    } else if ((!ouvert || !etroit) && d.open) d.close();
  }, [ouvert, etroit]);

  const ouvrir = () => {
    setBrouillon(choix);
    setOuvert(true);
  };
  const fermer = (rendreFocus = true) => {
    setOuvert(false);
    if (rendreFocus) requestAnimationFrame(() => declencheur.current?.focus());
  };

  const appliquer = () => {
    setChoix(brouillon);
    garderChoix(cle, brouillon);
    setAnnonce(estAuHasard(brouillon) ? "Nouvel exercice tiré au hasard." : `Nouvel exercice : ${resumeChoix(f, brouillon)}. Les suivants seront du même type.`);
    fermer();
    generer(brouillon);
  };
  const auHasard = () => {
    const vide = choixVide(f);
    setChoix(vide);
    setBrouillon(vide);
    garderChoix(cle, vide);
    setAnnonce("Les prochains exercices seront tirés au hasard.");
    fermer();
  };

  if (options.length === 0) return null;

  const resume = resumeChoix(f, choix);

  const contenu = (
    <>
      {f.axes.map((axe, i) => {
        const titre = titreAxe(f, axe);
        const idTitre = `${titreId}-${i}`;
        return (
          <div key={axe.nom + i} className="ct-axe" role="group" aria-labelledby={titre ? idTitre : undefined} aria-label={titre ? undefined : "Type d’exercice"}>
            {titre && (
              <p className="ct-titre-axe" id={idTitre}>
                {titre}
              </p>
            )}
            <div className="ct-pastilles">
              <button
                type="button"
                className="ct-pastille"
                aria-pressed={brouillon[i] === null}
                onClick={() => setBrouillon((b) => b.map((c, j) => (j === i ? null : c)))}
              >
                {libelleHasard(axe)}
              </button>
              {axe.valeurs.map((v) => {
                const possible = valeurPossible(f, i, v.cle, brouillon);
                return (
                  <button
                    key={v.cle}
                    type="button"
                    className="ct-pastille"
                    aria-pressed={brouillon[i] === v.cle}
                    disabled={!possible}
                    title={possible ? undefined : "Aucun exercice avec ce choix et l’autre choix fait"}
                    onClick={() => setBrouillon((b) => b.map((c, j) => (j === i ? v.cle : c)))}
                  >
                    <TexteValeur v={v} />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="ct-pied">
        {(actif || !estAuHasard(brouillon)) && (
          <button type="button" className="ct-lien" onClick={auHasard}>
            Revenir au hasard
          </button>
        )}
        <button type="button" className="ct-appliquer" onClick={appliquer}>
          {estAuHasard(brouillon) ? "Exercice au hasard" : "Nouvel exercice de ce type"}
        </button>
      </div>
    </>
  );

  return (
    <div
      ref={racine}
      className="selecteur-variante-bloc choix-type no-export"
      data-variantes={signature}
      data-facettes={f.repli ? "repli" : f.axes.length === 2 ? "deux" : "une"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && ouvert && !etroit) {
          e.stopPropagation();
          fermer();
        }
      }}
    >
      <button
        ref={declencheur}
        type="button"
        className={`ct-declencheur${actif ? " ct-actif" : ""}`}
        aria-expanded={ouvert}
        aria-controls={ouvert ? panneauId : undefined}
        aria-haspopup={etroit ? "dialog" : undefined}
        onClick={() => (ouvert ? fermer(false) : ouvrir())}
      >
        <span className="ct-declencheur-mot">
          Type<span className="ct-mot-long"> d’exercice</span> :
        </span>{" "}
        <span className="ct-declencheur-valeur">{resume}</span>
        <span className="ct-chevron" aria-hidden="true" />
      </button>
      <p className="ct-annonce" role="status" aria-live="polite">
        {annonce}
      </p>
      {ouvert && !etroit && (
        <div id={panneauId} className="ct-panneau" aria-label="Type d’exercice" role="region">
          {contenu}
        </div>
      )}
      <dialog
        ref={feuille}
        className="ct-feuille"
        aria-labelledby={`${titreId}-feuille`}
        onClose={() => ouvert && etroit && fermer()}
        onClick={(e) => {
          if (e.target === e.currentTarget) feuille.current?.close();
        }}
      >
        {ouvert && etroit && (
          <div id={panneauId} className="ct-feuille-contenu">
            <span className="ct-poignee" aria-hidden="true" />
            <div className="ct-feuille-tete">
              <h2 id={`${titreId}-feuille`}>Type d’exercice</h2>
              <button type="button" className="ct-fermer" onClick={() => feuille.current?.close()}>
                Fermer <span aria-hidden="true">✕</span>
              </button>
            </div>
            {contenu}
          </div>
        )}
      </dialog>
    </div>
  );
}
