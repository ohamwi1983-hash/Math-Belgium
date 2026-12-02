// Copie 5e (6h) de `5e-4h/App5gen40.tsx` (56gen42 ← 5gen40, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { VarianteQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/core/quizTrigonometrie5e.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizTrigonometrie5e, soumettreReponseQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/moteur/sessionQuizTrigonometrie5e";
import type { EtatSessionQuizTrigonometrie5e, ResultatExerciceQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/moteur/typesQuizTrigonometrie5e";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs56/quizFonctionsTrigonometriques/index";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/composants/EtapeQuestionQuizTrigonometrie5e";
import { ResultatPanelQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/composants/ResultatPanelQuizTrigonometrie5e";
import { ResumeSessionQuizTrigonometrie5e } from "./generateurs56/quizFonctionsTrigonometriques/composants/ResumeSessionQuizTrigonometrie5e";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille réelle de la banque du thème choisi (`nombreQuestions`,
 * `generateurs5e/quizTrigonometrie5e/index.ts`) — jamais une constante fixe : couplé à
 * `creerGenerateurSansRepetition`, une session parcourt donc toutes les questions du thème sans
 * jamais en répéter une (convention `.claude/rules/quiz-generators.md`). */
function reglagesPourTheme(theme: VarianteQuizTrigonometrie5e): ReglagesSession5e {
  return {
    nombreExercices: nombreQuestions(theme),
    tentativesMax: 1,
  };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizTrigonometrie5e): EtatSessionQuizTrigonometrie5e {
  return demarrerSessionQuizTrigonometrie5e(reglagesPourTheme(theme), creerGenerateurSansRepetition(theme));
}

/** 56gen42 — « Fonctions trigonométriques » (quiz vrai/faux, 5e (6h), copie enrichie de 5gen40), réplique mécanique du patron quiz
 * vrai/faux déjà établi au chapitre 1 (5gen39) et sur le 4e (gen59-62). Contrairement aux autres
 * générateurs, le thème (variante) n'est pas tiré au hasard : c'est l'ÉLÈVE qui le choisit sur un
 * écran d'accueil dédié. "Changer de thème" (`ResumeSessionQuizTrigonometrie5e`) ramène à CET écran
 * de choix, jamais à l'accueil global de la plateforme (`onRetourAccueil`, réservé au bouton
 * "← Accueil"). Le panneau dev (`SelecteurVarianteDev`, 5e) reste réservé au développement, jamais
 * visible sur l'écran normal donné aux élèves. */
export function App56gen42() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizTrigonometrie5e | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizTrigonometrie5e | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizTrigonometrie5e | null>(null);

  function choisirTheme(theme: VarianteQuizTrigonometrie5e) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizTrigonometrie5e(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizTrigonometrie5e;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizTrigonometrie5e(reglagesPourTheme(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Fonctions trigonométriques — vrai ou faux</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Fonctions trigonométriques") : "Fonctions trigonométriques"}</p>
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
            <ResultatPanelQuizTrigonometrie5e
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizTrigonometrie5e
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizTrigonometrie5e question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
