// Copie (56gen176, « Géométrie analytique de l'espace », 14/12/2026) de 56gen152 (`quizProduitScalaire`) — même mécanique, banque propre.
import { useState } from "react";
import type { VarianteQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/core/quizAnalytiqueEspace.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizAnalytiqueEspace, soumettreReponseQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/moteur/sessionQuizAnalytiqueEspace";
import type { EtatSessionQuizAnalytiqueEspace, ResultatExerciceQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/moteur/typesQuizAnalytiqueEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs56/quizAnalytiqueEspace";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/composants/EtapeQuestionQuizAnalytiqueEspace";
import { ResultatPanelQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/composants/ResultatPanelQuizAnalytiqueEspace";
import { ResumeSessionQuizAnalytiqueEspace } from "./generateurs56/quizAnalytiqueEspace/composants/ResumeSessionQuizAnalytiqueEspace";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`,
 * piège du nombre fixe) : couplé à `creerGenerateurSansRepetition`, une session parcourt toutes les
 * affirmations du thème choisi sans jamais en répéter une, même si la banque change de taille. */
function reglagesPour(theme: VarianteQuizAnalytiqueEspace): ReglagesSession5e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizAnalytiqueEspace): EtatSessionQuizAnalytiqueEspace {
  return demarrerSessionQuizAnalytiqueEspace(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** 56gen176 — « Vrai ou faux : géométrie analytique de l'espace » (5e (6h), « Géométrie analytique de l'espace », quiz de synthèse). Même mécanique que le quiz
 * 56gen65 : l'ÉLÈVE choisit le thème (un par point du chapitre, plus les pièges) ; « Changer de thème » ramène à cet
 * écran ; `nombreExercices` = taille réelle de la banque du thème (`.claude/rules/quiz-generators.md`). Le panneau dev
 * (`SelecteurVarianteDev`) reste réservé au développement. */
export function App56gen176() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizAnalytiqueEspace | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizAnalytiqueEspace | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizAnalytiqueEspace | null>(null);

  function choisirTheme(theme: VarianteQuizAnalytiqueEspace) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizAnalytiqueEspace(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizAnalytiqueEspace;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizAnalytiqueEspace(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Vrai ou faux : géométrie analytique de l'espace</h1>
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
            <ResultatPanelQuizAnalytiqueEspace
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizAnalytiqueEspace
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizAnalytiqueEspace question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
