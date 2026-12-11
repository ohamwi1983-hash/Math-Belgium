import { useState } from "react";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import type { ExerciceFormeCanoniqueFonctionReference, ReponseThFR } from "../core/formeCanoniqueFonctionsReference.types";
import { cibleEtape3, diagnostiquerFonctionFamille } from "../moteur/verificationFormeCanoniqueFonctionsReference";
import { FONCTION_ETAPE3, formatGabaritEtape2Latex, formatGabaritLatex, nombreSigne } from "../ui/formatFormeCanoniqueFonctionsReference";
import { placeholderEquation } from "../ui/formatFonctionsReference";
import { formatMessageErreur } from "../ui/messageErreur";
import { courbeEtape2 } from "../ui/mafsFormeCanoniqueFonctionsReference";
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
  onValider: (reponse: ReponseThFR) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const COULEUR_BLEU = "#1971c2";

/** Libellé du champ : la fonction obtenue après TH n'est pas encore f (`FONCTION_ETAPE3`). */
const LIBELLE_CHAMP = `${FONCTION_ETAPE3.texte}(x) =`;

/** Étape 3 (section 2 de la spec) : le graphe affiche la trace confirmée de l'étape 2 (f₁) en bleu
 * (légendée avec son expression réelle), curseur TH, champ "fonction intermédiaire" f₂. */
export function EtapeThFR({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [th, setTh] = useState(0);
  const [fonctionIntermediaire, setFonctionIntermediaire] = useState("");

  const curseurErrone = tentativesUtilisees > 0 && th !== exercice.th;
  // Statut PROPRE au champ texte — jamais dérivé du seul curseur TH : un champ juste avec un
  // curseur TH faux (ou l'inverse) doit rester détecté et signalé, cas jusque-là manqué (ni
  // message ni highlight rouge affichés quand seul le champ était fautif).
  const statutChamp = tentativesUtilisees > 0
    ? diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape3(exercice))
    : undefined;
  const champErrone = statutChamp !== undefined && statutChamp !== "correct";
  const montrerErreur = curseurErrone || champErrone;
  const complet = fonctionIntermediaire.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerFonctionFamille(exercice.famille, fonctionIntermediaire, cibleEtape3(exercice)) === "parse_error" ? messageIllisible("Expression non reconnue : écris la fonction avec x et les signes du clavier (vérifie les parenthèses ; racine : sqrt(…), racine cubique : cbrt(…), valeur absolue : abs(…))", placeholderEquation(exercice.famille)) : null;

  const formeCanoniqueComplete = formatGabaritLatex(exercice);
  const fonctionEtape2 = courbeEtape2(exercice);
  const enonceEtape2 = formatGabaritEtape2Latex(exercice);
  const live = { ...fonctionEtape2, th };

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formeCanoniqueComplete} block />
      </div>
      <p className="prompt-text">
        Choisis la translation horizontale (<strong>TH</strong>) à partir de <Katex expression={enonceEtape2} />, puis
        écris la fonction obtenue <Katex expression={`${FONCTION_ETAPE3.latex}(x)`} />.
      </p>
      <MafsGraphFormeCanoniqueFonctionsReference
        confirmees={[{ parametres: fonctionEtape2, couleur: COULEUR_BLEU, labelLatex: enonceEtape2 }]}
        live={live}
      />
      <div className="curseur-row">
        <label className={curseurErrone ? "curseur-champ is-erronee" : "curseur-champ"} htmlFor="curseur-th-fr">
          <span>TH : {nombreSigne(th)}</span>
          <input id="curseur-th-fr" type="range" min={-5} max={5} step={1} value={th} onChange={(e) => setTh(Number(e.target.value))} />
        </label>
      </div>
      <ApercuExpressionLatex texte={fonctionIntermediaire} label={LIBELLE_CHAMP} />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="th-fr-fonction-intermediaire">
          {LIBELLE_CHAMP}
        </label>
        <input
          id="th-fr-fonction-intermediaire"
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
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ th, fonctionIntermediaire }))}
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
