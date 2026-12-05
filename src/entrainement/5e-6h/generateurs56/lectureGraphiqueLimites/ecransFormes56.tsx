import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, t } from "../../commun56/ecransVoie1";
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { ReponseNommerAsymptotes } from "../../../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import type { DiagnosticNommerAsymptotes } from "../../../5e-4h/moteur5e/verificationLectureGraphiqueLimites";
import { consignePhase } from "../../../5e-4h/ui5e/formatLectureGraphiqueLimites";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { RenduFragments } from "../../../4e/components/RenduFragments";
import { lireFonction56 } from "../outilsLimites56";
import { EtapeEquationsAsymptotes } from "./composants/EtapeEquationsAsymptotes";
import type { ExerciceFormes, PhaseFormes } from "./formes56";
import { DEFINITION_FORMES } from "./formes56";

/**
 * 56gen56 `formes-*` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie de
 * 5gen22.
 * - Limites (`EtapeComportementsLimites`) : consigne « Complète chaque limite… », un champ par limite, « ex : 7,5 ou −∞ »,
 *   ∞ TAPÉ (« +inf », « -inf » acceptés), aucun bouton ; message d'illisible de la copie.
 * - Asymptotes (`EtapeEquationsAsymptotes`) : l'élève NOMME chaque asymptote (« + Asymptote verticale »… puis
 *   « AV : x = [ex : 7,5] ») ou coche « Aucune asymptote » ; un verdict « aucune » faux clôt l'écran (comme 5gen22).
 *   Plus de choix entre quatre phrases toutes faites.
 * - `formes-tangente` (asymptotes x = π/2 + kπ, en nombre infini) : l'écran de la copie n'a pas de « k ». Façon la
 *   plus proche retenue : les quatre asymptotes VISIBLES (x = −3π/2, −π/2, π/2, 3π/2, lignes « AV : x = » avec
 *   « pi » ou « π ») sont acceptées, ainsi qu'une seule ligne « AV : x = π/2 + kπ » (série, « pi/2+k*pi » accepté).
 * Le papier garde `DEFINITION_FORMES` (choix des asymptotes inchangé sur la feuille).
 */

const ILLISIBLE_LIMITES = "Écriture non reconnue : tape un nombre (ex. 7,5), +∞ ou −∞ (ou « +inf », « −inf »). Cette saisie ne compte pas comme une tentative.";

type Attendue = { type: "verticale" | "horizontale"; valeur: number };

function attendues(e: ExerciceFormes): Attendue[][] {
  const d = e.d;
  if (e.forme === "coteFini")
    return [
      [
        { type: "verticale", valeur: d.a! },
        { type: "horizontale", valeur: d.dd! },
      ],
    ];
  if (e.forme === "trou") return [[{ type: "horizontale", valeur: d.b! + d.k! }]];
  const p = Math.PI / 2;
  return [[-3 * p, -p, p, 3 * p].map((x) => ({ type: "verticale" as const, valeur: x }))];
}

const SERIE = "série π/2 + kπ";

/** Ligne « AV : x = … » lue : nombre, série π/2 + kπ (tangente), ou `null` (illisible). */
function lireLigne(texte: string): number | typeof SERIE | null {
  const s = texte.replace(/^\s*[xy]\s*=/i, "").trim();
  if (/k/i.test(s)) {
    const v = [0, 1, 2, -1].map((n) => lireValeur(s.replace(/k/gi, `(${n})`)));
    if (v.some((x) => x === null)) return null;
    const [v0, v1, v2, vm] = v as number[];
    const pas = v1 - v0;
    const entier = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
    return Math.abs(Math.abs(pas) - Math.PI) < 1e-9 && Math.abs(v2 - v1 - pas) < 1e-9 && Math.abs(v0 - vm - pas) < 1e-9 && entier((v0 - Math.PI / 2) / Math.PI) ? SERIE : NaN;
  }
  return lireValeur(s);
}

export function diagnostiquerFormes(e: ExerciceFormes, r: ReponseNommerAsymptotes): DiagnosticNommerAsymptotes {
  const lus = r.lignes.map((l) => (l.type === "oblique" ? (lireFonction56(l.texte) ? NaN : null) : lireLigne(l.texte)));
  const illisible = lus.some((x) => x === null);
  const aucuneAttendue = false;
  if (r.aucune !== aucuneAttendue) return { statutsLignes: r.lignes.map(() => "not_equivalent"), correct: false, verdictAucuneFaux: true, illisible: false };
  if (illisible) return { statutsLignes: lus.map((x) => (x === null ? "parse_error" : "not_equivalent")), correct: false, verdictAucuneFaux: false, illisible: true };
  // Tangente : une seule ligne « AV : x = π/2 + kπ ».
  if (e.forme === "tangente" && r.lignes.length === 1 && r.lignes[0]!.type === "verticale" && lus[0] === SERIE) return { statutsLignes: ["correct"], correct: true, verdictAucuneFaux: false, illisible: false };
  let meilleur: StatutVerification[] = r.lignes.map(() => "not_equivalent");
  for (const liste of attendues(e)) {
    const prises = liste.map(() => false);
    const statuts: StatutVerification[] = r.lignes.map((l, i) => {
      const x = lus[i];
      if (typeof x !== "number" || l.type === "oblique") return "not_equivalent";
      const k = liste.findIndex((a, j) => !prises[j] && a.type === l.type && Math.abs(a.valeur - x) < 1e-6);
      if (k < 0) return "not_equivalent";
      prises[k] = true;
      return "correct";
    });
    if (statuts.every((s) => s === "correct") && prises.every(Boolean)) return { statutsLignes: statuts, correct: true, verdictAucuneFaux: false, illisible: false };
    if (statuts.filter((s) => s === "correct").length > meilleur.filter((s) => s === "correct").length) meilleur = statuts;
  }
  return { statutsLignes: meilleur, correct: false, verdictAucuneFaux: false, illisible: false };
}

