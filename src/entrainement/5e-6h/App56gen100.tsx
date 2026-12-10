// Copie 5e (6h) de `5e-4h/App5gen35.tsx` (56gen100 ← 5gen35, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { correctionDetailleeVitessePosition, lettreEcranVitessePosition } from "./generateurs56/vitessePosition/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVitessePosition } from "./generateurs56/vitessePosition";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionVitessePosition,
  niveauAideMaxVitessePosition,
  soumettreReponseAcceleration,
  soumettreReponseConversion,
  soumettreReponseDerivee,
  soumettreReponseRejet,
  soumettreReponseResoudre,
  soumettreReponseSegmentConstant,
  soumettreReponseTempsTotal,
  soumettreReponseVitessePointe,
  tentativesMaxEcranVitessePosition,
} from "./generateurs56/vitessePosition/moteur/sessionVitessePosition";
import type { EcranVitessePosition, EtatSessionVitessePosition } from "./generateurs56/vitessePosition/moteur/typesVitessePosition";
import { ordreEcransVitessePosition } from "./generateurs56/vitessePosition/moteur/typesVitessePosition";
import {
  diagnostiquerAcceleration,
  diagnostiquerConversionKmh,
  diagnostiquerDeriveeVitesse,
  diagnostiquerRacineChamp,
  diagnostiquerSegmentConstant,
  diagnostiquerTempsTotal,
  diagnostiquerVitessePointe,
} from "./generateurs56/vitessePosition/moteur/verificationVitessePosition";
import { EtapeChampVitessePosition } from "./generateurs56/vitessePosition/composants/EtapeChampVitessePosition";
import { EtapeResoudreVitessePosition } from "./generateurs56/vitessePosition/composants/EtapeResoudreVitessePosition";
import { EtapeRejetVitessePosition } from "./generateurs56/vitessePosition/composants/EtapeRejetVitessePosition";
import { messageRejetVitessePosition } from "./generateurs56/vitessePosition/ui/retoursVitessePosition";
import {
  formatReponseAttenduePhaseLatex,
  formatTermesDonneesLatex,
  phraseEnonce,
  questionFinale,
  segmentsEnonce,
} from "./generateurs56/vitessePosition/ui/formatVitessePosition";
import { calculerRecapitulatifVitessePosition } from "./generateurs56/vitessePosition/ui/recapitulatifVitessePosition";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import { EnTeteExercice } from "../5e-4h/components5e/EnTeteExercice";
import { SegmentsInline } from "./generateurs56/vitessePosition/composants/SegmentsInline";
import { QuestionFinale } from "../5e-4h/components/QuestionFinale";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";
import type { ReponseResoudre } from "./generateurs56/vitessePosition/moteur/verificationVitessePosition";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilVitessePosition, PARAMETRES_VITESSE_POSITION } from "../5e-4h/generateurs5e/profilsEvaluationDerivees34-35";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen100", profilVitessePosition, PARAMETRES_VITESSE_POSITION);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionVitessePosition {
  return demarrerSessionVitessePosition(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceVitessePosition));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs5e/vitessePosition/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionVitessePosition {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionVitessePosition(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, () => genererExerciceVitessePosition(), (id) => construireAvecVarianteId(id)));
}

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionVitessePosition;
  revele: boolean;
  messageRevele?: string | null;
}

/** Même source que `calculerRecapitulatifVitessePosition` (`etat.revelesPartiels[ecran]`, jamais
 * `scoresPartiels[ecran] === 0` — point A, balayage générique) — `ordreEcransVitessePosition(exercice)`
 * donne la séquence RÉELLE (6 écrans pour la variante "A", 7 pour "B", fixée dès le tirage). */
function calculerSegmentsProgression(
  etat: EtatSessionVitessePosition,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  return ordreEcransVitessePosition(etat.exerciceCourant).map((ecran) => {
    if (ecran === etat.phase) return "courante";
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideUtiliseeParPhase[ecran] ? "aide" : "correcte";
  });
}

/** Format court de la réponse de l'élève à l'écran "resoudre" (les 2 racines). */
function formatReponseResoudreTexte(r: ReponseResoudre): string {
  return `solutions : ${r.racines[0]} ; ${r.racines[1]}`;
}

