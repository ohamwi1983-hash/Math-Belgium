// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen176.tsx` (64gen56, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026) — même mécanique, banque propre.
import { useState } from "react";
import type { VarianteQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/core/quizAnalytiqueEspace64.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizAnalytiqueEspace64, soumettreReponseQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/moteur/sessionQuizAnalytiqueEspace64";
import type { EtatSessionQuizAnalytiqueEspace64, ResultatExerciceQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/moteur/typesQuizAnalytiqueEspace64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs64/quizAnalytiqueEspace64";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/composants/EtapeQuestionQuizAnalytiqueEspace64";
import { ResultatPanelQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/composants/ResultatPanelQuizAnalytiqueEspace64";
import { ResumeSessionQuizAnalytiqueEspace64 } from "./generateurs64/quizAnalytiqueEspace64/composants/ResumeSessionQuizAnalytiqueEspace64";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`,
 * piège du nombre fixe) : couplé à `creerGenerateurSansRepetition`, une session parcourt toutes les
 * affirmations du thème choisi sans jamais en répéter une, même si la banque change de taille. */
function reglagesPour(theme: VarianteQuizAnalytiqueEspace64): ReglagesSession5e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizAnalytiqueEspace64): EtatSessionQuizAnalytiqueEspace64 {
  return demarrerSessionQuizAnalytiqueEspace64(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** 64gen56 — « Géométrie analytique de l'espace — vrai ou faux » (6e (4h), quiz de synthèse ; mécanique de 56gen176, banque
 * propre). Même mécanique que le quiz 56gen65 : l'ÉLÈVE choisit le thème (un par point du chapitre, plus les pièges) ; « Changer de thème » ramène à cet
 * écran ; `nombreExercices` = taille réelle de la banque du thème (`.claude/rules/quiz-generators.md`). Le panneau dev
 * (`SelecteurVarianteDev`) reste réservé au développement. */
export function App64gen56() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizAnalytiqueEspace64 | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizAnalytiqueEspace64 | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizAnalytiqueEspace64 | null>(null);

  function choisirTheme(theme: VarianteQuizAnalytiqueEspace64) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizAnalytiqueEspace64(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizAnalytiqueEspace64;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizAnalytiqueEspace64(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Géométrie analytique de l'espace — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Géométrie analytique de l'espace") : "Géométrie analytique de l'espace"}</p>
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
            <ResultatPanelQuizAnalytiqueEspace64
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizAnalytiqueEspace64
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizAnalytiqueEspace64 question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
