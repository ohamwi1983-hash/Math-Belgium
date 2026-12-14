// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen152.tsx` (64gen42, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS B du 14/12/2026) — même mécanique, banque propre.
import { useState } from "react";
import type { VarianteQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/core/quizVecteursEspace64.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizVecteursEspace64, soumettreReponseQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/moteur/sessionQuizVecteursEspace64";
import type { EtatSessionQuizVecteursEspace64, ResultatExerciceQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/moteur/typesQuizVecteursEspace64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs64/quizVecteursEspace64";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/composants/EtapeQuestionQuizVecteursEspace64";
import { ResultatPanelQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/composants/ResultatPanelQuizVecteursEspace64";
import { ResumeSessionQuizVecteursEspace64 } from "./generateurs64/quizVecteursEspace64/composants/ResumeSessionQuizVecteursEspace64";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`,
 * piège du nombre fixe) : couplé à `creerGenerateurSansRepetition`, une session parcourt toutes les
 * affirmations du thème choisi sans jamais en répéter une, même si la banque change de taille. */
function reglagesPour(theme: VarianteQuizVecteursEspace64): ReglagesSession5e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizVecteursEspace64): EtatSessionQuizVecteursEspace64 {
  return demarrerSessionQuizVecteursEspace64(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** 64gen42 — « Calcul vectoriel dans l'espace — vrai ou faux » (6e (4h), quiz de synthèse ; mécanique de 56gen152, banque
 * propre). Même mécanique que le quiz 56gen65 : l'ÉLÈVE choisit le thème (un par point du chapitre, plus les pièges) ; « Changer de thème » ramène à cet
 * écran ; `nombreExercices` = taille réelle de la banque du thème (`.claude/rules/quiz-generators.md`). Le panneau dev
 * (`SelecteurVarianteDev`) reste réservé au développement. */
export function App64gen42() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizVecteursEspace64 | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizVecteursEspace64 | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizVecteursEspace64 | null>(null);

  function choisirTheme(theme: VarianteQuizVecteursEspace64) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizVecteursEspace64(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizVecteursEspace64;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizVecteursEspace64(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Calcul vectoriel dans l'espace — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Calcul vectoriel dans l'espace") : "Calcul vectoriel dans l'espace"}</p>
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
            <ResultatPanelQuizVecteursEspace64
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizVecteursEspace64
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizVecteursEspace64 question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
