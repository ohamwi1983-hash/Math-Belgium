// Copie 5e (6h) de `5e-4h/App5gen4.tsx` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { AppMixte56 } from "./commun56/AppMixte56";
import type { ExerciceComposeeGraphique } from "../5e-4h/core5e/composeeGraphique.types";
import { CATALOGUE_RACINE_INVERSE, DEFINITION_RACINE_INVERSE, estRacineInverse, genererRacineInverse } from "./generateurs56/composeeGraphique/racineInverse56";
import type { ExerciceRacineInverse, PhaseRacineInverse } from "./generateurs56/composeeGraphique/racineInverse56";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_RESTREINTE, construireAvecRestreinte, genererExerciceComposeeGraphique } from "./generateurs56/composeeGraphique";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";

const OPTIONS_RESTREINTE = [
  { id: "f", label: "Domaine restreint sur f" },
  { id: "g", label: "Domaine restreint sur g" },
];
import {
  activerAideSuivante,
  demarrerSessionComposeeGraphique,
  niveauAideMaxQuestion,
  soumettreReponseQuestion,
} from "./generateurs56/composeeGraphique/moteur/sessionComposeeGraphique";
import type { EtatSessionComposeeGraphique } from "./generateurs56/composeeGraphique/moteur/typesComposeeGraphique";
import type { QuestionComposeeGraphique } from "../5e-4h/core5e/composeeGraphique.types";
import { diagnostiquerReponseQuestion } from "./generateurs56/composeeGraphique/moteur/verificationComposeeGraphique";
import type { ReponseQuestionComposeeGraphique } from "./generateurs56/composeeGraphique/moteur/verificationComposeeGraphique";
import { PaireGraphesComposeeGraphique } from "./generateurs56/composeeGraphique/composants/PaireGraphesComposeeGraphique";
import { EtapeQuestionComposeeGraphique } from "./generateurs56/composeeGraphique/composants/EtapeQuestionComposeeGraphique";
import { nomInterne, resultatLatex, texteResultat } from "./generateurs56/composeeGraphique/ui/formatComposeeGraphique";
import { Katex } from "../5e-4h/components/Katex";
import { correctionDetailleeComposeeGraphique } from "./generateurs56/composeeGraphique/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { cibleComposeeGraphique } from "../5e-4h/ui5e/retoursFonctions1";
import { RenduFragments } from "../4e/components/RenduFragments";
import { calculerRecapitulatifComposeeGraphique } from "./generateurs56/composeeGraphique/ui/recapitulatifComposeeGraphique";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { rendreEcranRacineInverse } from "./generateurs56/composeeGraphique/ecransRacineInverse56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionComposeeGraphique {
  return demarrerSessionComposeeGraphique(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceComposeeGraphique));
}

/** `?code=` (QR code des feuilles) : rouvre EXACTEMENT l'instance imprimée — même catalogue et mêmes
 * fonctions de génération que l'adaptateur des feuilles (`composeeGraphique/exportEvaluation.ts`). */
function sessionInitiale(): EtatSessionComposeeGraphique {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionComposeeGraphique(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_RESTREINTE, genererExerciceComposeeGraphique, (id) => construireAvecRestreinte(id as "f" | "g")),
  );
}


/** Une puce par question de l'exercice courant — "courante" pour `indexQuestion`, "correcte"/"revele"
 * pour les questions déjà closes (`resultatsQuestionsExercice`, un élément par question close, dans
 * l'ordre), "a-venir" au-delà. */
function calculerSegmentsProgression(
  etat: EtatSessionComposeeGraphique,
  aideUtiliseeParQuestion: Partial<Record<number, boolean>>,
): EtatPuceProgression[] {
  return etat.exerciceCourant.questions.map((_, index) => {
    if (index === etat.indexQuestion) return "courante";
    const resultat = etat.resultatsQuestionsExercice[index];
    if (resultat === undefined) return "a-venir";
    if (resultat.revele) return "revele";
    return aideUtiliseeParQuestion[index] ? "aide" : "correcte";
  });
}

