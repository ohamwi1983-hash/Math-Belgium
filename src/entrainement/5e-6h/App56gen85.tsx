// Copie 5e (6h) de `5e-4h/App5gen27.tsx` (56gen85 ← 5gen27, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { aidesFonctionDerivee, cibleFonctionDerivee } from "./generateurs56/fonctionDerivee/ui/retoursFonctionDerivee";
import { refusSaisieFonctionDerivee } from "./generateurs56/fonctionDerivee/moteur/verificationFonctionDerivee";
import { PREFIXE_CHOIX_FERME } from "../5e-4h/ui5e/retoursDerivees";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceFonctionDerivee } from "./generateurs56/fonctionDerivee";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { correctionDetailleeFonctionDerivee, lettreEcranFonctionDerivee } from "./generateurs56/fonctionDerivee/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionFonctionDerivee,
  niveauAideMaxFonctionDerivee,
  TENTATIVES_RECONNAISSANCE,
  soumettreReponseCalculer,
  soumettreReponseDecomposerComposee,
  soumettreReponseDecomposerUV,
  soumettreReponseReconnaissance,
} from "./generateurs56/fonctionDerivee/moteur/sessionFonctionDerivee";
import type { EcranFonctionDerivee, EtatSessionFonctionDerivee } from "./generateurs56/fonctionDerivee/moteur/typesFonctionDerivee";
import {
  diagnostiquerCalculerDerivee,
  diagnostiquerChampExterieur,
  diagnostiquerChampInterieur,
  diagnostiquerChampsUV,
} from "./generateurs56/fonctionDerivee/moteur/verificationFonctionDerivee";
import type { ExerciceFonctionDerivee, TypeDerivee } from "../5e-4h/core5e/fonctionDerivee.types";
import { EtapeReconnaissanceFonctionDerivee } from "./generateurs56/fonctionDerivee/composants/EtapeReconnaissanceFonctionDerivee";
import { EtapeDecomposerFonctionDerivee } from "./generateurs56/fonctionDerivee/composants/EtapeDecomposerFonctionDerivee";
import { EtapeCalculerFonctionDerivee } from "./generateurs56/fonctionDerivee/composants/EtapeCalculerFonctionDerivee";
import {
  LIBELLE_TYPE,
  formatReponseAttendueCalculerLatex,
  formatTermesReponseAttendueDecomposerLatex,
  texteReponseAttendueReconnaissance,
} from "./generateurs56/fonctionDerivee/ui/formatFonctionDerivee";
import { calculerRecapitulatifFonctionDerivee } from "./generateurs56/fonctionDerivee/ui/recapitulatifFonctionDerivee";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionFonctionDerivee {
  return demarrerSessionFonctionDerivee(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceFonctionDerivee));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs5e/fonctionDerivee/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionFonctionDerivee {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionFonctionDerivee(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceFonctionDerivee, (id) => construireAvecFamilleId(id)));
}

/** Réponse réellement attendue de l'écran qui vient de se clore — même dispatch que l'ancien
 * `ResultatPanelFonctionDerivee.tsx` (supprimé, remplacé par la validation inline). "decomposer"
 * a besoin du type RETENU (`etat.typeRetenu`, déjà résolu dès que "reconnaissance" est clos). */
function reponseAttendueFonctionDerivee(exercice: ExerciceFonctionDerivee, phase: "reconnaissance" | "decomposer" | "calculer", typeRetenu: TypeDerivee | null) {
  if (phase === "reconnaissance") return <>{texteReponseAttendueReconnaissance(exercice)}</>;
  if (phase === "decomposer") {
    return (
      <span className="equation-box-termes">
        {formatTermesReponseAttendueDecomposerLatex(exercice, typeRetenu as TypeDerivee).map((frag, i) => (
          <Katex key={i} expression={frag} />
        ))}
      </span>
    );
  }
  return <Katex expression={formatReponseAttendueCalculerLatex(exercice)} />;
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionFonctionDerivee;
  revele: boolean;
}

/** Séquence RÉELLE d'écrans pour CET exercice — "decomposer" est absent quand la famille est
 * "reglebase" (`exercice.famille` fixe cela dès le tirage, voir `typesFonctionDerivee.ts`) ; connu
 * dès le départ, contrairement à `etat.typeRetenu` (encore `null` tant que "reconnaissance" n'est
 * pas close). */
function ordreEcransReels(exercice: ExerciceFonctionDerivee): ("reconnaissance" | "decomposer" | "calculer")[] {
  return exercice.famille === "reglebase" ? ["reconnaissance", "calculer"] : ["reconnaissance", "decomposer", "calculer"];
}

/** Même source que `calculerRecapitulatifFonctionDerivee` (`revelesPartiels[ecran]`). */
function calculerSegmentsProgression(
  etat: EtatSessionFonctionDerivee,
  aideParPhase: Partial<Record<EcranFonctionDerivee, boolean>>,
): EtatPuceProgression[] {
  return ordreEcransReels(etat.exerciceCourant).map((ecran) => {
    if (ecran === etat.phase) return "courante";
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideParPhase[ecran] ? "aide" : "correcte";
  });
}

