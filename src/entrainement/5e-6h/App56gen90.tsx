// Copie 5e (6h) de `5e-4h/App5gen30.tsx` (56gen90 ← 5gen30, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionLectureGraphiqueDerivees,
  niveauAideMaxLectureGraphiqueDerivees,
  soumettreReponseAsymptotes,
  soumettreReponseExtremums,
  soumettreReponseInflexions,
  soumettreReponseTableauFPrime,
  soumettreReponseTableauFSeconde,
  soumettreReponseZerosFPrime,
} from "./generateurs56/lectureGraphiqueDerivees/moteur/sessionLectureGraphiqueDerivees";
import type { EcranLectureGraphiqueDerivees, EtatSessionLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/moteur/typesLectureGraphiqueDerivees";
import { ecranSansObjet, ORDRE_ECRANS_LECTURE_GRAPHIQUE_DERIVEES } from "./generateurs56/lectureGraphiqueDerivees/moteur/typesLectureGraphiqueDerivees";
import type { ReponseNommerAsymptotes } from "../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import { positionsInflexions, positionsTangenteHorizontale, tableauFPrimeAttendu, tableauFSecondeAttendu } from "./generateurs56/lectureGraphiqueDerivees/moteur/verificationLectureGraphiqueDerivees";
import { cibleAsymptotesDerivees, cibleExtremums, cibleListeAbscisses, cibleTableau, messageAucunFaux } from "./generateurs56/lectureGraphiqueDerivees/ui/retoursLectureGraphiqueDerivees";
import { PREFIXE_CHOIX_FERME } from "../5e-4h/ui5e/retoursDerivees";
import { RenduFragments } from "../4e/components/RenduFragments";
import type { FragmentConsigne } from "../export/genererFeuilleExercices";
import type { ReponseListeAbscisses, ReponseTableauEtudeLocale } from "./generateurs56/lectureGraphiqueDerivees/moteur/verificationLectureGraphiqueDerivees";
import type { ExerciceLectureGraphiqueDerivees } from "../5e-4h/core5e/lectureGraphiqueDerivees.types";
import { EtapeAsymptotesLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/composants/EtapeAsymptotesLectureGraphiqueDerivees";
import { EtapeListeAbscissesLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/composants/EtapeListeAbscissesLectureGraphiqueDerivees";
import { EtapeTableauLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/composants/EtapeTableauLectureGraphiqueDerivees";
import { EtapeChampsLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/composants/EtapeChampsLectureGraphiqueDerivees";
import { TableauEtudeLocaleRecap } from "../5e-4h/components5e/TableauEtudeLocaleRecap";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import { calculerRecapitulatifLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/ui/recapitulatifLectureGraphiqueDerivees";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { formatEnteteColonnesTableauFPrime, formatEnteteColonnesTableauFSeconde, formatReponseAttenduePhaseLatex, LIBELLE_ECRAN_LECTURE_GRAPHIQUE_DERIVEES } from "./generateurs56/lectureGraphiqueDerivees/ui/formatLectureGraphiqueDerivees";
import { LIBELLE_TYPE_ASYMPTOTE } from "../5e-4h/ui5e/formatLectureGraphiqueLimites";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { correctionDetailleeLectureGraphiqueDerivees, lettreEcranLectureGraphiqueDerivees } from "./generateurs56/lectureGraphiqueDerivees/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionLectureGraphiqueDerivees {
  return demarrerSessionLectureGraphiqueDerivees(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceLectureGraphiqueDerivees));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs5e/lectureGraphiqueDerivees/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionLectureGraphiqueDerivees {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionLectureGraphiqueDerivees(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceLectureGraphiqueDerivees, (id) => construireAvecVarianteId(id)));
}

/** Réponse attendue de l'écran qui vient de se terminer. */
function reponseAttenduePhase(exercice: ExerciceLectureGraphiqueDerivees, phase: EcranLectureGraphiqueDerivees): ReactNode {
  if (phase === "tableauFPrime" || phase === "tableauFSeconde") {
    const mode = phase === "tableauFPrime" ? "fprime" : "fseconde";
    const attendu = mode === "fprime" ? tableauFPrimeAttendu(exercice) : tableauFSecondeAttendu(exercice);
    const enteteColonnes = mode === "fprime" ? formatEnteteColonnesTableauFPrime(exercice, attendu.colonnes) : formatEnteteColonnesTableauFSeconde(exercice, attendu.colonnes);
    return <TableauEtudeLocaleRecap colonnes={attendu.colonnes} enteteColonnes={enteteColonnes} mode={mode} attendu={attendu} />;
  }
  return (
    <span className="equation-box-termes">
      {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
        <Katex key={i} expression={frag} />
      ))}
    </span>
  );
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionLectureGraphiqueDerivees;
  revele: boolean;
  /** Message propre à l'erreur, sous la réponse révélée (tableaux, verdict « aucun point » faux). */
  messageRevele?: ReactNode;
}

/** Puces : 6 écrans pour TOUS les exercices (décision J) ; un écran sans objet n'apparaît comme tel
 * qu'une fois atteint ou dépassé. */
function calculerSegmentsProgression(etat: EtatSessionLectureGraphiqueDerivees, aideParPhase: Partial<Record<EcranLectureGraphiqueDerivees, boolean>>, termine: boolean): EtatPuceProgression[] {
  const indexCourant = ORDRE_ECRANS_LECTURE_GRAPHIQUE_DERIVEES.indexOf(etat.phase);
  return ORDRE_ECRANS_LECTURE_GRAPHIQUE_DERIVEES.map((ecran, i) => {
    if (ecranSansObjet(etat.exerciceCourant, ecran)) return i < indexCourant || termine ? "sans-objet" : "a-venir";
    if (ecran === etat.phase && !termine) return "courante";
    if (etat.scoresPartiels[ecran] === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideParPhase[ecran] ? "aide" : "correcte";
  });
}

function texteTableau(reponse: ReponseTableauEtudeLocale): string {
  const signes = reponse.signes.map((s) => s ?? "?").join(" ");
  const ligne2 = reponse.ligne2.map((v) => v ?? "·").join(" ");
  return `signes : ${signes} ; ligne 2 : ${ligne2}`;
}

function texteListe(reponse: ReponseListeAbscisses): string {
  return reponse.aucun ? "aucun point" : reponse.valeurs.map((v) => `x ≈ ${v}`).join(" ; ");
}

function texteAsymptotes(reponse: ReponseNommerAsymptotes): string {
  if (reponse.aucune) return "aucune asymptote";
  return reponse.lignes.map((l) => `${LIBELLE_TYPE_ASYMPTOTE[l.type].sigle} : ${l.type === "verticale" ? "x" : "y"} = ${l.texte}`).join(" ; ");
}

export function App56gen90() {
  const [etat, setEtat] = useState<EtatSessionLectureGraphiqueDerivees>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<EcranLectureGraphiqueDerivees, boolean>>>({});
  /** Compteur de générations : entre dans la clé d'écran, donc tout « Générer » repart de champs vides. */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  function ajouterHistorique(ecran: EcranLectureGraphiqueDerivees, votreReponse: ReactNode, nouvelEtat: EtatSessionLectureGraphiqueDerivees) {
    const revele = nouvelEtat.revelesPartiels[ecran] ?? false;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: LIBELLE_ECRAN_LECTURE_GRAPHIQUE_DERIVEES[ecran],
        votreReponse,
        correcte: !revele,
        reponseAttendue: revele ? reponseAttenduePhase(nouvelEtat.exerciceCourant, ecran) : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionLectureGraphiqueDerivees, votreReponse?: ReactNode, messageRevele?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) ajouterHistorique(etat.phase, votreReponse, nouvelEtat);
      if (etat.niveauAide > 0) setAideParPhase((m) => ({ ...m, [etat.phase]: true }));
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee, ...(nouvelEtat.derniereEtapeRevelee && messageRevele ? { messageRevele } : {}) });
      return;
    }
    setEtat(nouvelEtat);
  }

  function repartir(nouvelEtat: EtatSessionLectureGraphiqueDerivees) {
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setFicheOuverteIndex(null);
    setNumeroGeneration((n) => n + 1);
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      repartir(nouvelleSession());
      return;
    }
    setEtat(enAttente.etatSuivant);
    setEnAttente(null);
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;
  // Pendant la validation, les puces montrent déjà l'écran qui vient de se clore.
  const etatPuces = enAttente ? enAttente.etatSuivant : etat;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeLectureGraphiqueDerivees(exercice), lettreEcranLectureGraphiqueDerivees(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(enAttente.messageRevele ? { messageRevele: enAttente.messageRevele } : {}),
        reponseAttendue: reponseAttenduePhase(exercice, etat.phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Lecture graphique — dérivées et applications</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etatPuces, aideParPhase, etatPuces.terminee)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={(id) => repartir(demarrerSessionLectureGraphiqueDerivees(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id), id)))} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifLectureGraphiqueDerivees(etat)} />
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

      {ficheOuverteIndex !== null && historiquePourPuce(historique, etatPuces, ficheOuverteIndex) && (
        <FicheReponseEcran entree={historiquePourPuce(historique, etatPuces, ficheOuverteIndex) as EntreeHistoriqueEtape} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}

/** Les puces suivent l'ordre FIXE (écrans sans objet compris) ; l'historique ne contient que les
 * écrans réellement parcourus : décalage à compenser. */
function historiquePourPuce(historique: EntreeHistoriqueEtape[], etat: EtatSessionLectureGraphiqueDerivees, indexPuce: number): EntreeHistoriqueEtape | undefined {
  const ecran = ORDRE_ECRANS_LECTURE_GRAPHIQUE_DERIVEES[indexPuce];
  if (ecranSansObjet(etat.exerciceCourant, ecran)) return undefined;
  const avant = ORDRE_ECRANS_LECTURE_GRAPHIQUE_DERIVEES.slice(0, indexPuce).filter((e) => !ecranSansObjet(etat.exerciceCourant, e)).length;
  return historique[avant];
}

/** Message sous la réponse révélée : l'erreur ciblée de la dernière réponse (jamais la réponse). */
function messageEpuise(cible: FragmentConsigne[] | null, prefixe = "Tentatives épuisées — ce n'était pas la bonne réponse."): ReactNode {
  if (!cible || cible.length === 0) return undefined;
  return (
    <span>
      {prefixe} <RenduFragments fragments={cible} />
    </span>
  );
}

function messageListe(exercice: ExerciceLectureGraphiqueDerivees, ecran: "zerosFPrime" | "inflexions", r: ReponseListeAbscisses): ReactNode {
  const cibles = ecran === "zerosFPrime" ? positionsTangenteHorizontale(exercice) : positionsInflexions(exercice);
  if (r.aucun !== (cibles.length === 0) && (r.aucun || cibles.length === 0)) return messageAucunFaux(ecran, r.aucun);
  return messageEpuise(cibleListeAbscisses(exercice, ecran, r));
}

function messageExtremums(exercice: ExerciceLectureGraphiqueDerivees, r: string[]): ReactNode {
  return messageEpuise(cibleExtremums(exercice, r));
}

function messageTableau(exercice: ExerciceLectureGraphiqueDerivees, ecran: "tableauFPrime" | "tableauFSeconde", r: ReponseTableauEtudeLocale): ReactNode {
  return messageEpuise(cibleTableau(exercice, ecran, r), PREFIXE_CHOIX_FERME) ?? PREFIXE_CHOIX_FERME;
}

interface EcranProps {
  exercice: ExerciceLectureGraphiqueDerivees;
  phase: EcranLectureGraphiqueDerivees;
  etat: EtatSessionLectureGraphiqueDerivees;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionLectureGraphiqueDerivees, votreReponse?: ReactNode, messageRevele?: ReactNode) => void;
  setEtat: (etat: EtatSessionLectureGraphiqueDerivees) => void;
  validation: ValidationEtapeProps | null;
}

