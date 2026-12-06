// Copie (56gen81, « Continuité », 06/12/2026) de la copie 5e (6h) du quiz 56gen65 (`quizContinuite`) — même mécanique, banque propre.
import { useState } from "react";
import type { VarianteQuizContinuite } from "./generateurs56/quizContinuite/core/quizContinuite.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizContinuite, soumettreReponseQuizContinuite } from "./generateurs56/quizContinuite/moteur/sessionQuizContinuite";
import type { EtatSessionQuizContinuite, ResultatExerciceQuizContinuite } from "./generateurs56/quizContinuite/moteur/typesQuizContinuite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs56/quizContinuite";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizContinuite } from "./generateurs56/quizContinuite/composants/EtapeQuestionQuizContinuite";
import { ResultatPanelQuizContinuite } from "./generateurs56/quizContinuite/composants/ResultatPanelQuizContinuite";
import { ResumeSessionQuizContinuite } from "./generateurs56/quizContinuite/composants/ResumeSessionQuizContinuite";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`,
 * piège du nombre fixe) : couplé à `creerGenerateurSansRepetition`, une session parcourt toutes les
 * affirmations du thème choisi sans jamais en répéter une, même si la banque change de taille. */
function reglagesPour(theme: VarianteQuizContinuite): ReglagesSession5e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizContinuite): EtatSessionQuizContinuite {
  return demarrerSessionQuizContinuite(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** 56gen81 — « Vrai ou faux : continuité » (5e (6h), « Continuité », quiz de synthèse). Même mécanique que le quiz
 * 56gen65 : l'ÉLÈVE choisit le thème (un par point du chapitre, plus les pièges) ; « Changer de thème » ramène à cet
 * écran ; `nombreExercices` = taille réelle de la banque du thème (`.claude/rules/quiz-generators.md`). Le panneau dev
 * (`SelecteurVarianteDev`) reste réservé au développement. */
export function App56gen81() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizContinuite | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizContinuite | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizContinuite | null>(null);

  function choisirTheme(theme: VarianteQuizContinuite) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizContinuite(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizContinuite;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizContinuite(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Vrai ou faux : continuité</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Continuité") : "Continuité"}</p>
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
        <div className="card-body">
          {!etat ? (
            <div>
              <h2 className="result-title">Choisis un thème</h2>
              <p className="result-subtitle">
                {CATALOGUE_VARIANTES.length} thèmes,{" "}
                {ETENDUE_QUESTIONS.min === ETENDUE_QUESTIONS.max
                  ? `${ETENDUE_QUESTIONS.max} affirmations`
                  : `${ETENDUE_QUESTIONS.min} à ${ETENDUE_QUESTIONS.max} affirmations`}{" "}
                vrai/faux chacun — révision complète du chapitre.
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
            <ResultatPanelQuizContinuite
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizContinuite
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizContinuite question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