export function App56gen100() {
  const [etat, setEtat] = useState<EtatSessionVitessePosition>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionVitessePosition`, jamais dans le moteur (même principe que
   * `AppAnalyseFonction.tsx`, 4e). Remis à vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});
  /** Compteur de génération dans la clé d'écran : champs vides après « Générer » (convention). */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  /** Réutilise `calculerRecapitulatifVitessePosition` (même mécanisme que `RecapitulatifPanel`)
   * pour la réponse ATTENDUE : l'entrée qui vient d'être ajoutée est toujours la dernière du
   * tableau, les écrans se closent dans l'ordre (`ordreEcransVitessePosition`). */
  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionVitessePosition) {
    const recap = calculerRecapitulatifVitessePosition(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: derniere.libelle,
        votreReponse,
        correcte: !derniere.revele,
        reponseAttendue: derniere.revele ? <Katex expression={derniere.valeur} /> : undefined,
      },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand l'écran se clôt RÉELLEMENT (même
   * garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et JAMAIS pour le
   * DERNIER écran de l'exercice — ici variable selon la variante ("conversion" pour "A",
   * "tempsTotal" pour "B", voir `ordreEcransVitessePosition`), donc détecté dynamiquement via
   * `nouvelEtat.resultats.length > etat.resultats.length` plutôt que par le nom d'un écran fixe. */
  function terminerEtape(nouvelEtat: EtatSessionVitessePosition, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      const exerciceTermine = nouvelEtat.resultats.length > etat.resultats.length;
      if (!exerciceTermine && votreReponse !== undefined) {
        ajouterHistorique(votreReponse, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee, messageRevele: nouvelEtat.derniereEtapeRevelee && etat.phase === "rejet" ? messageRejetVitessePosition() : null });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setNumeroGeneration((g) => g + 1);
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
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setFicheOuverteIndex(null);
    setNumeroGeneration((g) => g + 1);
    setEtat(demarrerSessionVitessePosition(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxEcranVitessePosition(etat);
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeVitessePosition(exercice), lettreEcranVitessePosition(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(enAttente.messageRevele ? { messageRevele: enAttente.messageRevele } : {}),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, etat.phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Vitesse et position</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <EnTeteExercice
            consigneGenerale={<SegmentsInline segments={segmentsEnonce(phraseEnonce(exercice))} />}
            blocDonnees={
              <>
                <div className="equation-box equation-box-donnees">
                  {formatTermesDonneesLatex(exercice).map((frag, i) => (
                    <Katex key={i} expression={frag} />
                  ))}
                </div>
                <QuestionFinale question={questionFinale(exercice)} />
              </>
            }
          />
          <RecapitulatifPanel entrees={calculerRecapitulatifVitessePosition(etat)} />
          <EcranCourant
            exercice={exercice}
            phase={etat.phase}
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
  exercice: EtatSessionVitessePosition["exerciceCourant"];
  phase: EcranVitessePosition;
  etat: EtatSessionVitessePosition;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionVitessePosition, votreReponse?: ReactNode) => void;
  setEtat: (etat: EtatSessionVitessePosition) => void;
  validation: ValidationEtapeProps | null;
}

function EcranCourant({ exercice, phase, etat, tentativesUtilisees, tentativesMax, cleEcran, terminerEtape, setEtat, validation }: EcranProps) {
  const niveauAideMax = niveauAideMaxVitessePosition();
  const onActiverAide = () => setEtat(activerAideSuivante(etat));

  switch (phase) {
    case "derivee":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="derivee"
          labelChamp="v(t)="
          placeholder="ex : 3t + 0,5"
          avecCalculatrice={false}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseDerivee(etat, texte), `v(t) = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerDeriveeVitesse(t, exercice)}
          validation={validation}
        />
      );

    case "acceleration":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="acceleration"
          labelChamp="a(t)="
          placeholder="ex : 0,5"
          avecCalculatrice={false}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseAcceleration(etat, texte), `a(t) = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerAcceleration(t, exercice)}
          validation={validation}
        />
      );

    case "resoudre":
      return (
        <EtapeResoudreVitessePosition
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) => terminerEtape(soumettreReponseResoudre(etat, reponse), formatReponseResoudreTexte(reponse))}
          diagnostiquerRacine={(t) => diagnostiquerRacineChamp(t, exercice)}
          validation={validation}
        />
      );

    case "rejet":
      return (
        <EtapeRejetVitessePosition
          key={cleEcran}
          exercice={exercice}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(index) => terminerEtape(soumettreReponseRejet(etat, index), exercice.optionsRejetRacine[index].texte)}
          validation={validation}
        />
      );

    case "vitessePointe":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="vitessePointe"
          labelChamp="v="
          placeholder="ex : 7,5"
          avecCalculatrice={true}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseVitessePointe(etat, texte), `v = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerVitessePointe(t, exercice)}
          validation={validation}
        />
      );

    case "conversion":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="conversion"
          labelChamp={"v\\ (\\text{km/h})="}
          placeholder="ex : 50"
          avecCalculatrice={true}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseConversion(etat, texte), `v (km/h) = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerConversionKmh(t, exercice)}
          validation={validation}
        />
      );

    case "segmentConstant":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="segmentConstant"
          labelChamp="t_2="
          placeholder="arrondi au dixième"
          avecCalculatrice={true}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseSegmentConstant(etat, texte), `t₂ = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerSegmentConstant(t, exercice)}
          validation={validation}
        />
      );

    case "tempsTotal":
      return (
        <EtapeChampVitessePosition
          key={cleEcran}
          exercice={exercice}
          ecran="tempsTotal"
          labelChamp={"t_{\\text{total}}="}
          placeholder="arrondi au dixième"
          avecCalculatrice={true}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseTempsTotal(etat, texte), `t total = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerTempsTotal(t, exercice)}
          validation={validation}
        />
      );
  }
}
