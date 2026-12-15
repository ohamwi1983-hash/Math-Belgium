// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen70.tsx` (64gen80, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import type { VarianteQuizCombinatoire } from "./generateurs64/quizCombinatoire64/core6e/quizCombinatoire.types";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { demarrerSessionQuizCombinatoire, soumettreReponseQuizCombinatoire } from "./generateurs64/quizCombinatoire64/moteur6e/sessionQuizCombinatoire";
import type { EtatSessionQuizCombinatoire, ResultatExerciceQuizCombinatoire } from "./generateurs64/quizCombinatoire64/moteur6e/typesQuizCombinatoire";
import {
  CATALOGUE_VARIANTES,
  construireAvecVarianteId,
  creerGenerateurSansRepetition,
  etendueNombreQuestions,
  nombreQuestions,
} from "./generateurs64/quizCombinatoire64/generateurs6e/quizCombinatoire";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { EtapeQuestionQuizCombinatoire } from "./generateurs64/quizCombinatoire64/components6e/EtapeQuestionQuizCombinatoire";
import { ResultatPanelQuizCombinatoire } from "./generateurs64/quizCombinatoire64/components6e/ResultatPanelQuizCombinatoire";
import { ResumeSessionQuizCombinatoire } from "./generateurs64/quizCombinatoire64/components6e/ResumeSessionQuizCombinatoire";
import { useNoterEssai } from "../../lib/suiviContexte";

/** Une session = toutes les questions du thème choisi (`nombreQuestions`, taille réelle de la banque,
 * jamais une constante en dur), couplé à `creerGenerateurSansRepetition` : aucune question n'est
 * répétée. */
function reglagesPourTheme(theme: VarianteQuizCombinatoire): ReglagesSession6e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizCombinatoire): EtatSessionQuizCombinatoire {
  return demarrerSessionQuizCombinatoire(reglagesPourTheme(theme), creerGenerateurSansRepetition(theme));
}

/** Contrairement à la plupart des générateurs, le thème (variante) n'est pas tiré au hasard : c'est
 * l'ÉLÈVE qui le choisit sur un écran d'accueil dédié — même principe que 6gen64/65/66/67/68/69. Le
 * panneau dev (`SelecteurVarianteDev`) reste réservé au développement, jamais visible sur l'écran
 * normal donné aux élèves. */
export function App64gen80() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizCombinatoire | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizCombinatoire | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizCombinatoire | null>(null);

  function choisirTheme(theme: VarianteQuizCombinatoire) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizCombinatoire(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizCombinatoire;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizCombinatoire(reglagesPourTheme(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Analyse combinatoire — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label : "Analyse combinatoire"}</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
        {enCoursDeSession && etat && (
          <div className="progress">
            <div className="progress-label">
              <span>
                Question {etat.indexExercice + 1} / {etat.reglages.nombreExercices}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(etat.indexExercice / etat.reglages.nombreExercices) * 100}%` }} />
            </div>
          </div>
        )}
      </header>

      <main className="card">
        {!etat ? (
          <div>
            <h2 className="result-title">Choisis un thème</h2>
            <p className="result-subtitle">
              {CATALOGUE_VARIANTES.length} thèmes, un par point du cours,{" "}
              {ETENDUE_QUESTIONS.min === ETENDUE_QUESTIONS.max ? ETENDUE_QUESTIONS.min : `${ETENDUE_QUESTIONS.min} à ${ETENDUE_QUESTIONS.max}`} affirmations vrai/faux
              chacun — révision complète du chapitre « Analyse combinatoire ».
            </p>
            <div className="accueil-choix">
              {CATALOGUE_VARIANTES.map((variante, index) => (
                <button key={variante.id} type="button" className="btn btn-primary" onClick={() => choisirTheme(variante.id)}>
                  {index + 1}. {variante.label}
                </button>
              ))}
            </div>
          </div>
        ) : dernierResultat ? (
          <ResultatPanelQuizCombinatoire
            resultat={dernierResultat}
            labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
            onContinuer={() => setDernierResultat(null)}
          />
        ) : etat.terminee ? (
          <ResumeSessionQuizCombinatoire
            resultats={etat.resultats}
            onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
            onChangerTheme={() => {
              setThemeChoisi(null);
              setEtat(null);
            }}
          />
        ) : (
          <EtapeQuestionQuizCombinatoire question={etat.exerciceCourant.question} onValider={onValider} />
        )}
      </main>
    </div>
  );
}
