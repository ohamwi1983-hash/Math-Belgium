// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen69.tsx` (64gen67, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import type { VarianteQuizProbabilites } from "./generateurs64/quizProbabilite64/core6e/quizProbabilites.types";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { demarrerSessionQuizProbabilites, soumettreReponseQuizProbabilites } from "./generateurs64/quizProbabilite64/moteur6e/sessionQuizProbabilites";
import type { EtatSessionQuizProbabilites, ResultatExerciceQuizProbabilites } from "./generateurs64/quizProbabilite64/moteur6e/typesQuizProbabilites";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs64/quizProbabilite64/generateurs6e/quizProbabilites";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { EtapeQuestionQuizProbabilites } from "./generateurs64/quizProbabilite64/components6e/EtapeQuestionQuizProbabilites";
import { ResultatPanelQuizProbabilites } from "./generateurs64/quizProbabilite64/components6e/ResultatPanelQuizProbabilites";
import { ResumeSessionQuizProbabilites } from "./generateurs64/quizProbabilite64/components6e/ResumeSessionQuizProbabilites";
import { useNoterEssai } from "../../lib/suiviContexte";

/** 64gen67 : `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`, piège du nombre
 * fixe ; 6gen69 avait 35 affirmations par thème, la banque 4h en a 13 à 17) : couplé à `creerGenerateurSansRepetition`,
 * une session parcourt toutes les affirmations du thème sans jamais en répéter une. */
function reglagesPour(theme: VarianteQuizProbabilites): ReglagesSession6e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizProbabilites): EtatSessionQuizProbabilites {
  return demarrerSessionQuizProbabilites(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** Contrairement à la plupart des générateurs, le thème (variante) n'est pas tiré au hasard : c'est
 * l'ÉLÈVE qui le choisit sur un écran d'accueil dédié (un thème par point du cours 4h) — même principe que 6gen64/6gen65/6gen66/
 * 6gen67/6gen68. Le panneau dev (`SelecteurVarianteDev`) reste réservé au développement, jamais
 * visible sur l'écran normal donné aux élèves. */
export function App64gen67() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizProbabilites | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizProbabilites | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizProbabilites | null>(null);

  function choisirTheme(theme: VarianteQuizProbabilites) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizProbabilites(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizProbabilites;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizProbabilites(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Probabilité — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Probabilité") : "Probabilité"}</p>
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
              {CATALOGUE_VARIANTES.length} thèmes, {ETENDUE_QUESTIONS.min} à {ETENDUE_QUESTIONS.max} affirmations vrai/faux chacun — révision complète du chapitre « Probabilité ».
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
          <ResultatPanelQuizProbabilites
            resultat={dernierResultat}
            labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
            onContinuer={() => setDernierResultat(null)}
          />
        ) : etat.terminee ? (
          <ResumeSessionQuizProbabilites
            resultats={etat.resultats}
            onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
            onChangerTheme={() => {
              setThemeChoisi(null);
              setEtat(null);
            }}
          />
        ) : (
          <EtapeQuestionQuizProbabilites question={etat.exerciceCourant.question} onValider={onValider} />
        )}
      </main>
    </div>
  );
}
