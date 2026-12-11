import { useState } from "react";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import type { ExerciceFormeCanoniqueFonctionReference, ReponseEhChSoy } from "../core/formeCanoniqueFonctionsReference.types";
import { cibleEtape2, diagnostiquerEhChSoy, diagnostiquerFonctionFamille, evaluerEhChSoy } from "../moteur/verificationFormeCanoniqueFonctionsReference";
import { FONCTION_ETAPE2, fonctionReferenceLatex, formatGabaritLatex } from "../ui/formatFormeCanoniqueFonctionsReference";
import { placeholderEquation } from "../ui/formatFonctionsReference";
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
  onValider: (reponse: ReponseEhChSoy) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Libellé du champ : la fonction obtenue après EH/CH/SOY n'est pas encore f (`FONCTION_ETAPE2`). */
const LIBELLE_CHAMP = `${FONCTION_ETAPE2.texte}(x) =`;

/** Étape 2 (section 2 de la spec) : graphe partant de la fonction de référence pure g (sans aucune
 * transformation — nommée g comme dans la formule unifiée et le corrigé, jamais « f(x) = x² »),
 * curseurs EH/CH (exclusivité mutuelle) et toggle SOY, champ "fonction intermédiaire" f₁ —
 * première étape à afficher un graphe, aucune trace confirmée encore. */
export function EtapeEhChSoy({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [eh, setEh] = useState(1);
  const [ch, setCh] = useState(1);
  const [soy, setSoy] = useState(false);
  const [fonctionIntermediaire, setFonctionIntermediaire] = useState("");

  const evaluation = evaluerEhChSoy(exercice, { eh, ch, soy });
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = fonctionIntermediaire.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape2(exercice)) === "parse_error" ? messageIllisible("Expression non reconnue : écris la fonction avec x et les signes du clavier (vérifie les parenthèses ; racine : sqrt(…), racine cubique : cbrt(…), valeur absolue : abs(…))", placeholderEquation(exercice.famille)) : null;
  const statut = montrerErreurs ? diagnostiquerEhChSoy(exercice, { eh, ch, soy, fonctionIntermediaire }) : undefined;
  // Statut PROPRE au champ texte (jamais mêlé à la correction des curseurs eh/ch/soy, déjà
  // reflétée indépendamment par `evaluation`/`classeCurseur`) — sinon un champ texte correct
  // serait mis en rouge à tort par la seule faute des curseurs (`statut` ci-dessus est un ET
  // logique des deux).
  const statutChamp = montrerErreurs
    ? diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape2(exercice))
    : undefined;

  function classeCurseur(correct: boolean): string {
    return montrerErreurs && !correct ? "curseur-champ is-erronee" : "curseur-champ";
  }

  const formeCanoniqueComplete = formatGabaritLatex(exercice);
  const live = { famille: exercice.famille, th: 0, tv: 0, ch, eh, ev: 1, cv: 1, sox: false, soy };

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formeCanoniqueComplete} block />
      </div>
      <p className="prompt-text">
        Choisis les transformations étirement horizontal (<strong>EH</strong>), compression horizontale
        (<strong>CH</strong>) et symétrie orthogonale d'axe Oy (<strong>SOY</strong>) à partir de la
        fonction de référence <Katex expression={fonctionReferenceLatex(exercice.famille)} />, puis écris la
        fonction obtenue <Katex expression={`${FONCTION_ETAPE2.latex}(x)`} />.
      </p>
      <MafsGraphFormeCanoniqueFonctionsReference confirmees={[]} live={live} />
      {/* EH et CH ne sont jamais comparés séparément (voir `evaluerEhChSoy`) : seul leur RAPPORT
       * CH/EH compte. Ce générateur n'a aucun mécanisme d'aide — cette précision reste donc
       * visible en permanence plutôt que cachée derrière un bouton. Même correctif que
       * `EtapeEvCvSox.tsx` (gen9, chapitre 1) et `EtapeEvCvSoxFR.tsx` (son équivalent vertical ici
       * même), suite à leur audit — EH/CH souffre exactement du même risque de confusion. */}
      <p className="prompt-fact">
        EH et CH se combinent : seul leur rapport CH / EH compte. Plusieurs réglages peuvent donc être corrects (ex. CH=2 et EH=4 équivaut à CH=1 et EH=2).
      </p>
      <div className="curseur-row">
        <label className={classeCurseur(evaluation.eh)} htmlFor="curseur-eh-fr">
          <span>EH : {eh}</span>
          <input id="curseur-eh-fr" type="range" min={1} max={5} step={1} value={eh} onChange={(e) => setEh(Number(e.target.value))} />
        </label>
        <label className={classeCurseur(evaluation.ch)} htmlFor="curseur-ch-fr">
          <span>CH : {ch}</span>
          <input id="curseur-ch-fr" type="range" min={1} max={5} step={1} value={ch} onChange={(e) => setCh(Number(e.target.value))} />
        </label>
      </div>
      <button type="button" className={classeCurseur(evaluation.soy) + " btn"} onClick={() => setSoy((v) => !v)}>
        {soy ? "SOY : Oui" : "SOY : Non"}
      </button>
      <ApercuExpressionLatex texte={fonctionIntermediaire} label={LIBELLE_CHAMP} />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="ehchsoy-fonction-intermediaire">
          {LIBELLE_CHAMP}
        </label>
        <input
          id="ehchsoy-fonction-intermediaire"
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
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ eh, ch, soy, fonctionIntermediaire }))}
        >
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : statut !== undefined && statut !== "correct" && (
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
