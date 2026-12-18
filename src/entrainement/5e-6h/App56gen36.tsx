// Copie 5e (6h) de `5e-4h/App5gen9.tsx` (56gen36 ← 5gen9, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import type { ExerciceParametresSinusoideGraphique } from "../5e-4h/core5e/parametresSinusoideGraphique.types";
import { CATALOGUE_COURTES, CATALOGUE_OSCILLO, DEFINITION_OSCILLO, estOscillo, genererOscillo, genererPeriodesCourtes } from "./generateurs56/parametresSinusoideGraphique/variantes56";
import type { ExerciceOscillo, PhaseOscillo } from "./generateurs56/parametresSinusoideGraphique/variantes56";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { genererExerciceParametresSinusoideGraphique } from "./generateurs56/parametresSinusoideGraphique";
import {
  NIVEAU_AIDE_MAX_SINUSOIDE_GRAPHIQUE,
  activerAideSuivante,
  demarrerSessionParametresSinusoideGraphique,
  soumettreReponseParametresSinusoideGraphique,
} from "./generateurs56/parametresSinusoideGraphique/moteur/sessionParametresSinusoideGraphique";
import type { EtatSessionParametresSinusoideGraphique } from "../5e-4h/moteur5e/typesParametresSinusoideGraphique";
import { EtapeParametreSinusoideGraphique } from "./generateurs56/parametresSinusoideGraphique/composants/EtapeParametreSinusoideGraphique";
import { formatChampParametreGraphiqueLatex, labelPhase } from "../5e-4h/ui5e/formatParametresSinusoideGraphique";
import { Katex } from "../5e-4h/components/Katex";
import type { PhaseParametresSinusoideGraphique } from "../5e-4h/moteur5e/typesParametresSinusoideGraphique";
import { ORDRE_PHASES_SINUSOIDE_GRAPHIQUE } from "../5e-4h/moteur5e/typesParametresSinusoideGraphique";
import { diagnostiquerPhaseParametresSinusoideGraphique } from "./generateurs56/parametresSinusoideGraphique/moteur/verificationParametresSinusoideGraphique";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { calculerRecapitulatifParametresSinusoideGraphique } from "./generateurs56/parametresSinusoideGraphique/ui/recapitulatifParametresSinusoideGraphique";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeParametresSinusoideGraphique } from "./generateurs56/parametresSinusoideGraphique/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { rendreEcranOscillo } from "./generateurs56/parametresSinusoideGraphique/ecransOscillo56";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilParametresSinusoideGraphique, PARAMETRES_SINUSOIDE_GRAPHIQUE } from "../5e-4h/generateurs5e/profilsEvaluationTrigonometrie";

/** Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026) : profil de l'adaptateur mixte. */
const CAS = casParticulierFacultatif<ExerciceParametresSinusoideGraphique | ExerciceOscillo>("56gen36", (x) => (estOscillo(x) ? { casParticulier: null } : profilParametresSinusoideGraphique(x)), PARAMETRES_SINUSOIDE_GRAPHIQUE);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionParametresSinusoideGraphique {
  return demarrerSessionParametresSinusoideGraphique(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceParametresSinusoideGraphique));
}

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionParametresSinusoideGraphique;
  revele: boolean;
}

/** Score partiel et signal « révélé » d'une phase déjà close — `null` tant qu'elle ne l'est pas ;
 * "dephasage" (dernière phase) est forcément « courante » tant que l'exercice n'est pas terminé. */
function etatPhaseClose(etat: EtatSessionParametresSinusoideGraphique, phase: PhaseParametresSinusoideGraphique): { score: number | null; revele: boolean } {
  switch (phase) {
    case "decalage":
      return { score: etat.scoreDecalagePartiel, revele: etat.decalageRevele };
    case "amplitude":
      return { score: etat.scoreAmplitudePartiel, revele: etat.amplitudeRevele };
    case "periode":
      return { score: etat.scorePeriodePartiel, revele: etat.periodeRevele };
    case "pulsation":
      return { score: etat.scorePulsationPartiel, revele: etat.pulsationRevele };
    case "frequence":
      return { score: etat.scoreFrequencePartiel, revele: etat.frequenceRevele };
    case "phi":
      return { score: etat.scorePhiPartiel, revele: etat.phiRevele };
    case "dephasage":
      return { score: null, revele: false };
  }
}

