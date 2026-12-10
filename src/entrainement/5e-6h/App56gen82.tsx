// Copie 5e (6h) de `5e-4h/App5gen26.tsx` (56gen82 ← 5gen26, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceDefinitionDerivee, genererExercice56gen82Libre } from "./generateurs56/definitionDerivee";
import { aidesDefinitionDerivee, cibleDefinitionDerivee } from "./generateurs56/definitionDerivee/ui/retoursDefinitionDerivee";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeDefinitionDerivee, lettreEcranDefinitionDerivee } from "./generateurs56/definitionDerivee/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionDefinitionDerivee,
  niveauAideMaxDefinitionDerivee,
  soumettreReponseDevelopper,
  soumettreReponseLimite,
  soumettreReponseQuotient,
} from "./generateurs56/definitionDerivee/moteur/sessionDefinitionDerivee";
import type { EcranDefinitionDerivee, EtatSessionDefinitionDerivee } from "./generateurs56/definitionDerivee/moteur/typesDefinitionDerivee";
import { ordreEcrans } from "./generateurs56/definitionDerivee/moteur/typesDefinitionDerivee";
import {
  diagnostiquerDeveloppementH,
  diagnostiquerLimiteDerivee,
  diagnostiquerQuotientH,
  diagnostiquerValeurFA,
  refusSaisieDefinitionDerivee,
} from "./generateurs56/definitionDerivee/moteur/verificationDefinitionDerivee";
import type { ExerciceDefinitionDerivee } from "./generateurs56/definitionDerivee/core/types56";
import { EtapeChampLibreDerivee } from "./generateurs56/definitionDerivee/composants/EtapeChampLibreDerivee";
import { EtapeDevelopperDerivee } from "./generateurs56/definitionDerivee/composants/EtapeDevelopperDerivee";
import { formatReponseAttendueEcranLatex, labelLimite, labelQuotient, nombreTexte } from "./generateurs56/definitionDerivee/ui/formatDefinitionDerivee";
import { calculerRecapitulatifDefinitionDerivee } from "./generateurs56/definitionDerivee/ui/recapitulatifDefinitionDerivee";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilDefinitionDerivee } from "../5e-4h/generateurs5e/profilsEvaluationDerivees25-27";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen82", profilDefinitionDerivee);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionDefinitionDerivee {
  // Tirage libre de l'appli : les familles de fin de catalogue (quadratique complète, racine) une
  // fois sur trois ; les `?code=` gardent le tirage de l'adaptateur.
  return demarrerSessionDefinitionDerivee(REGLAGES_DEMO, sansCasParticulier(CAS, genererExercice56gen82Libre));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs5e/definitionDerivee/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionDefinitionDerivee {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionDefinitionDerivee(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceDefinitionDerivee, (id) => construireAvecFamilleId(id)));
}

function reponseAttendueDefinitionDerivee(exercice: ExerciceDefinitionDerivee, ecran: EcranDefinitionDerivee) {
  return (
    <span className="equation-box-termes">
      {formatReponseAttendueEcranLatex(exercice, ecran).map((frag, i) => (
        <Katex key={i} expression={frag} />
      ))}
    </span>
  );
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionDefinitionDerivee;
  revele: boolean;
}


/** Même source que `calculerRecapitulatifDefinitionDerivee` (`revelesPartiels[ecran]`) — jamais
 * une valeur recalculée séparément. */
function calculerSegmentsProgression(
  etat: EtatSessionDefinitionDerivee,
  aideParPhase: Partial<Record<EcranDefinitionDerivee, boolean>>,
): EtatPuceProgression[] {
  // Ordre des puces : 3 écrans, ou 2 pour la famille affine (`ordreEcrans`).
  return ordreEcrans(etat.exerciceCourant).map((ecran) => {
    if (ecran === etat.phase) return "courante";
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideParPhase[ecran] ? "aide" : "correcte";
  });
}

