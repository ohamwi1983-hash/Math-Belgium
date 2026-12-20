// Copie 5e (6h) de `5e-4h/App5gen11.tsx` (56gen121 ← 5gen11, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CATALOGUE_FONCTIONS_EXTREMUMS, construireAvecFonction, genererExerciceExtremumsSinusoide } from "./generateurs56/extremumsSinusoide";
import type { FonctionExtremum } from "../5e-4h/core5e/extremumsSinusoide.types";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";

const OPTIONS_FONCTION = [
  { id: "sin", label: "Forme en sinus" },
  { id: "cos", label: "Forme en cosinus" },
];
import {
  activerAideSuivante,
  demarrerSessionExtremumsSinusoide,
  niveauAideMaxExtremums,
  soumettreReponseIsolerX,
  soumettreReponsePoserEquation,
  soumettreReponseSolutions,
} from "./generateurs56/extremumsSinusoide/moteur/sessionExtremumsSinusoide";
import {
  diagnostiquerIsolerXExtremum,
  diagnostiquerPoserEquationExtremum,
  diagnostiquerSolutionsExtremum,
} from "../5e-4h/moteur5e/verificationExtremumsSinusoide";
import type { EtatSessionExtremumsSinusoide, PhaseExtremumsSinusoide } from "./generateurs56/extremumsSinusoide/moteur/typesExtremumsSinusoide";
import { ORDRE_PHASES_EXTREMUMS } from "./generateurs56/extremumsSinusoide/moteur/typesExtremumsSinusoide";
import { formatSolutionsExtremumsLatex, formatTermesEtatActuelExtremums } from "./generateurs56/extremumsSinusoide/ui/formatExtremumsSinusoide";
import { EtapeParametreExtremum } from "./generateurs56/extremumsSinusoide/composants/EtapeParametreExtremum";
import { EtapeSolutionsExtremum } from "./generateurs56/extremumsSinusoide/composants/EtapeSolutionsExtremum";
import { Katex } from "../5e-4h/components/Katex";
import { calculerRecapitulatifExtremumsSinusoide } from "./generateurs56/extremumsSinusoide/ui/recapitulatifExtremumsSinusoide";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeExtremumsSinusoide } from "./generateurs56/extremumsSinusoide/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilExtremumsSinusoide, PARAMETRES_SINUSOIDE } from "../5e-4h/generateurs5e/profilsEvaluationTrigonometrie";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen121", profilExtremumsSinusoide, PARAMETRES_SINUSOIDE);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionExtremumsSinusoide {
  return demarrerSessionExtremumsSinusoide(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceExtremumsSinusoide));
}

/** Première session : si l'URL porte un code d'exercice (QR code d'une feuille, `?code=`), rouvre
 * EXACTEMENT l'exercice imprimé — mêmes fonctions de tirage que l'adaptateur d'export
 * (`generateurs5e/extremumsSinusoide/exportEvaluation.ts`) ; ensuite, tirages libres. */
function sessionInitiale(): EtatSessionExtremumsSinusoide {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const premier = genererAvecCode(code, CATALOGUE_FONCTIONS_EXTREMUMS, genererExerciceExtremumsSinusoide, (id) => construireAvecFonction(id as FonctionExtremum));
  return demarrerSessionExtremumsSinusoide(REGLAGES_DEMO, () => premier);
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionExtremumsSinusoide;
  revele: boolean;
}

/** Même source que `calculerRecapitulatifExtremumsSinusoide` (`poserEquationRevele`/
 * `isolerXRevele`) — `solutions` (dernière phase) n'a pas de champ `scoreSolutionsPartiel` :
 * forcément "courante" tant que l'exercice n'est pas terminé (dernière phase active). */