function calculerSegmentsProgression(
  etat: EtatSessionParametresSinusoideGraphique,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  return ORDRE_PHASES_SINUSOIDE_GRAPHIQUE.map((phase) => {
    if (phase === etat.phase) return "courante";
    const { score, revele } = etatPhaseClose(etat, phase);
    if (score === null) return "a-venir";
    if (revele) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

/** Première session : si l'URL porte un code d'exercice (QR code d'une feuille, `?code=`), rouvre
 * EXACTEMENT l'exercice imprimé (même tirage que l'adaptateur d'export) ; ensuite, tirages libres. */
function sessionInitiale(): EtatSessionParametresSinusoideGraphique {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const premier = genererAvecCode(code, undefined, genererExerciceParametresSinusoideGraphique, undefined);
  return demarrerSessionParametresSinusoideGraphique(REGLAGES_DEMO, () => premier);
}

export function App56gen36Ancienne({ premier, controle }: PropsAncienne<ExerciceParametresSinusoideGraphique> = {}) {
  const [etat, setEtat] = useState<EtatSessionParametresSinusoideGraphique>(() => (premier ? demarrerSessionParametresSinusoideGraphique(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des phases déjà closes (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionParametresSinusoideGraphique`, jamais dans le moteur. Remis à
   * vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});

  /** Réutilise `calculerRecapitulatifParametresSinusoideGraphique` pour la réponse ATTENDUE : la
   * phase qui vient de se clore est toujours la DERNIÈRE entrée du tableau. */
  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionParametresSinusoideGraphique) {
    const recap = calculerRecapitulatifParametresSinusoideGraphique(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      { corrigeDetaille: corrigeDetailleEcranCourant(), titre: derniere.libelle, votreReponse, correcte: !derniere.revele, reponseAttendue: derniere.revele ? <Katex expression={derniere.valeur} /> : undefined },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand la phase se clôt RÉELLEMENT (même
   * garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et JAMAIS pour "dephasage"
   * (dernière phase, jamais "close" au sens de `calculerRecapitulatifParametresSinusoideGraphique`
   * non plus) — détectée dynamiquement via `nouvelEtat.resultats.length > etat.resultats.length`. */
  function terminerEtape(nouvelEtat: EtatSessionParametresSinusoideGraphique, votreReponse?: ReactNode) {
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

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeParametresSinusoideGraphique(exercice), lettreEtape(ORDRE_PHASES_SINUSOIDE_GRAPHIQUE.indexOf(etat.phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <Katex expression={formatChampParametreGraphiqueLatex(exercice, etat.phase)} />,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Paramètres d'une fonction sinusoïdale — lecture graphique</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        {controle && <SelecteurVarianteDev options={controle.catalogue} onGenerer={(id) => controle.variante(id)} />}
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifParametresSinusoideGraphique(etat)} />
          <EtapeParametreSinusoideGraphique
            key={etat.phase}
            exercice={exercice}
            phase={etat.phase}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={NIVEAU_AIDE_MAX_SINUSOIDE_GRAPHIQUE}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(texte) => terminerEtape(soumettreReponseParametresSinusoideGraphique(etat, texte), `${labelPhase(etat.phase)} ${texte}`)}
            diagnostiquer={(texte) => diagnostiquerPhaseParametresSinusoideGraphique(exercice, etat.phase, texte)}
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

// --- 5e (6h) : variantes « périodes courtes » (mêmes écrans) et « oscillogramme » (socle d'écrans) ajoutées (chantier D1) ---
/** Catalogue de l'appli : celui de l'adaptateur (« périodes courtes », « oscillogramme » — mêmes indices pour
 * les `?code=`), puis « tirage d'origine », réservé au sélecteur (jamais dans un code). */
const CATALOGUE_56GEN36 = [...CATALOGUE_COURTES, ...CATALOGUE_OSCILLO, { id: "origine", label: "Tirage d'origine (courbe en π ou en unités)" }];

/** Tirage de l'appli : une variante ajoutée une fois sur trois, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen36Libre(): ExerciceParametresSinusoideGraphique | ExerciceOscillo {
  const x = Math.random();
  return x < 1 / 6 ? genererPeriodesCourtes() : x < 1 / 3 ? genererOscillo() : genererExerciceParametresSinusoideGraphique();
}

export function variante56gen36(id: string): ExerciceParametresSinusoideGraphique | ExerciceOscillo {
  return id === "periodesCourtes" ? genererPeriodesCourtes() : id === "oscillogramme" ? genererOscillo() : genererExerciceParametresSinusoideGraphique();
}

export function App56gen36() {
  return (
    <AppMixte56<ExerciceParametresSinusoideGraphique, ExerciceOscillo, PhaseOscillo>
      catalogue={CATALOGUE_56GEN36}
      genererLibreAdaptateur={genererExerciceParametresSinusoideGraphique}
      genererLibre={genererExercice56gen36Libre}
      genererVariante={variante56gen36}
      estNouvelle={estOscillo}
      casParticulier={CAS}
      genererLibreNouvelle={genererOscillo}
      rendreAncienne={(p) => <App56gen36Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen36", titre: "Paramètres d'une fonction sinusoïdale — lecture graphique", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_OSCILLO, largeurFigure: 300 }}
      voie1={{ rendreEcran: rendreEcranOscillo }}
    />
  );
}
