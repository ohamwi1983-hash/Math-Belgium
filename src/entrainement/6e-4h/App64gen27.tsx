// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen67.tsx` (64gen27, « Intégrales et primitives »).
import { useState } from "react";
import type { VarianteQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/core6e/quizIntegralesPrimitives.types";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { demarrerSessionQuizIntegralesPrimitives, soumettreReponseQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/moteur6e/sessionQuizIntegralesPrimitives";
import type { EtatSessionQuizIntegralesPrimitives, ResultatExerciceQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/moteur6e/typesQuizIntegralesPrimitives";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { EtapeQuestionQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/components6e/EtapeQuestionQuizIntegralesPrimitives";
import { ResultatPanelQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/components6e/ResultatPanelQuizIntegralesPrimitives";
import { ResumeSessionQuizIntegralesPrimitives } from "./generateurs64/quizIntegrales/components6e/ResumeSessionQuizIntegralesPrimitives";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème choisi (`nombreQuestions`, jamais une
 * constante : convention `.claude/rules/quiz-generators.md`) : couplé à
 * `creerGenerateurSansRepetition`, une session parcourt toutes les questions du thème sans jamais en
 * répéter une. */
function reglages(theme: VarianteQuizIntegralesPrimitives): ReglagesSession6e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

function nouvelleSession(theme: VarianteQuizIntegralesPrimitives): EtatSessionQuizIntegralesPrimitives {
  return demarrerSessionQuizIntegralesPrimitives(reglages(theme), creerGenerateurSansRepetition(theme));
}

const ETENDUE = etendueNombreQuestions();
const TEXTE_NOMBRE = ETENDUE.min === ETENDUE.max ? `${ETENDUE.min}` : `${ETENDUE.min} à ${ETENDUE.max}`;

/** Contrairement à la plupart des générateurs, le thème (variante) n'est pas tiré au hasard : c'est
 * l'ÉLÈVE qui le choisit sur un écran d'accueil dédié — même principe que 6gen64/6gen65/6gen66. Le
 * panneau dev (`SelecteurVarianteDev`) reste réservé au développement, jamais visible sur l'écran
 * normal donné aux élèves. */
export function App64gen27() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizIntegralesPrimitives | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizIntegralesPrimitives | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizIntegralesPrimitives | null>(null);

  function choisirTheme(theme: VarianteQuizIntegralesPrimitives) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizIntegralesPrimitives(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizIntegralesPrimitives;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizIntegralesPrimitives(reglages(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Intégrales et primitives — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label : "Intégrales et primitives"}</p>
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
            <p className="result-subtitle">{CATALOGUE_VARIANTES.length} thèmes, {TEXTE_NOMBRE} affirmations vrai/faux chacun — révision complète du chapitre « Intégrales et primitives ».</p>
            <div className="accueil-choix">
              {CATALOGUE_VARIANTES.map((variante, index) => (
                <button key={variante.id} type="button" className="btn btn-primary" onClick={() => choisirTheme(variante.id)}>
                  {index + 1}. {variante.label}
                </button>
              ))}
            </div>
          </div>
        ) : dernierResultat ? (
          <ResultatPanelQuizIntegralesPrimitives
            resultat={dernierResultat}
            labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
            onContinuer={() => setDernierResultat(null)}
          />
        ) : etat.terminee ? (
          <ResumeSessionQuizIntegralesPrimitives
            resultats={etat.resultats}
            onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
            onChangerTheme={() => {
              setThemeChoisi(null);
              setEtat(null);
            }}
          />
        ) : (
          <EtapeQuestionQuizIntegralesPrimitives question={etat.exerciceCourant.question} onValider={onValider} />
        )}
      </main>
    </div>
  );
}