/** Réponse de l'élève rédigée comme la réponse attendue (« f(g(−7)) n'existe pas », « f(g(−7)) = 3 »). */
function formatReponseQuestionTexte(question: QuestionComposeeGraphique, reponse: ReponseQuestionComposeeGraphique): string {
  return texteResultat(question, reponse.resultatExiste ? (reponse.resultatValeur ?? "?").replace(/-/g, "−") : null);
}

/** État tenu en attente dès qu'une question se termine (bonne réponse, ou tentatives épuisées) —
 * l'état de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionComposeeGraphique;
  revele: boolean;
}

export function App56gen55Ancienne({ premier, controle }: PropsAncienne<ExerciceComposeeGraphique> = {}) {
  const [etat, setEtat] = useState<EtatSessionComposeeGraphique>(() => (premier ? demarrerSessionComposeeGraphique(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des questions déjà closes (puces cliquables de
   * `ProgressionPuces`) — tenu ICI, à part de `EtatSessionComposeeGraphique`, jamais dans le moteur
   * (même principe que `AppAnalyseFonction.tsx`, 4e). Remis à vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParQuestion, setAideUtiliseeParQuestion] = useState<Partial<Record<number, boolean>>>({});
  /** Incrémenté à chaque nouvel exercice (« Générer », « Nouvel exercice ») : entre dans la `key` de
   * l'écran pour vider choix et champ — `indexQuestion` seul valait 0 avant et après. */
  const [generation, setGeneration] = useState(0);
  /** Dernière réponse transmise : message ciblé sous la réponse révélée d'un choix « existe » faux. */
  const [derniere, setDerniere] = useState<ReponseQuestionComposeeGraphique | null>(null);

  /** Réutilise `calculerRecapitulatifComposeeGraphique` (même mécanisme que `RecapitulatifPanel`)
   * pour la réponse ATTENDUE : la question qui vient de se clore est toujours la DERNIÈRE entrée du
   * tableau, les questions se closent dans l'ordre. */
  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionComposeeGraphique) {
    const recap = calculerRecapitulatifComposeeGraphique(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      { corrigeDetaille: corrigeDetailleEcranCourant(), titre: derniere.libelle, votreReponse, correcte: !derniere.revele, reponseAttendue: derniere.revele ? derniere.valeur : undefined },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand la question se clôt RÉELLEMENT
   * (même garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`). Contrairement aux
   * générateurs à phases nommées fixes, PAS de garde "dernière question jamais poussée" ici :
   * `calculerRecapitulatifComposeeGraphique` lit `nouvelEtat.resultatsQuestionsExercice`, qui reste
   * peuplé même quand `nouvelEtat.terminee` devient vrai (contrairement à `scoresPartiels`, remis à
   * `{}` ailleurs) — la dernière question EST donc visible, correctement, jusqu'au prochain
   * exercice (où `historique` est de toute façon remis à vide). */
  function terminerEtape(nouvelEtat: EtatSessionComposeeGraphique, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.indexQuestion !== etat.indexQuestion || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      setAideUtiliseeParQuestion((m) => ({ ...m, [etat.indexQuestion]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        ajouterHistorique(votreReponse, nouvelEtat);
      }
      const resultatsQuestionsATerme = nouvelEtat.terminee
        ? nouvelEtat.resultats[nouvelEtat.resultats.length - 1].resultatsQuestions
        : nouvelEtat.resultatsQuestionsExercice;
      const revele = resultatsQuestionsATerme[resultatsQuestionsATerme.length - 1].revele;
      setEnAttente({ etatSuivant: nouvelEtat, revele });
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
      setGeneration((g) => g + 1);
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeParQuestion({});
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
    setGeneration((g) => g + 1);
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParQuestion({});
    setFicheOuverteIndex(null);
    setEtat(demarrerSessionComposeeGraphique(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecRestreinte(id as "f" | "g"), id)));
  }

  const exercice = etat.exerciceCourant;
  const question = exercice.questions[etat.indexQuestion];
  const niveauAideMax = niveauAideMaxQuestion(question);
  // Aide niveau 2 (E.7) : révèle le point (a;bAttendu) sur le graphe de la fonction INTERNE.
  const pointRevele = etat.niveauAide >= 2 ? { fonction: nomInterne(question.composition), point: { x: question.a, y: question.bAttendu } } : null;

  const choixFaux = enAttente?.revele && derniere && derniere.resultatExiste !== question.resultatExiste;
  const cibleChoix = choixFaux && derniere ? cibleComposeeGraphique(exercice, question, { resultatExiste: derniere.resultatExiste, valeur: null }) : null;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeComposeeGraphique(exercice), lettreEtape(etat.indexQuestion))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(cibleChoix
          ? {
              messageRevele: (
                <span>
                  Ce n'était pas la bonne réponse (une seule tentative sur le choix « existe / n'existe pas »). <RenduFragments fragments={cibleChoix} />
                </span>
              ),
            }
          : {}),
        reponseAttendue: (
          <span>
            <Katex expression={resultatLatex(question).latex} />
            {resultatLatex(question).existe ? null : " n'existe pas"}
          </span>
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
        <h1 className="app-title">Composée de fonctions — lecture graphique</h1>
        <p className="app-subtitle">Limites et asymptotes</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParQuestion)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? OPTIONS_RESTREINTE} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifComposeeGraphique(etat)} />
          <p className="prompt-text">
            Question {etat.indexQuestion + 1}/{exercice.questions.length}
          </p>
          <EtapeQuestionComposeeGraphique
            key={`${generation}-${etat.indexQuestion}`}
            exercice={exercice}
            question={question}
            donnees={<PaireGraphesComposeeGraphique exercice={exercice} pointRevele={pointRevele} />}
            tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
            tentativesMax={etat.reglages.tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={niveauAideMax}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(reponse) => {
              setDerniere(reponse);
              terminerEtape(soumettreReponseQuestion(etat, reponse), <>{formatReponseQuestionTexte(question, reponse)}</>);
            }}
            diagnostiquer={(reponse) => diagnostiquerReponseQuestion(question, reponse)}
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

// --- 5e (6h) : variante « racine et inverse » ajoutée en fin de catalogue (chantier D1, 04/12/2026) -------------
const CATALOGUE_56GEN55 = [...CATALOGUE_RESTREINTE, ...CATALOGUE_RACINE_INVERSE];

/** Tirage de l'appli : « racine et inverse » une fois sur trois, sinon le tirage d'origine (celui de l'adaptateur
 * et des `?code=` libres, inchangé). */
export function genererExercice56gen55Libre(): ExerciceComposeeGraphique | ExerciceRacineInverse {
  return Math.random() < 1 / 3 ? genererRacineInverse() : genererExerciceComposeeGraphique();
}

export function variante56gen55(id: string): ExerciceComposeeGraphique | ExerciceRacineInverse {
  return id === "racineInverse" ? genererRacineInverse() : construireAvecRestreinte(id as "f" | "g");
}

export function App56gen55() {
  return (
    <AppMixte56<ExerciceComposeeGraphique, ExerciceRacineInverse, PhaseRacineInverse>
      catalogue={CATALOGUE_56GEN55}
      genererLibreAdaptateur={genererExerciceComposeeGraphique}
      genererLibre={genererExercice56gen55Libre}
      genererVariante={variante56gen55}
      estNouvelle={estRacineInverse}
      genererLibreNouvelle={genererRacineInverse}
      rendreAncienne={(p) => <App56gen55Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen55", titre: "Composée de fonctions — lecture graphique", eyebrow: "5e (6h) — Entraînement", sousTitre: "Limites et asymptotes", definition: DEFINITION_RACINE_INVERSE, largeurFigure: 460 }}
      voie1={{ rendreEcran: rendreEcranRacineInverse }}
    />
  );
}