/** Réponse de l'écran ↔ valeur transmise au moteur (une chaîne). */
const encoder = (r: ReponseNommerAsymptotes) => JSON.stringify(r);
function decoder(s: string): ReponseNommerAsymptotes | null {
  try {
    const r = JSON.parse(s) as ReponseNommerAsymptotes;
    return r && Array.isArray(r.lignes) ? r : null;
  } catch {
    return null;
  }
}

/** Définition d'ÉCRAN : les asymptotes sont nommées et écrites (trois tentatives, comme 5gen22) au lieu d'un choix. */
export const DEFINITION_FORMES_ECRAN: DefinitionEcrans<ExerciceFormes, PhaseFormes> = {
  ...DEFINITION_FORMES,
  estChoix: () => false,
  mode: (e, p) => (p === "asymptotes" ? { type: "champs", champs: [{ label: "Asymptotes", placeholder: "" }] } : DEFINITION_FORMES.mode(e, p)),
  diagnostiquer: (e, p, v) => {
    if (p !== "asymptotes") return DEFINITION_FORMES.diagnostiquer(e, p, v);
    const r = decoder(v[0] ?? "");
    if (!r) return ["parse_error"];
    const d = diagnostiquerFormes(e, r);
    return d.illisible ? ["parse_error"] : [d.correct ? "correct" : "not_equivalent"];
  },
  piege: (e, p, v) => {
    if (p !== "asymptotes") return DEFINITION_FORMES.piege(e, p, v);
    const r = decoder(v[0] ?? "");
    if (!r) return null;
    const d = e.d;
    if (e.forme === "coteFini" && r.lignes.some((l) => l.type === "horizontale" && Math.abs((lireValeur(l.texte.replace(/^\s*y\s*=/i, "")) ?? NaN) - d.b!) < 1e-6))
      return [tx("Le point vide n'est pas une asymptote : l'asymptote horizontale se lit tout à droite, en "), lx("+\\infty"), tx(".")];
    if (e.forme === "trou" && r.lignes.some((l) => l.type === "verticale")) return [tx("Un point vide n'est pas une asymptote verticale : la limite en "), lx(`${d.a}`), tx(" est finie.")];
    if (e.forme === "tangente" && r.lignes.some((l) => l.type === "horizontale")) return [tx("La tangente n'a pas de limite en "), lx("\\pm\\infty"), tx(" : aucune asymptote horizontale.")];
    return DEFINITION_FORMES.piege(e, p, ["o1"]);
  },
};

export function rendreEcranFormes(ctx: ContexteVoie1<ExerciceFormes, PhaseFormes>) {
  const e = ctx.exercice;
  if (ctx.phase === "limites") {
    const m = DEFINITION_FORMES.mode(e, "limites");
    const champs = m.type === "champs" ? m.champs : [];
    return ecranChamps(ctx, {
      consigne: [t(consignePhase("completerLimites"))],
      champs: champs.map((c) => ({ label: c.labelLatex ?? c.label, placeholder: "ex : 7,5 ou −∞" })),
      texteIllisible: ILLISIBLE_LIMITES,
    });
  }
  return (
    <EtapeEquationsAsymptotes
      exercice={undefined as never}
      surMesure={{ enTete: ctx.enTete, aides: ctx.aides, cible: (r) => ctx.cible([encoder(r)]) }}
      tentativesUtilisees={ctx.tentativesUtilisees}
      tentativesMax={ctx.tentativesMax}
      niveauAide={ctx.niveauAide}
      niveauAideMax={ctx.niveauAideMax}
      onActiverAide={ctx.onActiverAide}
      diagnostiquer={(r) => diagnostiquerFormes(e, r)}
      onValider={(r) => {
        const d = diagnostiquerFormes(e, r);
        if (d.verdictAucuneFaux) {
          const cible = ctx.cible([encoder(r)]);
          ctx.cloreSurChoix(
            [encoder(r)],
            <span>
              Ce n'était pas la bonne réponse : le graphique a au moins une asymptote.
              {cible && (
                <>
                  {" "}
                  <RenduFragments fragments={cible} />
                </>
              )}
            </span>,
          );
          return;
        }
        ctx.valider([encoder(r)]);
      }}
      validation={ctx.validation}
    />
  );
}

/** Saisie rappelée dans la fiche d'une puce. */
export function texteSaisieFormes(_e: ExerciceFormes, p: PhaseFormes, v: string[]): string {
  if (p !== "asymptotes") return v.join(" ; ");
  const r = decoder(v[0] ?? "");
  if (!r) return v[0] ?? "";
  if (r.aucune) return "aucune asymptote";
  return r.lignes.map((l) => `${l.type === "verticale" ? "AV : x = " : l.type === "horizontale" ? "AH : y = " : "AO : y = "}${l.texte}`).join(" ; ");
}
