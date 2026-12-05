// Copie 5e (6h) de `5e-4h/components5e/EtapeCorrectionDetectiveSuites.tsx` (56gen10 ← 5gen49, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";
import { BlocAides, type PropsAides } from "../../../../4e/components/EtapesDetectiveErreurs";
import { RenduFragments } from "../../../../4e/components/RenduFragments";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";

/**
 * Écran 3 de 5gen49 (« Détective d'erreurs : suites ») : le résultat final corrigé. La copie,
 * l'écran 1 (ligne fausse) et l'écran 2 (description de l'erreur) sont ceux de gen81/gen91/6gen88
 * (`4e/components/EtapesDetectiveErreurs.tsx`), réutilisés tels quels.
 *
 * Un seul champ libre (jamais filtré, règle CLAUDE.md : seule `normaliserSigneMoins` est appliquée),
 * 3 tentatives ; une saisie illisible ou une valeur approchée (au lieu de la valeur exacte) ne
 * consomme aucune tentative. Des raccourcis REMPLISSENT le champ (« n'existe pas », « +∞ », « −∞ »)
 * sans jamais restreindre ce qu'on peut taper. Aucun point affiché.
 */

interface Props extends PropsAides {
  consigne: ReactNode;
  libelle: FragmentConsigne[];
  /** LaTeX avant le champ (« S = », « u_8 \approx ») ; `null` : aucun. */
  prefixe: string | null;
  unite: string | null;
  raccourcis: string[];
  aideSaisie: string;
  tentativesUtilisees: number;
  tentativesMax: number;
  /** Faux à la dernière tentative comptée (champ souligné). */
  erronee: boolean;
  /** Message propre à la dernière tentative fausse (« c'est le résultat de la copie »). */
  messageFaux: string | null;
  /** La dernière soumission n'a pas été comptée : saisie illisible ou valeur approchée. */
  nonComptee: "parse_error" | "approchee" | null;
  onValider: (texte: string) => void;
  validation?: ValidationEtapeProps | null;
}

/** Aperçu LaTeX seulement pour une saisie numérique (pas « n'existe pas », pas « +∞ »). */
function apercuPossible(texte: string): boolean {
  return texte.trim() !== "" && !/[a-zA-Zàéèê∞']/.test(texte.replace(/^[^=≈]*[=≈]/, ""));
}

export function EtapeCorrectionDetectiveSuites({
  consigne,
  libelle,
  prefixe,
  unite,
  raccourcis,
  aideSaisie,
  tentativesUtilisees,
  tentativesMax,
  erronee,
  messageFaux,
  nonComptee,
  onValider,
  validation,
  ...aides
}: Props) {
  const [texte, setTexte] = useState("");
  /** Choix par bouton (« +∞ », « −∞ », « n'existe pas ») : transmis tel quel, le champ est vidé (lot 2 de la saisie). */
  const [choix, setChoix] = useState<string | null>(null);
  const fige = !!validation;
  const complet = choix !== null || texte.trim() !== "";
  const souligne = !fige && erronee;

  return (
    <div>
      <p className="prompt-text">{consigne}</p>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6, margin: "12px 0", minWidth: 0 }}>
        <label htmlFor="detective-suites-champ" className="field-label field-label-minuscule">
          <RenduFragments fragments={libelle} />
        </label>
        {apercuPossible(texte) && <ApercuExpressionLatex texte={texte.replace(/^[^=≈]*[=≈]/, "").replace(/(\d)[\s  ]+(?=\d)/g, "$1")} />}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", minWidth: 0 }}>
          {prefixe && (
            <span style={{ whiteSpace: "nowrap" }}>
              <Katex expression={prefixe} />
            </span>
          )}
          <input
            id="detective-suites-champ"
            className={`text-input${souligne ? " is-erronee" : ""}`}
            style={{ flex: "1 1 8em", minWidth: 0 }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={texte}
            disabled={fige}
            onChange={(ev) => {
              setTexte(normaliserSigneMoins(ev.target.value));
              setChoix(null);
            }}
          />
          {unite && <span style={{ whiteSpace: "nowrap" }}>{unite}</span>}
        </div>
        {raccourcis.length > 0 && !fige && (
          <div className="options-grid" role="group" aria-label="Autres réponses possibles">
            {raccourcis.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={choix === r}
                className={`btn ${choix === r ? "toggle-active" : ""}`}
                onClick={() => {
                  setChoix(choix === r ? null : r);
                  setTexte("");
                }}
              >
                {r === "+∞" ? <Katex expression="+\\infty" /> : r === "−∞" ? <Katex expression="-\\infty" /> : r === "n'existe pas" ? "La somme n'existe pas" : r}
              </button>
            ))}
          </div>
        )}
      </div>
      {!validation && (
        <>
          <p className="field-hint" style={{ fontSize: "0.9em", color: "var(--color-text-muted)", marginTop: 0 }}>
            {aideSaisie}
          </p>
          <BlocAides {...aides} />
          <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => complet && onValider(choix ?? texte)}>
            Valider
          </button>
          {nonComptee === "parse_error" && (
            <p className="alert-error" role="alert">
              Nombre non reconnu : écris un nombre, par exemple 16/3 ou 331,5{raccourcis.length > 0 ? ", ou choisis un bouton" : ""}. Cette saisie ne compte pas comme une tentative.
            </p>
          )}
          {nonComptee === "approchee" && (
            <p className="alert-error" role="alert">
              C'est une valeur approchée : on demande la valeur exacte (fraction ou entier, par exemple 16/3). Cette saisie ne compte pas comme une tentative.
            </p>
          )}
          {nonComptee === null && tentativesUtilisees > 0 && (
            <div className="alert-error" role="alert">
              <div>
                <p style={{ margin: 0 }}>{`Incorrect — tentative ${tentativesUtilisees}/${tentativesMax}, réessaie.`}</p>
                {messageFaux && <p style={{ margin: "6px 0 0" }}>{messageFaux}</p>}
              </div>
            </div>
          )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