export function App56gen85() {
  const [etat, setEtat] = useState<EtatSessionFonctionDerivee>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionFonctionDerivee`, jamais dans le moteur (même principe que `AppAnalyseFonction.tsx`, 4e). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Niveau d'aide RÉELLEMENT utilisé par écran close — capturé ici (présentation), `niveauAide`
   * (moteur) étant remis à 0 à chaque transition (même patron que `App5gen31.tsx::aideParPhase`). */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<EcranFonctionDerivee, boolean>>>({});
  /** Incrémenté à chaque nouvel exercice : entre dans la clé d'écran, pour que champs et choix
   * reviennent à vide même quand la phase ne change pas. */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionFonctionDerivee) {
    const recap = calculerRecapitulatifFonctionDerivee(nouvelEtat);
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

  function terminerEtape(nouvelEtat: EtatSessionFonctionDerivee, votreReponse?: ReactNode) {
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
    setEtat(demarrerSessionFonctionDerivee(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFamilleId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.phase === "reconnaissance" ? TENTATIVES_RECONNAISSANCE : etat.reglages.tentativesMax;
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeFonctionDerivee(exercice), lettreEcranFonctionDerivee(exercice, etat.phase))} />;
  }

  const validation: ValidationEtapeProps | null = enAttente
    ? {
        revele: enAttente.revele,
        ...(enAttente.revele && etat.phase === "reconnaissance" ? { messageRevele: `${PREFIXE_CHOIX_FERME} La dernière opération effectuée dans f(x) donne la règle à appliquer.` } : {}),
        reponseAttendue: reponseAttendueFonctionDerivee(exercice, etat.phase, etat.typeRetenu),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Fonction dérivée</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifFonctionDerivee(etat)} />
          <EcranCourant
            exercice={exercice}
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
  exercice: ExerciceFonctionDerivee;
  etat: EtatSessionFonctionDerivee;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionFonctionDerivee, votreReponse?: ReactNode) => void;
  setEtat: (etat: EtatSessionFonctionDerivee) => void;
  validation: ValidationEtapeProps | null;
}

function EcranCourant({
  exercice,
  etat,
  tentativesUtilisees,
  tentativesMax,
  cleEcran,
  terminerEtape,
  setEtat,
  validation,
}: EcranProps) {
  const niveauAideMax = niveauAideMaxFonctionDerivee();
  const onActiverAide = () => setEtat(activerAideSuivante(etat));

  switch (etat.phase) {
    case "reconnaissance":
      return (
        <EtapeReconnaissanceFonctionDerivee
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(choix) => terminerEtape(soumettreReponseReconnaissance(etat, choix), LIBELLE_TYPE[choix])}
          aides={aidesFonctionDerivee(exercice, "reconnaissance", null)}
          validation={validation}
        />
      );

    case "decomposer": {
      const typeRetenu = etat.typeRetenu as Exclude<TypeDerivee, "reglebase">;
      if (typeRetenu === "produit" || typeRetenu === "quotient") {
        return (
          <EtapeDecomposerFonctionDerivee
            key={cleEcran}
            exercice={exercice}
            typeRetenu={typeRetenu}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={niveauAideMax}
            onActiverAide={onActiverAide}
            onValider={(reponse) =>
              terminerEtape(soumettreReponseDecomposerUV(etat, { u: reponse.champ1, v: reponse.champ2 }), `u = ${reponse.champ1} ; v = ${reponse.champ2}`)
            }
            diagnostiquer={(r) => {
              const d = diagnostiquerChampsUV({ u: r.champ1, v: r.champ2 }, exercice);
              return { champ1: d.u, champ2: d.v };
            }}
            refus={(v) => refusSaisieFonctionDerivee("decomposerUV", v)}
            cible={(v) => cibleFonctionDerivee(exercice, "decomposer", typeRetenu, v)}
            aides={aidesFonctionDerivee(exercice, "decomposer", typeRetenu)}
            validation={validation}
          />
        );
      }
      return (
        <EtapeDecomposerFonctionDerivee
          key={cleEcran}
          exercice={exercice}
          typeRetenu={typeRetenu}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) =>
            terminerEtape(
              soumettreReponseDecomposerComposee(etat, { interieur: reponse.champ1, exterieur: reponse.champ2 }),
              `intérieur = ${reponse.champ1} ; extérieur = ${reponse.champ2}`,
            )
          }
          diagnostiquer={(r) => ({
            champ1: diagnostiquerChampInterieur(r.champ1, exercice, typeRetenu),
            champ2: diagnostiquerChampExterieur(r.champ2, exercice, typeRetenu),
          })}
          refus={(v) => refusSaisieFonctionDerivee("decomposerComposee", v)}
          cible={(v) => cibleFonctionDerivee(exercice, "decomposer", typeRetenu, v)}
          aides={aidesFonctionDerivee(exercice, "decomposer", typeRetenu)}
          validation={validation}
        />
      );
    }

    case "calculer":
      return (
        <EtapeCalculerFonctionDerivee
          key={cleEcran}
          exercice={exercice}
          typeRetenu={etat.typeRetenu as TypeDerivee}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(texte) => terminerEtape(soumettreReponseCalculer(etat, texte), `f'(x) = ${texte}`)}
          diagnostiquer={(t) => diagnostiquerCalculerDerivee(t, exercice)}
          refus={(v) => refusSaisieFonctionDerivee("calculer", v)}
          cible={(v) => cibleFonctionDerivee(exercice, "calculer", etat.typeRetenu, v)}
          aides={aidesFonctionDerivee(exercice, "calculer", etat.typeRetenu)}
          validation={validation}
        />
      );
  }
}
