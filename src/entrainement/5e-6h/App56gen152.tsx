// Copie (56gen152, « Géométrie vectorielle du plan et de l'espace », 13/12/2026) de 56gen130 (`quizOrthogonalite`) — même mécanique, banque propre.
import { useState } from "react";
import type { VarianteQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/core/quizProduitScalaire.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { demarrerSessionQuizProduitScalaire, soumettreReponseQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/moteur/sessionQuizProduitScalaire";
import type { EtatSessionQuizProduitScalaire, ResultatExerciceQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/moteur/typesQuizProduitScalaire";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurSansRepetition, etendueNombreQuestions, nombreQuestions } from "./generateurs56/quizProduitScalaire";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { EtapeQuestionQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/composants/EtapeQuestionQuizProduitScalaire";
import { ResultatPanelQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/composants/ResultatPanelQuizProduitScalaire";
import { ResumeSessionQuizProduitScalaire } from "./generateurs56/quizProduitScalaire/composants/ResumeSessionQuizProduitScalaire";
import { useNoterEssai } from "../../lib/suiviContexte";

/** `nombreExercices` = taille RÉELLE de la banque du thème (`.claude/rules/quiz-generators.md`,
 * piège du nombre fixe) : couplé à `creerGenerateurSansRepetition`, une session parcourt toutes les
 * affirmations du thème choisi sans jamais en répéter une, même si la banque change de taille. */
function reglagesPour(theme: VarianteQuizProduitScalaire): ReglagesSession5e {
  return { nombreExercices: nombreQuestions(theme), tentativesMax: 1 };
}

const ETENDUE_QUESTIONS = etendueNombreQuestions();

function nouvelleSession(theme: VarianteQuizProduitScalaire): EtatSessionQuizProduitScalaire {
  return demarrerSessionQuizProduitScalaire(reglagesPour(theme), creerGenerateurSansRepetition(theme));
}

/** 56gen152 — « Vrai ou faux : produit scalaire » (5e (6h), « Géométrie vectorielle du plan et de l’espace », quiz de synthèse). Même mécanique que le quiz
 * 56gen65 : l'ÉLÈVE choisit le thème (un par point du chapitre, plus les pièges) ; « Changer de thème » ramène à cet
 * écran ; `nombreExercices` = taille réelle de la banque du thème (`.claude/rules/quiz-generators.md`). Le panneau dev
 * (`SelecteurVarianteDev`) reste réservé au développement. */
export function App56gen152() {
  const noterEssai = useNoterEssai();
  const [themeChoisi, setThemeChoisi] = useState<VarianteQuizProduitScalaire | null>(null);
  const [etat, setEtat] = useState<EtatSessionQuizProduitScalaire | null>(null);
  const [dernierResultat, setDernierResultat] = useState<ResultatExerciceQuizProduitScalaire | null>(null);

  function choisirTheme(theme: VarianteQuizProduitScalaire) {
    setThemeChoisi(theme);
    setEtat(nouvelleSession(theme));
    setDernierResultat(null);
  }

  function onValider(reponse: boolean) {
    if (!etat) return;
    const nouvelEtat = soumettreReponseQuizProduitScalaire(etat, reponse);
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    // « Mon suivi » (`lib/suiviEssais.ts`) : chaque affirmation répondue = un essai d'un écran, gardé sur l'appareil.
    if (resultat && nouvelEtat.resultats.length > etat.resultats.length) noterEssai([resultat.revele ? "revele" : "correcte"], resultat.variante);
    setDernierResultat(resultat);
    setEtat(nouvelEtat);
  }

  function onGenererDev(varianteId: string) {
    const theme = varianteId as VarianteQuizProduitScalaire;
    setThemeChoisi(theme);
    setDernierResultat(null);
    setEtat(demarrerSessionQuizProduitScalaire(reglagesPour(theme), () => construireAvecVarianteId(theme)));
  }

  const enCoursDeSession = etat !== null && !etat.terminee && !dernierResultat;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Vrai ou faux : produit scalaire</h1>
        <p className="app-subtitle">{themeChoisi ? (CATALOGUE_VARIANTES.find((v) => v.id === themeChoisi)?.label ?? "Géométrie vectorielle du plan et de l’espace") : "Géométrie vectorielle du plan et de l’espace"}</p>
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
            <ResultatPanelQuizProduitScalaire
              resultat={dernierResultat}
              labelBouton={etat.terminee ? "Voir le résumé" : "Question suivante"}
              onContinuer={() => setDernierResultat(null)}
            />
          ) : etat.terminee ? (
            <ResumeSessionQuizProduitScalaire
              resultats={etat.resultats}
              onRecommencer={() => themeChoisi && setEtat(nouvelleSession(themeChoisi))}
              onChangerTheme={() => {
                setThemeChoisi(null);
                setEtat(null);
              }}
            />
          ) : (
            <EtapeQuestionQuizProduitScalaire question={etat.exerciceCourant.question} onValider={onValider} />
          )}{" "}
        </div>
      </main>
    </div>
  );
}
