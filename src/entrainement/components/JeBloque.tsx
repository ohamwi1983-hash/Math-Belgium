import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { findChapter } from "../../content/chaptersIndex";
import { cibleJeBloque } from "../../lib/exempleJeBloque";
import { chapitreDansMonOrdre, useOrdrePointsDuSite } from "../../lib/ordrePoints";
import { useStoreCadre } from "./cadreGenerateur";
import { EVENEMENT_SAISIE_ILLISIBLE } from "./saisieIllisible";

/** Panneau (exemple résolu rendu avec les composants du cours) : chargé à la PREMIÈRE ouverture. */
const PanneauJeBloque = lazy(() => import("./PanneauJeBloque"));

/** Bouton qui soumet la réponse de l'écran (quand `CadreActions` ne l'a pas marqué). */
const VALIDER = /^\s*(valider|vérifier)/i;
const HORS_ECRAN = ".validation-ecran, .gen-tiroir, .fiche-reponse-overlay, .calculatrice-overlay, dialog";
const SAISIE = 'input:not([type]), input[type="text"], textarea';

function visible(el: Element): boolean {
  return el.getClientRects().length > 0;
}

/**
 * « Je bloque » (côté élève, planche 10) — monté UNE fois par `EntrainementPage`, aucun générateur
 * réécrit. Après DEUX essais sans réussite sur un écran, un bouton « Je bloque » apparaît ; il ouvre, SANS
 * quitter l'exercice (calque `<dialog>`), l'exemple résolu de l'étape du cours où vit la carte du
 * générateur (`lib/exempleJeBloque.ts`), pas à pas, avec les composants du cours, et « Revoir l'étape »
 * (nouvel onglet : l'exercice en cours reste ouvert). Rien de la réponse de l'écran n'est montré.
 *
 * Signal (12/12/2026, plus de lecture du texte « tentative n/m ») : un « essai sans réussite » est
 * - un toucher sur le bouton « Valider » / « Vérifier » de l'écran (celui que `CadreActions` marque
 *   `data-barre="principal"`) après lequel l'écran reste ouvert avec un message d'erreur (`.alert-error`) :
 *   réponse fausse OU saisie illisible refusée ;
 * - ou l'événement `generateur:saisie-illisible` (`saisieIllisible.ts`), émis par `useTentativeLisible` à
 *   chaque saisie illisible refusée (compté une seule fois avec le toucher qui l'a produit).
 * Le compte est remis à zéro quand l'écran est clos (bloc de validation) ou qu'un autre écran commence
 * (puces publiées) : des saisies illisibles répétées font donc apparaître le bouton, sans jamais coûter de
 * tentative. Le bouton reste jusqu'à la fin de l'écran. Aucun chronomètre, aucun point. « Mon suivi » ne
 * note PAS l'ouverture comme une aide (un exemple du cours n'est pas l'aide de l'écran).
 *
 * Place : téléphone et tablette, à gauche juste au-dessus du message de retour (lui-même au-dessus de la
 * barre fixe du bas ; la calculatrice flottante de la tablette est à droite) ; ordinateur, en bas de la
 * colonne des étapes. Repérage par le DOM, comme `CadreActions` (aucun nœud du générateur déplacé).
 */