export function App56gen82() {
  const [etat, setEtat] = useState<EtatSessionDefinitionDerivee>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionDefinitionDerivee`, jamais dans le moteur (même principe que `AppAnalyseFonction.tsx`, 4e). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Niveau d'aide RÉELLEMENT utilisé par écran close — capturé ici (présentation), `niveauAide`
   * (moteur) étant remis à 0 à chaque transition (même patron que `App5gen31.tsx::aideParPhase`). */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<EcranDefinitionDerivee, boolean>>>({});
  /** Incrémenté à chaque nouvel exercice : entre dans la clé d'écran, pour que les champs se
   * vident même quand l'écran garde la même phase. */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionDefinitionDerivee) {
    const recap = calculerRecapitulatifDefinitionDerivee(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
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

  function terminerEtape(nouvelEtat: EtatSessionDefinitionDerivee, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) ajouterHistorique(votreReponse, nouvelEtat);
      if (etat.niveauAide > 0) setAideParPhase((m) => ({ ...m, [etat.phase]: true }));
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideParPhase({});
      setNumeroGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setNumeroGeneration((g) => g + 1);
    setEtat(demarrerSessionDefinitionDerivee(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;
  const phase = etat.phase;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeDefinitionDerivee(exercice), lettreEcranDefinitionDerivee(exercice, phase))} />;
  }

  const validation: ValidationEtapeProps | null = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttendueDefinitionDerivee(exercice, phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Calculer f′(a) par la définition</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifDefinitionDerivee(etat)} />
          <EcranCourant
            exercice={exercice}
            phase={phase}
            etat={etat}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            cleEcran={cleEcran}
            terminerEtape={terminerEtape}
            setEtat={setEtat}
            validation={validation}
          />
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}

interface EcranProps {
  exercice: ExerciceDefinitionDerivee;
  phase: EcranDefinitionDerivee;
  etat: EtatSessionDefinitionDerivee;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionDefinitionDerivee, votreReponse?: ReactNode) => void;
  setEtat: (etat: EtatSessionDefinitionDerivee) => void;
  validation: ValidationEtapeProps | null;
}

function EcranCourant({
  exercice,
  phase,
  etat,
  tentativesUtilisees,
  tentativesMax,
  cleEcran,
  terminerEtape,
  setEtat,
  validation,
}: EcranProps) {
  const niveauAideMax = niveauAideMaxDefinitionDerivee();
  const onActiverAide = () => setEtat(activerAideSuivante(etat));
  const a = exercice.a;

  switch (phase) {
    case "developper":
      return (
        <EtapeDevelopperDerivee
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) => terminerEtape(soumettreReponseDevelopper(etat, reponse), `f(${nombreTexte(a)}) = ${reponse.fA} ; f(${nombreTexte(a)} + h) = ${reponse.fAH}`)}
          diagnostiquer={(r) => ({ fA: diagnostiquerValeurFA(r.fA, exercice, a), fAH: diagnostiquerDeveloppementH(r.fAH, exercice, a) })}
          refus={(r) => refusSaisieDefinitionDerivee(exercice, "developper", [r.fA, r.fAH])}
          cible={(r) => cibleDefinitionDerivee(exercice, "developper", [r.fA, r.fAH])}
          aides={aidesDefinitionDerivee(exercice, "developper")}
          validation={validation}
        />
      );

    case "quotient":
      return (
        <EtapeChampLibreDerivee
          key={cleEcran}
          exercice={exercice}
          ecran="quotient"
          labelChamp={labelQuotient(a)}
          placeholder="ex : 0,5h − 3"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseQuotient(etat, texte), texte)}
          diagnostiquer={(t) => diagnostiquerQuotientH(t, exercice, a)}
          refus={(t) => refusSaisieDefinitionDerivee(exercice, "quotient", [t])}
          cible={(t) => cibleDefinitionDerivee(exercice, "quotient", [t])}
          aides={aidesDefinitionDerivee(exercice, "quotient")}
          validation={validation}
        />
      );

    case "limite":
      return (
        <EtapeChampLibreDerivee
          key={cleEcran}
          exercice={exercice}
          ecran="limite"
          labelChamp={labelLimite(a)}
          placeholder="ex : 0,2"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseLimite(etat, texte), `f'(${nombreTexte(a)}) = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerLimiteDerivee(t, exercice, a)}
          refus={(t) => refusSaisieDefinitionDerivee(exercice, "limite", [t])}
          cible={(t) => cibleDefinitionDerivee(exercice, "limite", [t])}
          aides={aidesDefinitionDerivee(exercice, "limite")}
          validation={validation}
        />
      );
  }
}
