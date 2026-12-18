// Copie 5e (6h) de `5e-4h/App5gen22.tsx` (56gen56 ← 5gen22, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { AppMixte56 } from "./commun56/AppMixte56";
import { CATALOGUE_FORMES, construireFormes, DEFINITION_FORMES, estFormes, genererFormes } from "./generateurs56/lectureGraphiqueLimites/formes56";
import type { ExerciceFormes, FormeManuel, PhaseFormes } from "./generateurs56/lectureGraphiqueLimites/formes56";
import { correctionDetailleeLectureGraphiqueLimites, lettrePhaseLectureGraphique } from "./generateurs56/lectureGraphiqueLimites/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceLectureGraphiqueLimites } from "../5e-4h/generateurs5e/lectureGraphiqueLimites";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  NIVEAU_AIDE_MAX_LECTURE_GRAPHIQUE,
  activerAideLectureGraphique,
  demarrerSessionLectureGraphiqueLimites,
  soumettreReponseCompleterLimites,
  soumettreReponseNommerAsymptotes,
} from "./generateurs56/lectureGraphiqueLimites/moteur/sessionLectureGraphiqueLimites";
import { listeAsymptotes, listeComportements, ordreComplet } from "../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import type { EtatSessionLectureGraphiqueLimites, PhaseLectureGraphiqueLimites, ReponseNommerAsymptotes } from "../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import { diagnostiquerCibleComportement, diagnostiquerNommerAsymptotes } from "../5e-4h/moteur5e/verificationLectureGraphiqueLimites";
import type { ExerciceLectureGraphiqueLimites } from "../5e-4h/core5e/lectureGraphiqueLimites.types";
import { EtapeComportementsLimites } from "./generateurs56/lectureGraphiqueLimites/composants/EtapeComportementsLimites";
import { EtapeEquationsAsymptotes } from "./generateurs56/lectureGraphiqueLimites/composants/EtapeEquationsAsymptotes";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";
import { LIBELLE_PHASE_LECTURE_GRAPHIQUE, LIBELLE_TYPE_ASYMPTOTE, formatReponseAttenduePhaseLatex } from "../5e-4h/ui5e/formatLectureGraphiqueLimites";
import { calculerRecapitulatifLectureGraphiqueLimites } from "./generateurs56/lectureGraphiqueLimites/ui/recapitulatifLectureGraphiqueLimites";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { DEFINITION_FORMES_ECRAN, rendreEcranFormes, texteSaisieFormes } from "./generateurs56/lectureGraphiqueLimites/ecransFormes56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionLectureGraphiqueLimites {
  return demarrerSessionLectureGraphiqueLimites(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceLectureGraphiqueLimites));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions et le MÊME catalogue que l'adaptateur
 * d'export (`exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionLectureGraphiqueLimites {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionLectureGraphiqueLimites(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, () => genererExerciceLectureGraphiqueLimites(), (id) => construireAvecFamilleId(id)));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionLectureGraphiqueLimites;
  revele: boolean;
  /** Écran révélé AVANT d'épuiser les tentatives (verdict « aucune asymptote » faux) : message adapté. */
  closTot: boolean;
}

/** Une puce par phase de `ordreComplet(etat.exerciceCourant)` (toujours les 2 écrans depuis l'audit
 * 5e ch. 4 : « aucune asymptote » se répond à l'écran 2) — même source que
 * `calculerRecapitulatifLectureGraphiqueLimites`.
 * "courante" pour `etat.phase`, "correcte"/"revele" pour les phases déjà closes
 * (`scoresPartiels[phase]`, 0 ⟺ révélée — exact ici, 5gen22 n'a pas de mécanisme d'aide), "a-venir"
 * au-delà. */
function calculerSegmentsProgression(etat: EtatSessionLectureGraphiqueLimites): EtatPuceProgression[] {
  return ordreComplet(etat.exerciceCourant).map((phase) => {
    if (phase === etat.phase) return "courante";
    const score = etat.scoresPartiels[phase];
    if (score === undefined) return "a-venir";
    return score === 0 ? "revele" : "correcte";
  });
}

