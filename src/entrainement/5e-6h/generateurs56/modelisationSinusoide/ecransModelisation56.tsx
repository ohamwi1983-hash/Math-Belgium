import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, fr, l, t } from "../../commun56/ecransVoie1";
import { decoderPhaseScindee, scinderDefinition } from "../../commun56/scissionEcrans56";
import type { FragmentConsigne } from "../../../export/genererFeuilleExercices";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceModelisation56, Phase56 } from "./variantes56";
import { DEFINITION_56GEN39 } from "./variantes56";

/**
 * 56gen39 `b2`, `donnee`, `roueForaine` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) :
 * la copie de 5gen13 demande UN paramètre par écran (`EtapeChampSimpleModelisation` : consigne, aperçu KaTeX,
 * « A = [champ] », placeholder « ex : … », message `MESSAGES_ILLISIBLE_TRIG.nombre`). Les phases à plusieurs champs
 * (A, b, ω ; T et hₘₐₓ ; A, ω, φ, b ; Φ et f ; vitesses ; A et b ; deux hauteurs) deviennent un écran par
 * grandeur (définition d'ÉCRAN `scinderDefinition`) ; le papier garde `DEFINITION_56GEN39` (mêmes étapes, même
 * barème). Placeholders hors tirages (A demi-entier, b = D/2 + 1…3, T ∈ {40, …, 180}, vitesse = N/10 °/s).
 */

type Q = string;

const LIBELLES: Partial<Record<Phase56, string[]>> = {
  parametres: ["Amplitude A", "Décalage vertical b", "Pulsation ω"],
  lecture: ["Durée d'un tour", "Hauteur maximale"],
  reecrire: ["A", "ω", "φ", "b"],
  caracteristiques: ["Décalage horizontal Φ", "Fréquence"],
  vitesse: ["Vitesse en °/s", "Vitesse en rad/s"],
  ab: ["Amplitude A", "Décalage vertical b"],
  tableau: ["Première hauteur", "Seconde hauteur"],
};

export const DEFINITION_56GEN39_ECRAN = scinderDefinition<ExerciceModelisation56, Phase56>(DEFINITION_56GEN39, (_e, p, i) => LIBELLES[p]?.[i] ?? DEFINITION_56GEN39.libelle(_e, p));

interface Ecran {
  consigne: FragmentConsigne[] | null;
  label: string;
  placeholder: string;
}

const A_: Ecran = { consigne: [t("Calcule l'amplitude "), l("A"), t(".")], label: "A =", placeholder: "ex : 2,35" };
const B_: Ecran = { consigne: [t("Calcule le décalage vertical "), l("b"), t(".")], label: "b =", placeholder: "ex : 7,15" };

function ecran(e: ExerciceModelisation56, p: Phase56, i: number | null): Ecran {
  const forme = [t("On écrit "), l("h(t)=A\\sin(\\omega t+\\varphi)+b"), t(", avec "), l("A>0"), t(", "), l("\\omega>0"), t(" et "), l("\\varphi\\in\\,]-\\pi\\,;\\pi]"), t(". ")];
  switch (p) {
    case "parametres":
      return [A_, B_, { consigne: [t("Calcule la pulsation "), l("\\omega"), t(" (valeur exacte ou arrondie au centième).")], label: "\\omega =", placeholder: "ex : 1,3" }][i ?? 0];
    case "phi":
      return { consigne: null, label: "\\varphi =", placeholder: "ex : 3π/5 ou 3pi/5" };
    case "valeur":
      return { consigne: null, label: `f(${e.t1}) =`, placeholder: "ex : 23,15" };
    case "lecture":
      return i === 0
        ? { consigne: [t("En combien de secondes la roue fait-elle un tour complet ?")], label: "T\\ (\\text{s}) =", placeholder: "ex : 45" }
        : { consigne: [t("Quelle est la hauteur maximale du point, en mètres ?")], label: "h_{\\max}\\ (\\text{m}) =", placeholder: "ex : 23,15" };
    case "tmax":
      return { consigne: null, label: "t\\ (\\text{s}) =", placeholder: "ex : 35" };
    case "reecrire":
      return [
        { consigne: [...forme, t("Détermine "), l("A"), t(".")], label: "A =", placeholder: "ex : 2,35" },
        { consigne: [...forme, t("Détermine "), l("\\omega"), t(" (valeur exacte).")], label: "\\omega =", placeholder: "ex : 1,3" },
        { consigne: [...forme, t("Détermine "), l("\\varphi"), t(" (valeur exacte).")], label: "\\varphi =", placeholder: "ex : 3π/5 ou 3pi/5" },
        { consigne: [...forme, t("Détermine "), l("b"), t(".")], label: "b =", placeholder: "ex : 7,15" },
      ][i ?? 0];
    case "caracteristiques":
      return i === 0
        ? { consigne: [t("Calcule le décalage horizontal "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(", en secondes.")], label: "\\Phi\\ (\\text{s}) =", placeholder: "ex : 35" }
        : { consigne: [t("Calcule la fréquence "), l("f=\\dfrac{1}{T}"), t(", en hertz (Hz).")], label: "f\\ (\\text{Hz}) =", placeholder: "ex : 0,035" };
    case "vitesse":
      return i === 0
        ? { consigne: [t("Exprime la vitesse de rotation de la roue en degrés par seconde.")], label: "\\text{vitesse}\\ (°/\\text{s}) =", placeholder: "ex : 0,35" }
        : { consigne: [t("Exprime cette vitesse de rotation en radians par seconde.")], label: "\\omega\\ (\\text{rad/s}) =", placeholder: "ex : 1,3" };
    case "ab":
      return i === 0 ? { ...A_, label: "A\\ (\\text{m}) =" } : { ...B_, label: "b\\ (\\text{m}) =" };
    case "tableau": {
      const x = e.instants![i ?? 0];
      return { consigne: [t("Calcule la hauteur de la nacelle après "), l(`${x}`), t(" s (au centième).")], label: `h(${x})\\ (\\text{m}) =`, placeholder: "ex : 23,15" };
    }
  }
}

export function rendreEcranModelisation56(ctx: ContexteVoie1<ExerciceModelisation56, Q>) {
  const { phase, champ } = decoderPhaseScindee(ctx.phase) as { phase: Phase56; champ: number | null };
  const c = ecran(ctx.exercice, phase, champ);
  return ecranChamps(ctx, {
    consigne: c.consigne ?? fr(ctx.def.consigne(ctx.exercice, ctx.phase)),
    champs: [{ label: c.label, placeholder: c.placeholder, apercu: true }],
    texteIllisible: MESSAGES_ILLISIBLE_TRIG.nombre,
  });
}
