import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { guideVersLignes, guideVersTexte } from "../../commun56/ecransVoie1";
import { decoderLigne, VALEUR_VIDE } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { EtapeDomaineComposerFonctions } from "./composants/EtapeDomaineComposerFonctions";
import { EtapeFormuleComposerFonctions } from "./composants/EtapeFormuleComposerFonctions";
import type { ExerciceNouveau54 } from "./mixte56";
import type { ExercicePaires } from "./paires56";
import { estPaires } from "./paires56";

/**
 * 56gen54 `paires-*`, `image-*` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de
 * la copie de 5gen3. Domaines : `EtapeDomaineComposerFonctions` (`EnsembleReelGuideBuilder` avec « ∅ (vide) »,
 * consigne de la copie « Exprime le domaine de définition de f∘g. ») — plus d'ensemble tapé ni de boutons qui
 * insèrent « ∪ », « ∞ ». Expression de la composée : `EtapeFormuleComposerFonctions` (aperçu, « ex : … », message
 * `MESSAGES_ILLISIBLE_FONCTIONS.expression`).
 */

type P = string;

const COMPO: Record<ExercicePaires["compo"], { texte: string; latex: string }> = {
  fg: { texte: "f∘g", latex: "f\\circ g" },
  gf: { texte: "g∘f", latex: "g\\circ f" },
  ff: { texte: "f∘f", latex: "f\\circ f" },
  gg: { texte: "g∘g", latex: "g\\circ g" },
  hgf: { texte: "h∘g∘f", latex: "h\\circ g\\circ f" },
};

/** Écrans « domaine par l'image » (repris de 5gen62) : consigne en texte et préfixe de l'aperçu. */
const DPI: Record<string, { consigne: string; prefixe: string }> = {
  image: { consigne: "Quelles valeurs g(x) peut-il prendre ? Détermine Im g.", prefixe: "\\operatorname{Im} g =" },
  domaine: { consigne: "Quels nombres f peut-elle recevoir ? Détermine dom f.", prefixe: "\\operatorname{dom} f =" },
  valeurs: { consigne: "Parmi les valeurs de g(x), lesquelles f peut-elle recevoir ? Détermine Im g ∩ dom f.", prefixe: "\\operatorname{Im} g\\cap\\operatorname{dom} f =" },
  composee: { consigne: "Exprime le domaine de définition de f∘g.", prefixe: "\\operatorname{dom}(f\\circ g) =" },
};

/** Saisie rappelée dans la fiche d'une puce (lignes d'intervalles décodées). */
export function texteSaisieNouveau54(e: ExerciceNouveau54, _p: P, valeurs: string[]): string {
  if (estPaires(e)) return valeurs.join(" ; ");
  if (valeurs.length === 1 && valeurs[0] === VALEUR_VIDE) return "∅";
  return valeurs
    .map((v) => {
      const l = decoderLigne(v);
      return `${l.ouvrant}${l.gauche.replace("-inf", "−∞").replace("+inf", "+∞")} ; ${l.droite.replace("-inf", "−∞").replace("+inf", "+∞")}${l.fermant}`;
    })
    .join(" ∪ ");
}

export function rendreEcranNouveau54(ctx: ContexteVoie1<ExerciceNouveau54, P>) {
  const e = ctx.exercice;
  const commun = {
    donnees: null,
    enTete: ctx.enTete,
    aidesSurMesure: ctx.aides,
    tentativesUtilisees: ctx.tentativesUtilisees,
    tentativesMax: ctx.tentativesMax,
    niveauAide: ctx.niveauAide,
    niveauAideMax: ctx.niveauAideMax,
    onActiverAide: ctx.onActiverAide,
    texteAideNiveau1: "",
    latexAideNiveau2: null,
    validation: ctx.validation,
  };
  if (estPaires(e) && ctx.phase === "expression") {
    const c = COMPO[e.compo];
    return (
      <EtapeFormuleComposerFonctions
        {...commun}
        consigne={`Écris l'expression de (${c.texte})(x), simplifiée au maximum.`}
        placeholder="ex : sqrt(…) ou (…)/(…)"
        diagnostiquer={(texte) => (ctx.illisible([texte]) ? "parse_error" : ctx.def.diagnostiquer(e, ctx.phase, [texte]).every((s) => s === "correct") ? "correct" : "not_equivalent")}
        cible={(texte) => ctx.cible([texte])}
        onValider={(texte) => ctx.valider([texte])}
      />
    );
  }
  const vers = estPaires(e) ? (g: Parameters<typeof guideVersTexte>[0]) => [guideVersTexte(g)] : guideVersLignes;
  const ecran = estPaires(e) ? { consigne: `Exprime le domaine de définition de ${COMPO[e.compo].texte}.`, prefixe: `\\operatorname{dom}(${COMPO[e.compo].latex}) =` } : DPI[ctx.phase];
  return <EtapeDomaineComposerFonctions {...commun} consigne={ecran.consigne} prefixApercu={ecran.prefixe} onValider={(g) => ctx.valider(vers(g))} cible={(g) => ctx.cible(vers(g))} />;
}