export function App56gen56Ancienne({ premier, controle }: PropsAncienne<ExerciceLectureGraphiqueLimites> = {}) {
  const [etat, setEtat] = useState<EtatSessionLectureGraphiqueLimites>(() => (premier ? demarrerSessionLectureGraphiqueLimites(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionLectureGraphiqueLimites`, jamais dans le moteur (même principe que
   * `AppAnalyseFonction.tsx`, 4e). Pas de puce "aide" ici : 5gen22 n'a aucun mécanisme d'aide
   * (voir le commentaire de `calculerSegmentsProgression`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Incrémenté à chaque « Générer » / « Nouvel exercice » : la clé d'écran change, les champs se
   * vident même quand le nouvel exercice recommence au même écran (audit 5e ch. 4). */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  /** Fiche de l'écran QUI VIENT DE SE CLORE (`etat.phase`, avant la transition) — jamais « la dernière
   * entrée du récapitulatif », qui peut appartenir à l'exercice suivant. */
  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionLectureGraphiqueLimites) {
    const phaseClose = etat.phase;
    const revele = nouvelEtat.derniereEtapeRevelee;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: LIBELLE_PHASE_LECTURE_GRAPHIQUE[phaseClose],
        votreReponse,
        correcte: !revele,
        reponseAttendue: revele ? <Katex expression={formatReponseAttenduePhaseLatex(etat.exerciceCourant, phaseClose).join("\\quad ")} /> : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionLectureGraphiqueLimites, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) ajouterHistorique(votreReponse, nouvelEtat);
      const closTot = nouvelEtat.derniereEtapeRevelee && etat.etapeCourante.tentativesUtilisees + 1 < etat.reglages.tentativesMax;
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee, closTot });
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
      setNumeroGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;
  const phase = etat.phase;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeLectureGraphiqueLimites(exercice), lettrePhaseLectureGraphique(phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue:
          phase === "nommerAsymptotes" ? (
            // Une asymptote par ligne (« AV : x = 2 », « AO : y = 2x − 4 ») — jamais collées sur une ligne.
            <div>
              {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
                <div key={i}>
                  <Katex expression={frag} />
                </div>
              ))}
            </div>
          ) : (
            <span className="equation-box-termes">
              {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
                <Katex key={i} expression={frag} block={frag.includes("\\lim_{")} />
              ))}
            </span>
          ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        corrigeDetaille: corrigeDetailleEcranCourant(),
        onSuivant: passerEcranSuivant,
        messageRevele: enAttente.closTot
          ? listeAsymptotes(exercice).length > 0
            ? "Ce graphique a des asymptotes — le choix « aucune asymptote » ne se rejoue pas."
            : "Ce graphique n'a aucune asymptote — ce choix ne se rejoue pas."
          : undefined,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Limites et asymptotes — lecture graphique</h1>
        <p className="app-subtitle">Limites et asymptotes</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev
        options={controle?.catalogue ?? CATALOGUE_FAMILLES}
        onGenerer={(id) => {
          if (controle) {
            controle.variante(id);
            return;
          }
          setEnAttente(null);
          setHistorique([]);
          setNumeroGeneration((g) => g + 1);
          setEtat(demarrerSessionLectureGraphiqueLimites(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFamilleId(id), id)));
        }}
      />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifLectureGraphiqueLimites(etat)} />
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

/** Réponse de l'écran 2 en clair pour la fiche des puces (« AV : x = 3 ; AH : y = 2 », ou « Aucune asymptote »). */
function texteReponseAsymptotes(reponse: ReponseNommerAsymptotes): string {
  if (reponse.aucune) return "Aucune asymptote";
  return reponse.lignes.map((l) => `${LIBELLE_TYPE_ASYMPTOTE[l.type].sigle} : ${l.type === "verticale" ? "x" : "y"} = ${l.texte}`).join(" ; ");
}

interface EcranProps {
  exercice: ExerciceLectureGraphiqueLimites;
  phase: PhaseLectureGraphiqueLimites;
  etat: EtatSessionLectureGraphiqueLimites;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionLectureGraphiqueLimites, votreReponse?: ReactNode) => void;
  setEtat: (etat: EtatSessionLectureGraphiqueLimites) => void;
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
  switch (phase) {
    case "completerLimites": {
      const slots = listeComportements(exercice);
      return (
        <EtapeComportementsLimites
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={NIVEAU_AIDE_MAX_LECTURE_GRAPHIQUE}
          onActiverAide={() => setEtat(activerAideLectureGraphique(etat))}
          onValider={(textes) => terminerEtape(soumettreReponseCompleterLimites(etat, textes), textes.join(" ; "))}
          diagnostiquer={(textes) => textes.map((t, i) => diagnostiquerCibleComportement(t, slots[i].cible))}
          validation={validation}
        />
      );
    }

    case "nommerAsymptotes": {
      const slots = listeAsymptotes(exercice);
      return (
        <EtapeEquationsAsymptotes
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={NIVEAU_AIDE_MAX_LECTURE_GRAPHIQUE}
          onActiverAide={() => setEtat(activerAideLectureGraphique(etat))}
          onValider={(reponse) => terminerEtape(soumettreReponseNommerAsymptotes(etat, reponse), texteReponseAsymptotes(reponse))}
          diagnostiquer={(reponse) => diagnostiquerNommerAsymptotes(reponse, slots)}
          validation={validation}
        />
      );
    }
  }
}

// --- 5e (6h) : « formes du manuel » ajoutées en fin de catalogue (chantier D1, 04/12/2026) ---------------------
const CATALOGUE_56GEN56 = [...CATALOGUE_FAMILLES, ...CATALOGUE_FORMES];

/** Tirage de l'appli : une forme du manuel une fois sur trois, sinon le tirage d'origine (celui de l'adaptateur et
 * des `?code=` libres, inchangé). */
export function genererExercice56gen56Libre(): ExerciceLectureGraphiqueLimites | ExerciceFormes {
  return Math.random() < 1 / 3 ? genererFormes() : genererExerciceLectureGraphiqueLimites();
}

export function variante56gen56(id: string): ExerciceLectureGraphiqueLimites | ExerciceFormes {
  return id.startsWith("formes-") ? construireFormes(id.replace("formes-", "") as FormeManuel) : construireAvecFamilleId(id);
}

export function App56gen56() {
  return (
    <AppMixte56<ExerciceLectureGraphiqueLimites, ExerciceFormes, PhaseFormes>
      catalogue={CATALOGUE_56GEN56}
      genererLibreAdaptateur={() => genererExerciceLectureGraphiqueLimites()}
      genererLibre={genererExercice56gen56Libre}
      genererVariante={variante56gen56}
      estNouvelle={estFormes}
      genererLibreNouvelle={genererFormes}
      rendreAncienne={(p) => <App56gen56Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen56", titre: "Limites et asymptotes — lecture graphique", eyebrow: "5e (6h) — Entraînement", sousTitre: "Limites et asymptotes", definition: DEFINITION_FORMES, largeurFigure: 360 }}
      voie1={{ rendreEcran: rendreEcranFormes, definitionEcran: DEFINITION_FORMES_ECRAN, texteSaisie: texteSaisieFormes }}
    />
  );
}
