import { useState } from "react";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import type { ExerciceFormeCanoniqueFonctionReference, ReponseTvFR } from "../core/formeCanoniqueFonctionsReference.types";
import {
  formatGabaritEtape2Latex,
  formatGabaritEtape3Latex,
  formatGabaritEtape4Latex,
  formatGabaritLatex,
  nombreSigne,
} from "../ui/formatFormeCanoniqueFonctionsReference";
import { cibleFinale, diagnostiquerFonctionFamille } from "../moteur/verificationFormeCanoniqueFonctionsReference";
import { placeholderEquation } from "../ui/formatFonctionsReference";
import { formatMessageErreur } from "../ui/messageErreur";
import { courbeEtape2, courbeEtape3, courbeEtape4 } from "../ui/mafsFormeCanoniqueFonctionsReference";
import { MafsGraphFormeCanoniqueFonctionsReference } from "./MafsGraphFormeCanoniqueFonctionsReference";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceFormeCanoniqueFonctionReference;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (reponse: ReponseTvFR) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const COULEUR_BLEU = "#1971c2";
const COULEUR_ORANGE = "#f08c00";
const COULEUR_VERT = "#2f9e44";

/** Étape 5 (section 2 de la spec), dernière étape : le graphe affiche les 3 traces confirmées
 * (bleu = étape 2, orange = étape 3, vert = étape 4), curseur TV, champ "fonction intermédiaire"
 * final — la fonction complète. */
export function EtapeTvFR({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [tv, setTv] = useState(0);
  const [fonctionIntermediaire, setFonctionIntermediaire] = useState("");

  const curseurErrone = tentativesUtilisees > 0 && tv !== exercice.tv;
  // Statut PROPRE au champ texte — jamais dérivé du seul curseur TV (même correctif que
  // EtapeThFR.tsx : un champ juste avec un curseur TV faux, ou l'inverse, doit rester détecté).
  const statutChamp = tentativesUtilisees > 0
    ? diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleFinale(exercice))
    : undefined;
  const champErrone = statutChamp !== undefined && statutChamp !== "correct";
  const montrerErreur = curseurErrone || champErrone;
  const complet = fonctionIntermediaire.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleFinale(exercice)) === "parse_error" ? messageIllisible("Expression non reconnue : écris la fonction avec x et les signes du clavier (vérifie les parenthèses ; racine : sqrt(…), racine cubique : cbrt(…), valeur absolue : abs(…))", placeholderEquation(exercice.famille)) : null;

  const formeCanoniqueComplete = formatGabaritLatex(exercice);
  const fonctionEtape2 = courbeEtape2(exercice);
  const enonceEtape2 = formatGabaritEtape2Latex(exercice);
  const fonctionEtape3 = courbeEtape3(exercice);
  const enonceEtape3 = formatGabaritEtape3Latex(exercice);
  const fonctionEtape4 = courbeEtape4(exercice);
  const enonceEtape4 = formatGabaritEtape4Latex(exercice);
  const live = { ...fonctionEtape4, tv };

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formeCanoniqueComplete} block />
      </div>
      <p className="prompt-text">
        Choisis la translation verticale (<strong>TV</strong>) à partir de <Katex expression={enonceEtape4} />, puis
        écris la fonction obtenue <Katex expression="f(x)" />.
      </p>
      <MafsGraphFormeCanoniqueFonctionsReference
        confirmees={[
          { parametres: fonctionEtape2, couleur: COULEUR_BLEU, labelLatex: enonceEtape2 },
          { parametres: fonctionEtape3, couleur: COULEUR_ORANGE, labelLatex: enonceEtape3 },
          { parametres: fonctionEtape4, couleur: COULEUR_VERT, labelLatex: enonceEtape4 },
        ]}
        live={live}
      />
      <div className="curseur-row">
        <label className={curseurErrone ? "curseur-champ is-erronee" : "curseur-champ"} htmlFor="curseur-tv-fr">
          <span>TV : {nombreSigne(tv)}</span>
          <input id="curseur-tv-fr" type="range" min={-5} max={5} step={1} value={tv} onChange={(e) => setTv(Number(e.target.value))} />
        </label>
      </div>
      <ApercuExpressionLatex texte={fonctionIntermediaire} label="f(x) =" />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="tv-fr-fonction-intermediaire">
          f(x) =
        </label>
        <input
          id="tv-fr-fonction-intermediaire"
          className={`text-input${champErrone ? " is-erronee" : ""}`}
          placeholder={placeholderEquation(exercice.famille)}
          value={fonctionIntermediaire}
          onChange={(e) => setFonctionIntermediaire(e.target.value)}
        />
      </div>
      {!validation && (
        <>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!complet}
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ tv, fonctionIntermediaire }))}
        >
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : montrerErreur && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
