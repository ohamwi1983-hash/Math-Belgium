// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen29.tsx` (64gen26, « Intégrales et primitives »).
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIntegralesProblemes } from "./generateurs64/integralesProblemes/generateurs6e/integralesProblemes";
import type { IdVarianteIntegralesProblemes } from "./generateurs64/integralesProblemes/generateurs6e/integralesProblemes";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionIntegralesProblemes, soumettreReponseEcran, tentativesMaxEcran } from "./generateurs64/integralesProblemes/moteur6e/sessionIntegralesProblemes";
import type { EtatSessionIntegralesProblemes, PhaseIntegralesProblemes } from "./generateurs64/integralesProblemes/moteur6e/typesIntegralesProblemes";
import { diagnostiquerEcran } from "./generateurs64/integralesProblemes/moteur6e/verificationIntegralesProblemes";
import { EtapeChampsCalculAires } from "../6e-6h/components6e/EtapeChampsCalculAires";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE, blocDonnees, champsEcran, consigneEcran, consigneGenerale, formatReponseAttenduePhaseLatex, niveauAideMaxEcran, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2 } from "./generateurs64/integralesProblemes/ui6e/formatIntegralesProblemes";
import { calculerRecapitulatifIntegralesProblemes, calculerSegmentsProgressionIntegralesProblemes } from "./generateurs64/integralesProblemes/ui6e/recapitulatifIntegralesProblemes";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeIntegralesProblemes } from "./generateurs64/integralesProblemes/generateurs6e/integralesProblemes/corrigeDetaille";
import { phasesPourExercice as phasesCorrige29 } from "./generateurs64/integralesProblemes/moteur6e/typesIntegralesProblemes";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilIntegralesProblemes } from "./generateurs64/integralesProblemes/generateurs6e/integralesProblemes/profilEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen26", profilIntegralesProblemes);

/**
 * `6gen29` — Intégrales et primitives : problèmes (chapitre 4, générateur DE CLÔTURE). Même patron
 * que `App6gen27.tsx` (6gen27) : un dispatcher générique piloté par
 * `ui6e/formatIntegralesProblemes.ts`/`moteur6e/verificationIntegralesProblemes.ts`, PAS de JSX par
 * famille/écran. Toutes les 7 familles n'ont que des champs de taille FIXE (1 à 2 par écran,
 * `texte` ou `choix`) — `EtapeChampsCalculAires` (6gen26, RÉUTILISÉ TEL QUEL, TypeScript à typage
 * structurel) couvre donc TOUS les écrans, jamais besoin d'un composant add-as-needed dédié.
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionIntegralesProblemes {
  return demarrerSessionIntegralesProblemes(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceIntegralesProblemes));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/integralesProblemes/exportEvaluation.ts`) ; la suite de la session reste
 * un tirage normal. */
function sessionInitiale(): EtatSessionIntegralesProblemes {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionIntegralesProblemes(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceIntegralesProblemes, (id) => construireAvecVarianteId(id as IdVarianteIntegralesProblemes)),
  );
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionIntegralesProblemes;
  revele: boolean;
}

export function App64gen26() {
  const [etat, setEtat] = useState<EtatSessionIntegralesProblemes>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, jamais dans le moteur. Remis à vide à chaque nouvel exercice/variante forcée, comme
   * `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Numéro de l'exercice affiché — fait partie de la `key` de l'écran pour remonter les champs
   * (vides) à chaque nouvel exercice, même quand il démarre sur la même phase que le précédent
   * (audit 6e ch.4 : la saisie persistait après « Générer »). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** `phaseFermee` est TOUJOURS l'ancien `etat.phase` — réutilise
   * `calculerRecapitulatifIntegralesProblemes` pour la réponse ATTENDUE. Garde sur le libellé : le
   * dernier écran de l'exercice n'avance jamais `etat.phase` au-delà de lui-même, donc SANS cette
   * garde on repousserait l'entrée de l'écran PRÉCÉDENT une seconde fois (bug déjà rencontré sur la
   * référence 4e, `AppAnalyseFonction.tsx`). */
  function ajouterHistorique(phaseFermee: PhaseIntegralesProblemes, votreReponse: ReactNode, nouvelEtat: EtatSessionIntegralesProblemes) {
    const recap = calculerRecapitulatifIntegralesProblemes(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere || derniere.libelle !== LIBELLE_PHASE[phaseFermee]) return;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: derniere.libelle,
        votreReponse,
        correcte: !derniere.revele,
        reponseAttendue: derniere.revele ? (
          <span className="equation-box-termes">{(derniere.valeurs ?? [derniere.valeur]).map((f, i) => <Katex key={i} expression={f} />)}</span>
        ) : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionIntegralesProblemes, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) {
        ajouterHistorique(etat.phase, votreReponse, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereTransitionRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setNumeroExercice((n) => n + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
    setFicheOuverteIndex(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setFicheOuverteIndex(null);
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionIntegralesProblemes(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteIntegralesProblemes), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1) : expose l'exercice tiré tel
  // quel sur `window` — permet à la vérification Playwright (build de production) de reconstruire
  // la réponse EXACTE attendue à chaque écran depuis les vrais paramètres tirés — mirroir
  // `App6gen27.tsx`.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen26?: unknown }).__debug64gen26 = { exercice, phase };
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeIntegralesProblemes(exercice), lettreEtape(phasesCorrige29(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        // Corrigé détaillé « comme au tableau » de l'étape (même source que le papier,
        // `generateurs6e/integralesProblemes/corrigeDetaille.ts`), affiché sous la réponse attendue quand elle est révélée.
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxEcran(etat),
    niveauAide: etat.niveauAide,
    niveauAideMax: Math.min(NIVEAU_AIDE_MAX, niveauAideMaxEcran(exercice, phase)),
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
    validation,
  };

  /** Réponse lisible pour l'historique des puces : le LIBELLÉ d'une option de choix, jamais sa valeur
   * interne (« W2 », « taux_moyen »). */
  const champsCourants = champsEcran(exercice, phase);
  function reponseLisible(valeurs: string[]): string {
    return valeurs
      .map((v, i) => {
        const champ = champsCourants[i];
        if (champ?.type !== "choix") return v;
        return champ.options?.find((o) => o.valeur === v)?.label ?? v;
      })
      .join(" ; ");
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Intégrales : problèmes</h1>
        <p className="app-subtitle">Intégrales et primitives</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={calculerSegmentsProgressionIntegralesProblemes(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifIntegralesProblemes(etat)} />
        <EtapeChampsCalculAires
          key={`${numeroExercice}-${phase}`}
          {...aideCommun}
          consigneGenerale={consigneGenerale(exercice)}
          blocDonnees={blocDonnees(exercice)}
          consigneEcran={consigneEcran(exercice, phase)}
          champs={champsCourants}
          aideNiveau1={formatAideNiveau1(exercice, phase)}
          aideNiveau2={formatAideNiveau2(exercice, phase)}
          diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
          onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), reponseLisible(valeurs))}
        />
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
