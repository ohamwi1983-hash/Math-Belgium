// Copie 5e (6h) de `5e-4h/App5gen8.tsx` (56gen34 ← 5gen8, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import type { ExerciceParametresSinusoide } from "../5e-4h/core5e/parametresSinusoide.types";
import { CATALOGUE_MANUEL, DEFINITION_MANUEL, estManuel, genererManuel, profilManuel } from "./generateurs56/parametresSinusoide/manuel56";
import type { ExerciceManuel, PhaseManuel } from "./generateurs56/parametresSinusoide/manuel56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_FORMES, construireAvecFormeId, genererExerciceParametresSinusoide } from "./generateurs56/parametresSinusoide";
import type { FormeAffichageSinusoide } from "../5e-4h/core5e/parametresSinusoide.types";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  NIVEAU_AIDE_MAX_SINUSOIDE,
  activerAideSuivante,
  demarrerSessionParametresSinusoide,
  soumettreReponseParametresSinusoide,
} from "./generateurs56/parametresSinusoide/moteur/sessionParametresSinusoide";
import type { EtatSessionParametresSinusoide } from "../5e-4h/moteur5e/typesParametresSinusoide";
import { ORDRE_PHASES_SINUSOIDE } from "../5e-4h/moteur5e/typesParametresSinusoide";
import { EtapeParametreSinusoide } from "./generateurs56/parametresSinusoide/composants/EtapeParametreSinusoide";
import { formatChampParametreLatex, labelPhase } from "../5e-4h/ui5e/formatParametresSinusoide";
import { Katex } from "../5e-4h/components/Katex";
import type { PhaseParametresSinusoide } from "../5e-4h/moteur5e/typesParametresSinusoide";
import { diagnostiquerPhaseParametresSinusoide } from "../5e-4h/moteur5e/verificationParametresSinusoide";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { calculerRecapitulatifParametresSinusoide } from "./generateurs56/parametresSinusoide/ui/recapitulatifParametresSinusoide";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeParametresSinusoide, LETTRE_SINUSOIDE } from "./generateurs56/parametresSinusoide/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { rendreEcranManuel } from "./generateurs56/parametresSinusoide/ecransManuel56";
import { DEFINITION_MANUEL_ECRAN } from "./generateurs56/parametresSinusoide/manuel56";
import type { PhaseManuelEcran } from "./generateurs56/parametresSinusoide/manuel56";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilParametresSinusoide, PARAMETRES_SINUSOIDE } from "../5e-4h/generateurs5e/profilsEvaluationTrigonometrie";

/** Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026) : profil de l'adaptateur mixte. */
const CAS = casParticulierFacultatif<ExerciceParametresSinusoide | ExerciceManuel>("56gen34", (x) => (estManuel(x) ? profilManuel(x) : profilParametresSinusoide(x)), PARAMETRES_SINUSOIDE);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionParametresSinusoide {
  return demarrerSessionParametresSinusoide(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceParametresSinusoide));
}

/** Première session : si l'URL porte un code d'exercice (QR code d'une feuille, `?code=`), rouvre
 * EXACTEMENT l'exercice imprimé — mêmes fonctions de tirage que l'adaptateur d'export ; ensuite,
 * tirages libres. */
function sessionInitiale(): EtatSessionParametresSinusoide {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const premier = genererAvecCode(code, CATALOGUE_FORMES, genererExerciceParametresSinusoide, (id) => construireAvecFormeId(id as FormeAffichageSinusoide));
  return demarrerSessionParametresSinusoide(REGLAGES_DEMO, () => premier);
}

/** Score "partiel" (déjà clos) de `phase`, `null` si pas encore close — "decalage" (7e et dernière
 * phase de `ORDRE_PHASES_SINUSOIDE`) n'a pas de champ `scoreDecalagePartiel` dédié à la racine de
 * l'état (toujours la phase COURANTE tant que l'exercice est en cours, jamais "déjà close" —
 * voir `moteur5e/typesParametresSinusoide.ts`). */
function scorePartielDeLaPhase(etat: EtatSessionParametresSinusoide, phase: PhaseParametresSinusoide): number | null {
  switch (phase) {
    case "amplitude":
      return etat.scoreAmplitudePartiel;
    case "pulsation":
      return etat.scorePulsationPartiel;
    case "dephasage":
      return etat.scoreDephasagePartiel;
    case "phi":
      return etat.scorePhiPartiel;
    case "periode":
      return etat.scorePeriodePartiel;
    case "frequence":
      return etat.scoreFrequencePartiel;
    case "decalage":
      return null;
  }
}

/** Même source que `calculerRecapitulatifParametresSinusoide`
 * (`ui5e/recapitulatifParametresSinusoide.ts`) — "decalage" n'a pas de champ `xxxRevele` dédié,
 * même raison que `scorePartielDeLaPhase` ci-dessus (toujours la phase courante tant que
 * l'exercice n'est pas terminé). */
