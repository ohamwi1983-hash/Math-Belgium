// Copie (64gen42, 6e (4h) « Calcul vectoriel dans l’espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen152 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
import type { ResultatExerciceQuizVecteursEspace64 } from "../moteur/typesQuizVecteursEspace64";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  resultats: ResultatExerciceQuizVecteursEspace64[];
  onRecommencer: () => void;
  onChangerTheme: () => void;
}

function libelleVraiFaux(reponse: boolean): string {
  return reponse ? "Vrai" : "Faux";
}

/** Récapitulatif final à plat, coloré (convention CLAUDE.md) : seulement le nombre
 * de bonnes réponses, plus aucun score depuis le retrait du comptage des points —
 * `onChangerTheme` ramène à l'écran de choix du thème DE CE générateur, jamais à l'accueil global
 * de la plateforme (voir `App5gen42.tsx`). */
export function ResumeSessionQuizVecteursEspace64({ resultats, onRecommencer, onChangerTheme }: Props) {
  const nombreCorrectes = resultats.filter((r) => r.score === 100).length;

  return (
    <div>
      <h2 className="result-title">Thème terminé</h2>
      <p className="result-subtitle">
        {nombreCorrectes} / {resultats.length} bonnes réponses
      </p>
      <div className="summary-table-scroll">
        <table className="summary-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Affirmation</th>
              <th>Ta réponse</th>
              <th>Correcte</th>
            </tr>
          </thead>
          <tbody>
            {resultats.map((resultat, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>
                  <TexteRiche5e texte={resultat.question.enonce} />
                </td>
                <td>{libelleVraiFaux(resultat.reponseChoisie)}</td>
                <td>{resultat.score === 100 ? "✓" : "✗"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn btn-primary" onClick={onRecommencer}>
        Refaire ce thème
      </button>
      <button type="button" className="btn" onClick={onChangerTheme}>
        Changer de thème
      </button>
    </div>
  );
}