function calculerSegmentsProgression(
  etat: EtatSessionExtremumsSinusoide,
  aideUtiliseeParPhase: Partial<Record<PhaseExtremumsSinusoide, boolean>>,
): EtatPuceProgression[] {
  return ORDRE_PHASES_EXTREMUMS.map((phase: PhaseExtremumsSinusoide) => {
    if (phase === etat.phase) return "courante";
    const score = phase === "poserEquation" ? etat.scorePoserEquationPartiel : phase === "isolerX" ? etat.scoreIsolerXPartiel : null;
    if (score === null) return "a-venir";
    const revele = phase === "poserEquation" ? etat.poserEquationRevele : phase === "isolerX" ? etat.isolerXRevele : false;
    if (revele) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

export function App56gen121() {
  const [etat, setEtat] = useState<EtatSessionExtremumsSinusoide>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionExtremumsSinusoide`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice, comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Capture locale de `etat.niveauAide > 0` pour chaque phase CLOSE — le moteur remet
   * `niveauAide` à 0 à chaque transition de phase (même mécanique que 5gen10). */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseExtremumsSinusoide, boolean>>>({});
  /** Incrémenté à chaque nouvelle session : entre dans la clé des écrans (champs remis à zéro). */
  const [numeroSession, setNumeroSession] = useState(0);

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * RÉELLEMENT (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde
   * qu'`AppAnalyseFonction.tsx`). Réutilise `calculerRecapitulatifExtremumsSinusoide` pour la
   * réponse ATTENDUE. */
  function terminerEtape(nouvelEtat: EtatSessionExtremumsSinusoide, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereEtapeRevelee;
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        const recap = calculerRecapitulatifExtremumsSinusoide(nouvelEtat);
        const derniere = recap[recap.length - 1];
        if (derniere) {
          setHistorique((h) => [
            ...h,
            {
              corrigeDetaille: corrigeDetailleEcranCourant(),
              titre: derniere.libelle,
              votreReponse,
              correcte: !derniere.revele,
              reponseAttendue: derniere.revele ? (derniere.estLatex ? <Katex expression={derniere.valeur} /> : derniere.valeur) : undefined,
            },
          ]);
        }
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setNumeroSession((n) => n + 1);
      setHistorique([]);
      setAideUtiliseeParPhase({});
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setNumeroSession((n) => n + 1);
    setEtat(demarrerSessionExtremumsSinusoide(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFonction(id as FonctionExtremum), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;

  const [equationSubstitueeAttendue, brancheXAttendue] = formatTermesEtatActuelExtremums(exercice, "solutions");

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeExtremumsSinusoide(exercice), lettreEtape(ORDRE_PHASES_EXTREMUMS.indexOf(etat.phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue:
          etat.phase === "poserEquation" ? (
            <Katex expression={equationSubstitueeAttendue} />
          ) : etat.phase === "isolerX" ? (
            <Katex expression={brancheXAttendue} />
          ) : (
            <Katex expression={formatSolutionsExtremumsLatex(exercice.solutions)} block />
          ),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Extremums d'une fonction sinusoïdale</h1>
        <p className="app-subtitle">Équations et inéquations trigonométriques</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={OPTIONS_FONCTION} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifExtremumsSinusoide(etat)} />
          {(etat.phase === "poserEquation" || etat.phase === "isolerX") && (
            <EtapeParametreExtremum
              key={`${numeroSession}-${etat.indexExercice}-${etat.phase}`}
              exercice={exercice}
              phase={etat.phase}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMaxExtremums(etat.phase)}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) =>
                terminerEtape(etat.phase === "poserEquation" ? soumettreReponsePoserEquation(etat, texte) : soumettreReponseIsolerX(etat, texte), texte)
              }
              diagnostiquer={(texte) =>
                etat.phase === "poserEquation"
                  ? diagnostiquerPoserEquationExtremum(exercice, texte)
                  : diagnostiquerIsolerXExtremum(exercice, texte)
              }
              validation={validation}
            />
          )}
          {etat.phase === "solutions" && (
            <EtapeSolutionsExtremum
              key={`${numeroSession}-${etat.indexExercice}-${etat.phase}`}
              exercice={exercice}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMaxExtremums(etat.phase)}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(textes) => terminerEtape(soumettreReponseSolutions(etat, textes))}
              diagnostiquer={(textes) => diagnostiquerSolutionsExtremum(exercice, textes)}
              validation={validation}
            />
          )}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