function reveleDeLaPhase(etat: EtatSessionParametresSinusoide, phase: PhaseParametresSinusoide): boolean {
  switch (phase) {
    case "amplitude":
      return etat.amplitudeRevele;
    case "pulsation":
      return etat.pulsationRevele;
    case "dephasage":
      return etat.dephasageRevele;
    case "phi":
      return etat.phiRevele;
    case "periode":
      return etat.periodeRevele;
    case "frequence":
      return etat.frequenceRevele;
    case "decalage":
      return false;
  }
}

function calculerSegmentsProgression(
  etat: EtatSessionParametresSinusoide,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  return ORDRE_PHASES_SINUSOIDE.map((phase) => {
    if (phase === etat.phase) return "courante";
    const score = scorePartielDeLaPhase(etat, phase);
    if (score === null) return "a-venir";
    if (reveleDeLaPhase(etat, phase)) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionParametresSinusoide;
  revele: boolean;
}

export function App56gen34Ancienne({ premier, controle }: PropsAncienne<ExerciceParametresSinusoide> = {}) {
  const [etat, setEtat] = useState<EtatSessionParametresSinusoide>(() => (premier ? demarrerSessionParametresSinusoide(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des phases déjà closes (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionParametresSinusoide`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});

  /** Réutilise `calculerRecapitulatifParametresSinusoide` pour la réponse ATTENDUE : la phase qui
   * vient de se clore est toujours la DERNIÈRE entrée du tableau. */
  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionParametresSinusoide) {
    const recap = calculerRecapitulatifParametresSinusoide(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      { corrigeDetaille: corrigeDetailleEcranCourant(), titre: derniere.libelle, votreReponse, correcte: !derniere.revele, reponseAttendue: derniere.revele ? <Katex expression={derniere.valeur} /> : undefined },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand la phase se clôt RÉELLEMENT (même
   * garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et JAMAIS pour
   * "decalage" (5e et dernière phase, jamais "close" au sens de `calculerRecapitulatifParametresSinusoide`
   * non plus, voir sa tête de fichier) — détectée dynamiquement via
   * `nouvelEtat.resultats.length > etat.resultats.length`. */
  function terminerEtape(nouvelEtat: EtatSessionParametresSinusoide, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      const exerciceTermine = nouvelEtat.resultats.length > etat.resultats.length;
      if (!exerciceTermine && votreReponse !== undefined) {
        ajouterHistorique(votreReponse, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      if (controle) {
        controle.suivant();
        return;
      }
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeParPhase({});
      setFicheOuverteIndex(null);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    if (controle) {
      controle.variante(id);
      return;
    }
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setFicheOuverteIndex(null);
    setEtat(demarrerSessionParametresSinusoide(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFormeId(id as FormeAffichageSinusoide), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeParametresSinusoide(exercice), LETTRE_SINUSOIDE[etat.phase])} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <Katex expression={formatChampParametreLatex(exercice, etat.phase)} />,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Paramètres d'une fonction sinusoïdale</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? CATALOGUE_FORMES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifParametresSinusoide(etat)} />
          <EtapeParametreSinusoide
            key={etat.phase}
            exercice={exercice}
            phase={etat.phase}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={NIVEAU_AIDE_MAX_SINUSOIDE}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(texte) => terminerEtape(soumettreReponseParametresSinusoide(etat, texte), `${labelPhase(etat.phase)} ${texte}`)}
            diagnostiquer={(texte) => diagnostiquerPhaseParametresSinusoide(exercice, etat.phase, texte)}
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

// --- 5e (6h) : variante « expressions du manuel » ajoutée en fin de catalogue (chantier D1) -------------
const CATALOGUE_56GEN34 = [...CATALOGUE_FORMES, ...CATALOGUE_MANUEL];

/** Tirage de l'appli : « expressions du manuel » une fois sur trois, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen34Libre(): ExerciceParametresSinusoide | ExerciceManuel {
  return Math.random() < 1 / 3 ? genererManuel() : genererExerciceParametresSinusoide();
}

export function variante56gen34(id: string): ExerciceParametresSinusoide | ExerciceManuel {
  return id === "manuel" ? genererManuel() : construireAvecFormeId(id as FormeAffichageSinusoide);
}

export function App56gen34() {
  return (
    <AppMixte56<ExerciceParametresSinusoide, ExerciceManuel, PhaseManuel, PhaseManuelEcran>
      catalogue={CATALOGUE_56GEN34}
      genererLibreAdaptateur={genererExerciceParametresSinusoide}
      genererLibre={genererExercice56gen34Libre}
      genererVariante={variante56gen34}
      estNouvelle={estManuel}
      casParticulier={CAS}
      genererLibreNouvelle={() => genererManuel()}
      rendreAncienne={(p) => <App56gen34Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen34", titre: "Paramètres d'une fonction sinusoïdale", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_MANUEL }}
      voie1={{ rendreEcran: rendreEcranManuel, definitionEcran: DEFINITION_MANUEL_ECRAN }}
    />
  );
}