export function JeBloque({ racineRef, generatorId, chantier, chapitreSlug }: { racineRef: RefObject<HTMLDivElement | null>; generatorId: string; chantier: string; chapitreSlug: string }) {
  const store = useStoreCadre();
  const { ordre: ordrePoints } = useOrdrePointsDuSite();
  const cible = useMemo(() => {
    // « Mon ordre des points » : numéro du professeur / de la classe, renvois du cours traduits (points masqués gardés :
    // un générateur d'un point masqué garde son aide, le point est nommé par son titre).
    const site = findChapter(chantier, chapitreSlug);
    const chapitre = site && chapitreDansMonOrdre(site, ordrePoints, { avecMasques: true });
    const c = chapitre ? cibleJeBloque(chapitre, generatorId) : null;
    return chapitre && c ? { chapitre, ...c } : null;
  }, [chantier, chapitreSlug, generatorId, ordrePoints]);
  const [actif, setActif] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [charge, setCharge] = useState(false);
  const boutonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const racine = racineRef.current;
    if (!racine || !cible) return;
    let raf = 0;
    /** Écran sur lequel les essais sans réussite sont comptés (indice de l'écran en cours dans les puces, et leur nombre). */
    let ecran: string | null = null;
    let essais = 0;
    /** Un toucher sur « Valider » attend son résultat ; `signale` : une saisie illisible l'a déjà compté. */
    let enAttente = false;
    let signale = false;
    const cleEcran = () => {
      const segments = store?.lire().segments ?? null;
      return segments ? `${segments.length}:${segments.indexOf("courante")}` : "";
    };
    const carte = () => racine.querySelector("main.card") ?? racine.querySelector("main");
    const clos = (c: Element) => [...c.querySelectorAll(".validation-ecran")].some(visible);
    const erreurVisible = (c: Element) => [...c.querySelectorAll<HTMLElement>(".alert-error")].some((m) => !m.closest(HORS_ECRAN) && visible(m));
    const compter = () => {
      const cle = cleEcran();
      if (ecran !== cle) {
        ecran = cle;
        essais = 0;
      }
      essais += 1;
    };
    const analyser = () => {
      raf = 0;
      const c = carte();
      if (!c) return;
      if (clos(c) || (ecran !== null && ecran !== cleEcran())) {
        ecran = null;
        essais = 0;
      }
      setActif(essais >= 2);
    };
    const planifier = () => {
      if (!raf) raf = requestAnimationFrame(analyser);
    };
    // Résultat d'un toucher sur « Valider » : deux images plus tard, le générateur a rendu son verdict.
    const resoudre = () => {
      if (!enAttente) return;
      enAttente = false;
      const c = carte();
      if (!signale && c && !clos(c) && erreurVisible(c)) compter();
      signale = false;
      planifier();
    };
    const surClic = (e: MouseEvent) => {
      const bouton = e.target instanceof Element ? e.target.closest("button") : null;
      const c = carte();
      if (!bouton || bouton.disabled || !c || !c.contains(bouton) || bouton.closest(HORS_ECRAN)) return;
      if (bouton.classList.contains("validation-suivant")) return;
      if (bouton.getAttribute("data-barre") !== "principal" && !VALIDER.test(bouton.textContent ?? "")) return;
      enAttente = true;
      signale = false;
      requestAnimationFrame(() => requestAnimationFrame(resoudre));
    };
    const surIllisible = () => {
      if (enAttente) signale = true;
      compter();
      planifier();
    };
    racine.addEventListener("click", surClic, true);
    window.addEventListener(EVENEMENT_SAISIE_ILLISIBLE, surIllisible);
    const observateur = new MutationObserver(planifier);
    observateur.observe(racine, { subtree: true, childList: true, characterData: true });
    const desabonner = store?.abonner(planifier);
    planifier();
    return () => {
      racine.removeEventListener("click", surClic, true);
      window.removeEventListener(EVENEMENT_SAISIE_ILLISIBLE, surIllisible);
      observateur.disconnect();
      desabonner?.();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [racineRef, cible, store]);

  // Bouton visible : place réservée sous le contenu (CSS), et le champ actif n'est pas caché dessous.
  useEffect(() => {
    const racine = racineRef.current;
    if (!racine) return;
    if (!actif) {
      delete racine.dataset.jeBloque;
      return;
    }
    racine.dataset.jeBloque = "";
    requestAnimationFrame(() => {
      const bouton = boutonRef.current;
      const champ = document.activeElement as HTMLElement | null;
      if (!bouton || !champ?.matches?.(SAISIE) || !racine.contains(champ)) return;
      const depasse = champ.getBoundingClientRect().bottom + 8 - bouton.getBoundingClientRect().top;
      if (depasse > 0 && getComputedStyle(bouton).position === "fixed") window.scrollBy(0, depasse);
    });
    return () => {
      delete racine.dataset.jeBloque;
    };
  }, [actif, racineRef]);

  if (!cible) return null;
  return (
    <>
      {actif && (
        <button
          type="button"
          ref={boutonRef}
          className="je-bloque-bouton no-export"
          aria-haspopup="dialog"
          onClick={() => {
            setCharge(true);
            setOuvert(true);
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
            <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
          </svg>
          Je bloque
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {actif ? "Deux essais sans réussir : le bouton « Je bloque » ouvre un exemple résolu du cours." : ""}
      </p>
      {charge && (
        <Suspense fallback={null}>
          <PanneauJeBloque
            ouvert={ouvert}
            fermer={() => {
              setOuvert(false);
              requestAnimationFrame(() => boutonRef.current?.focus({ preventScroll: true }));
            }}
            chapitre={cible.chapitre}
            section={cible.section}
            numero={cible.numero}
            bloc={cible.bloc}
            prerequis={cible.prerequis}
          />
        </Suspense>
      )}
    </>
  );
}