function EcranCourant({ exercice, phase, etat, tentativesUtilisees, tentativesMax, cleEcran, terminerEtape, setEtat, validation }: EcranProps) {
  const niveauAideMax = niveauAideMaxLectureGraphiqueDerivees();
  const onActiverAide = () => setEtat(activerAideSuivante(etat));
  const communs = { exercice, tentativesUtilisees, niveauAide: etat.niveauAide, niveauAideMax, onActiverAide, validation };

  switch (phase) {
    case "asymptotes":
      return <EtapeAsymptotesLectureGraphiqueDerivees key={cleEcran} {...communs} tentativesMax={tentativesMax} onValider={(r) => terminerEtape(soumettreReponseAsymptotes(etat, r), texteAsymptotes(r), messageEpuise(cibleAsymptotesDerivees(exercice, r)))} />;
    case "zerosFPrime":
      return <EtapeListeAbscissesLectureGraphiqueDerivees key={cleEcran} {...communs} ecran="zerosFPrime" tentativesMax={tentativesMax} onValider={(r) => terminerEtape(soumettreReponseZerosFPrime(etat, r), texteListe(r), messageListe(exercice, "zerosFPrime", r))} />;
    case "tableauFPrime":
      return <EtapeTableauLectureGraphiqueDerivees key={cleEcran} {...communs} phase="tableauFPrime" onValider={(r) => terminerEtape(soumettreReponseTableauFPrime(etat, r), texteTableau(r), messageTableau(exercice, "tableauFPrime", r))} />;
    case "extremums":
      return <EtapeChampsLectureGraphiqueDerivees key={cleEcran} {...communs} tentativesMax={tentativesMax} onValider={(r) => terminerEtape(soumettreReponseExtremums(etat, r), r.join(" ; "), messageExtremums(exercice, r))} />;
    case "inflexions":
      return <EtapeListeAbscissesLectureGraphiqueDerivees key={cleEcran} {...communs} ecran="inflexions" tentativesMax={tentativesMax} onValider={(r) => terminerEtape(soumettreReponseInflexions(etat, r), texteListe(r), messageListe(exercice, "inflexions", r))} />;
    case "tableauFSeconde":
      return <EtapeTableauLectureGraphiqueDerivees key={cleEcran} {...communs} phase="tableauFSeconde" onValider={(r) => terminerEtape(soumettreReponseTableauFSeconde(etat, r), texteTableau(r), messageTableau(exercice, "tableauFSeconde", r))} />;
  }
}
