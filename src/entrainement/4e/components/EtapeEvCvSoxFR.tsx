import { useState } from "react";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import type { ExerciceFormeCanoniqueFonctionReference, ReponseEvCvSoxFR } from "../core/formeCanoniqueFonctionsReference.types";
import { cibleEtape4, diagnostiquerFonctionFamille, evaluerEvCvSoxFR } from "../moteur/verificationFormeCanoniqueFonctionsReference";
import { FONCTION_ETAPE4, formatGabaritEtape2Latex, formatGabaritEtape3Latex, formatGabaritLatex } from "../ui/formatFormeCanoniqueFonctionsReference";
import { placeholderEquation } from "../ui/formatFonctionsReference";
import { courbeEtape2, courbeEtape3 } from "../ui/mafsFormeCanoniqueFonctionsReference";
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
  onValider: (reponse: ReponseEvCvSoxFR) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const COULEUR_BLEU = "#1971c2";
const COULEUR_ORANGE = "#f08c00";

/** Libellé du champ : la fonction obtenue après EV/CV/SOX n'est pas encore f (`FONCTION_ETAPE4`). */
const LIBELLE_CHAMP = `${FONCTION_ETAPE4.texte}(x) =`;

/** Étape 4 (section 2 de la spec) : le graphe affiche les traces confirmées des étapes 2 (f₁, bleu)
 * et 3 (f₂, orange), curseurs EV/CV (exclusivité mutuelle) et toggle SOX, champ "fonction
 * intermédiaire" f₃. */
export function EtapeEvCvSoxFR({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [ev, setEv] = useState(1);
  const [cv, setCv] = useState(1);
  const [sox, setSox] = useState(false);
  const [fonctionIntermediaire, setFonctionIntermediaire] = useState("");

  const evaluation = evaluerEvCvSoxFR(exercice, { ev, cv, sox });
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = fonctionIntermediaire.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape4(exercice)) === "parse_error" ? messageIllisible("Expression non reconnue : écris la fonction avec x et les signes du clavier (vérifie les parenthèses ; racine : sqrt(…), racine cubique : cbrt(…), valeur absolue : abs(…))", placeholderEquation(exercice.famille)) : null;
  // Statut PROPRE au champ texte (jamais mêlé à la correction des curseurs ev/cv/sox, déjà
  // reflétée indépendamment par `evaluation`/`classeCurseur`).
  const statutChamp = montrerErreurs
    ? diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape4(exercice))
    : undefined;

  function classeCurseur(correct: boolean): string {
    return montrerErreurs && !correct ? "curseur-champ is-erronee" : "curseur-champ";
  }

  const formeCanoniqueComplete = formatGabaritLatex(exercice);
  const fonctionEtape2 = courbeEtape2(exercice);
  const enonceEtape2 = formatGabaritEtape2Latex(exercice);
  const fonctionEtape3 = courbeEtape3(exercice);
  const enonceEtape3 = formatGabaritEtape3Latex(exercice);
  const live = { ...fonctionEtape3, ev, cv, sox };

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formeCanoniqueComplete} block />
      </div>
      <p className="prompt-text">
        Choisis les transformations étirement vertical (<strong>EV</strong>), compression verticale
        (<strong>CV</strong>) et symétrie orthogonale d'axe Ox (<strong>SOX</strong>) à partir de{" "}
        <Katex expression={enonceEtape3} />, puis écris la fonction obtenue <Katex expression={`${FONCTION_ETAPE4.latex}(x)`} />.
      </p>
      <MafsGraphFormeCanoniqueFonctionsReference
        confirmees={[
          { parametres: fonctionEtape2, couleur: COULEUR_BLEU, labelLatex: enonceEtape2 },
          { parametres: fonctionEtape3, couleur: COULEUR_ORANGE, labelLatex: enonceEtape3 },
        ]}
        live={live}
      />
      {/* EV et CV ne sont jamais comparés séparément (voir `evaluerEvCvSoxFR`) : seul leur
       * RAPPORT compte. Ce générateur n'a aucun mécanisme d'aide — cette précision reste donc
       * visible en permanence plutôt que cachée derrière un bouton. Ce rapport est désigné par ce
       * que l'élève VOIT (le facteur écrit devant la fonction de référence dans le gabarit affiché
       * en haut, `formatGabaritLatex`), jamais par « |a| » : a n'est défini nulle part sur cet écran,
       * et le coefficient a de la forme canonique combine aussi CH et EH (a = ±(EV/CV)·(CH/EH)²
       * pour le carré). Même formulation que le corrigé détaillé (étape e). */}
      <p className="prompt-fact">
        EV et CV se combinent : seul leur rapport <Katex expression="\frac{\text{EV}}{\text{CV}}" /> compte. C'est le
        facteur écrit devant la fonction de référence dans l'expression affichée en haut, sans son signe (1 s'il n'y a pas
        de facteur) ; un signe « − » devant correspond à SOX. Plusieurs réglages peuvent donc être corrects (ex.{" "}
        <Katex expression="\text{EV} = 2" /> et <Katex expression="\text{CV} = 4" /> équivaut à{" "}
        <Katex expression="\text{EV} = 1" /> et <Katex expression="\text{CV} = 2" />).
      </p>
      <div className="curseur-row">
        <label className={classeCurseur(evaluation.ev)} htmlFor="curseur-ev-fr">
          <span>EV : {ev}</span>
          <input id="curseur-ev-fr" type="range" min={1} max={5} step={1} value={ev} onChange={(e) => setEv(Number(e.target.value))} />
        </label>
        <label className={classeCurseur(evaluation.cv)} htmlFor="curseur-cv-fr">
          <span>CV : {cv}</span>
          <input id="curseur-cv-fr" type="range" min={1} max={5} step={1} value={cv} onChange={(e) => setCv(Number(e.target.value))} />
        </label>
      </div>
      <button type="button" className={classeCurseur(evaluation.sox) + " btn"} onClick={() => setSox((v) => !v)}>
        {sox ? "SOX : Oui" : "SOX : Non"}
      </button>
      <ApercuExpressionLatex texte={fonctionIntermediaire} label={LIBELLE_CHAMP} />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="evcvsox-fr-fonction-intermediaire">
          {LIBELLE_CHAMP}
        </label>
        <input
          id="evcvsox-fr-fonction-intermediaire"
          className={`text-input${statutChamp !== undefined && statutChamp !== "correct" ? " is-erronee" : ""}`}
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
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ ev, cv, sox, fonctionIntermediaire }))}
        >
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : montrerErreurs && (
          <p className="alert-error" role="alert">
            {`Incorrect (curseurs en rouge si fautifs) — tentative ${tentativesUtilisees}/${tentativesMax}, réessaie.`}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
