// Copie 6e (4h) de `5e-6h/generateurs56/ensemblesParticuliers/etapes.ts` (64gen47 ← 56gen157, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_DROITE, eq } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { ILLISIBLE_A } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { COULEURS_PLANS, figureRepereA } from "../../../5e-6h/generateurs56/communAnalytique/figure";
import type { V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { AXES, eqPlanL, l, nbL, pointL, t, tripletL, v3 } from "../../../5e-6h/generateurs56/communAnalytique";
import type { Ensemble, ExerciceEPa64 } from "./index";
import { AXE_NOM, nature, PLAN_NOM } from "./index";

/** Couche C de `64gen47`. */
type E = ExerciceEPa64;

/** Équation(s) d'un ensemble en KaTeX : « z = 2 », « 3x + 2y = 6 », « {x = 1 ; y = 2} ». */
export function ensembleL(s: Ensemble): string {
  if (s.genre === "plan") return eqPlanL({ n: s.n, d: s.d });
  return `\\begin{cases}${s.fixes.map(([i, v]) => `${AXES[i]}=${nbL(v)}`).join("\\\\")}\\end{cases}`;
}

/** Figure de la famille `figure` : le plan (teinté) ou la droite (épaisse, avec les guides pointillés jusqu'aux axes). */
export function figureEnsemble(s: Ensemble): string {
  const L = 3.4;
  if (s.genre === "plan") {
    const c = [s.n.x, s.n.y, s.n.z];
    const non = [0, 1, 2].filter((i) => c[i] !== 0);
    let pts: V3[];
    if (non.length === 1) {
      const i = non[0];
      const k = s.d / c[i];
      const [a, b] = [0, 1, 2].filter((x) => x !== i);
      const coin = (u: number, w: number) => {
        const q = [0, 0, 0];
        q[i] = k;
        q[a] = u;
        q[b] = w;
        return v3(q[0], q[1], q[2]);
      };
      pts = [coin(0, 0), coin(L, 0), coin(L, L), coin(0, L)];
    } else {
      const abs = [0, 1, 2].find((i) => c[i] === 0)!;
      const [i, j] = non;
      const pt = (axe: number, val: number, h: number) => {
        const q = [0, 0, 0];
        q[axe] = val;
        q[abs] = h;
        return v3(q[0], q[1], q[2]);
      };
      pts = [pt(i, s.d / c[i], 0), pt(j, s.d / c[j], 0), pt(j, s.d / c[j], L), pt(i, s.d / c[i], L)];
    }
    return figureRepereA({ axes: [3.6, 3.6, 3.6], plans: [{ pts, couleur: COULEURS_PLANS[0] }], toutesGraduations: true, aria: "Repère de l'espace avec un plan dessiné" });
  }
  const libre = [0, 1, 2].find((i) => !s.fixes.some(([j]) => j === i))!;
  const q = [0, 0, 0];
  for (const [i, v] of s.fixes) q[i] = v;
  const point = (h: number) => {
    const r = [...q];
    r[libre] = h;
    return v3(r[0], r[1], r[2]);
  };
  const pied = point(0);
  const [i, j] = s.fixes.map(([x]) => x);
  const surI = (() => {
    const r = [0, 0, 0];
    r[i] = q[i];
    return v3(r[0], r[1], r[2]);
  })();
  const surJ = (() => {
    const r = [0, 0, 0];
    r[j] = q[j];
    return v3(r[0], r[1], r[2]);
  })();
  return figureRepereA({
    axes: [3.6, 3.6, 3.6],
    droites: [
      { a: surI, b: pied, couleur: "#868e96", pointille: true },
      { a: surJ, b: pied, couleur: "#868e96", pointille: true },
      { a: point(-0.8), b: point(L + 0.4), couleur: COULEURS_PLANS[1], nom: "d" },
    ],
    toutesGraduations: true,
    aria: "Repère de l'espace avec une droite dessinée",
  });
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "lire") return [rep, t(e.ens.genre === "plan" ? "on considère l'ensemble des points P(x ; y ; z) qui vérifient l'équation " : "on considère l'ensemble des points P(x ; y ; z) qui vérifient le système "), l(ensembleL(e.ens)), t(".")];
  if (e.famille === "ecrire") {
    const i = e.axePlan;
    const plan =
      e.formulation === "parallele"
        ? [t(`le plan π est parallèle au plan ${PLAN_NOM[i]} et comprend le point `), l(pointL("P", e.P))]
        : [t(`le plan π est perpendiculaire à l'axe ${AXE_NOM[i]} au point `), l(`K${tripletL(v3(i === 0 ? e.P.x : 0, i === 1 ? e.P.y : 0, i === 2 ? e.P.z : 0))}`)];
    const j = e.axeDroite;
    const droite = e.formulationDroite === "parallele" ? [t(` ; la droite d est parallèle à l'axe ${AXE_NOM[j]} et passe par le point `), l(pointL("Q", e.Q)), t(".")] : [t(` ; la droite d est perpendiculaire au plan ${PLAN_NOM[j]} et passe par le point `), l(pointL("Q", e.Q)), t(".")];
    return [rep, ...plan, ...droite];
  }
  return [rep, t(e.ens.genre === "plan" ? "on a dessiné un plan (fig.)." : "on a dessiné une droite d (fig.).")];
}

export function figurePapier(e: E): string | null {
  return e.famille === "figure" ? figureEnsemble(e.ens) : null;
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "lire") return [t("Que représente cet ensemble ? Donne les coordonnées d'un de ses points.")];
  if (e.famille === "ecrire") return [t("Écris une équation cartésienne de π et des équations cartésiennes de d.")];
  return [t(e.ens.genre === "plan" ? "Quelle équation caractérise ce plan ?" : "Quel système d'équations caractérise la droite d ?")];
}

const regle: Frag[] = [t("Une équation du premier degré en x, y, z décrit un plan : une variable absente → plan parallèle à l'axe de cette variable ; une seule variable (x = k) → plan parallèle au plan des deux autres. Deux équations → une droite : deux coordonnées fixes → droite parallèle à l'axe de la troisième.")];

function etapeNature(e: E): EtapeA {
  const s = e.ens;
  const nb = s.genre === "plan" ? [s.n.x, s.n.y, s.n.z].filter((c) => c !== 0).length : 0;
  const aide2: Frag[] =
    s.genre === "droite"
      ? [t("Deux équations : c'est une droite (ou un point si les trois coordonnées étaient fixées). Ici, deux coordonnées sont fixes et la troisième est libre.")]
      : nb === 1
        ? [t("Une seule équation : c'est un plan. Une seule variable y apparaît ; les deux autres sont libres.")]
        : [t("Une seule équation : c'est un plan. Une variable n'apparaît pas : elle peut prendre n'importe quelle valeur.")];
  return {
    id: "nature",
    libelle: "La nature de l'ensemble",
    consigne: [t("Que représente cet ensemble de points ?")],
    saisie: {
      type: "choix",
      options: e.natures.map((n, i) => ({ id: `n${i}`, fragments: [t(n.charAt(0).toUpperCase() + n.slice(1))] })),
      bonne: `n${e.bonneNature}`,
      messages: Object.fromEntries(
        e.natures.map((n, i) => [
          `n${i}`,
          n.includes("point") || n.includes("origine")
            ? "Dans l'espace, deux équations décrivent une droite : la coordonnée qui n'apparaît pas reste libre."
            : n.startsWith("une droite du plan")
              ? "Dans l'espace, une seule équation décrit un plan, pas une droite : la variable absente est libre."
              : s.genre === "plan" && n.includes("droite")
                ? "Une seule équation en x, y, z décrit un plan, pas une droite."
                : s.genre === "droite" && n.includes("plan")
                  ? "Deux équations : c'est l'intersection de deux plans, donc une droite."
                  : "Regarde quelles coordonnées sont fixées et lesquelles restent libres.",
        ]),
      ),
      explication: `C'est ${nature(s)}.`,
    },
    aide1: { texte: regle },
    aide2: { texte: aide2 },
    reponse: [t(`${nature(s).charAt(0).toUpperCase()}${nature(s).slice(1)}.`)],
    recap: [t(nature(s))],
    corrige: [utilise(undefined, regle), resultat(undefined, [l(ensembleL(s)), t(` : ${nature(s)}.`)]), piege(undefined, [t("Dans l'espace, « x = 2 » est un plan et { x = 1 ; y = 2 } une droite (dans le plan, ce seraient une droite et un point).")])],
  };
}

function etapePoint(e: E): EtapeA {
  const bon = e.points[e.bonPoint];
  return {
    id: "point",
    libelle: "Un point de l'ensemble",
    consigne: [t("Lequel de ces points appartient à cet ensemble ?")],
    saisie: {
      type: "choix",
      options: e.points.map((p, i) => ({ id: `p${i}`, fragments: [l(pointL(["P_1", "P_2", "P_3", "P_4"][i], p))] })),
      bonne: `p${e.bonPoint}`,
      messages: Object.fromEntries(e.points.map((_, i) => [`p${i}`, "Remplace x, y et z par les coordonnées du point : l'équation (ou une des deux) n'est pas vérifiée. L'ordre est toujours x, puis y, puis z."])),
      explication: "Seul ce point vérifie l'équation (ou les deux équations).",
    },
    aide1: { texte: [t("Un point appartient à l'ensemble quand ses coordonnées vérifient l'équation (ou les deux équations du système).")] },
    aide2: { texte: [t("Pour chaque point, remplace x, y et z dans "), l(ensembleL(e.ens)), t(". L'ordre des coordonnées est x, y, z.")] },
    reponse: [l(pointL(`P_${e.bonPoint + 1}`, bon))],
    recap: [l(pointL(`P_${e.bonPoint + 1}`, bon))],
    corrige: [calcul(undefined, [ligne(`${pointL(`P_${e.bonPoint + 1}`, bon)}\\ :\\ {${ensembleL(e.ens).replace(/x/g, `(${nbL(bon.x)})`).replace(/y/g, `(${nbL(bon.y)})`).replace(/z/g, `(${nbL(bon.z)})`)}}`, "vérifié")]), resultat(undefined, [l(pointL(`P_${e.bonPoint + 1}`, bon)), t(" appartient à l'ensemble.")])],
  };
}

function etapePlanEcrire(e: E): EtapeA {
  const i = e.axePlan;
  const k = [e.P.x, e.P.y, e.P.z][i];
  const s = e.ens as { genre: "plan"; n: V3; d: number };
  const faux = (j: number) => {
    const c = [0, 0, 0];
    c[j] = 1;
    return { coef: c, d: [e.P.x, e.P.y, e.P.z][j] };
  };
  const autres = [0, 1, 2].filter((j) => j !== i);
  return {
    id: "plan",
    libelle: "Le plan π",
    consigne: [t("Écris une équation cartésienne du plan π.")],
    saisie: {
      type: "equation",
      vars: ["x", "y", "z"],
      label: "Équation du plan π",
      labelLatex: "\\pi\\equiv",
      placeholder: "ex : 13x − 2y + 7z = 50",
      attendu: eq({ n: s.n, d: s.d }),
      leurres: autres.map((j) => [faux(j), `Ce plan est perpendiculaire à l'axe ${AXE_NOM[j]} : ce n'est pas la bonne coordonnée qui est fixée.`] as [{ coef: number[]; d: number }, string]),
      illisible: ILLISIBLE_A.plan("13x − 2y + 7z = 50"),
    },
    aide1: { texte: [t(e.formulation === "parallele" ? `Un plan parallèle au plan ${PLAN_NOM[i]} : tous ses points ont la même coordonnée ${AXES[i]}.` : `Un plan perpendiculaire à l'axe ${AXE_NOM[i]} est parallèle au plan ${PLAN_NOM[i]} : tous ses points ont la même coordonnée ${AXES[i]}.`)] },
    aide2: { texte: [t(`Lis la coordonnée ${AXES[i]} du point donné : c'est la valeur commune.`)] },
    reponse: [l(`\\pi\\equiv ${AXES[i]}=${nbL(k)}`)],
    recap: [l(`\\pi\\equiv ${AXES[i]}=${nbL(k)}`)],
    corrige: [utilise(undefined, [t(`Plan ${e.formulation === "parallele" ? `parallèle au plan ${PLAN_NOM[i]}` : `perpendiculaire à l'axe ${AXE_NOM[i]}`} : la coordonnée ${AXES[i]} est fixe.`)]), resultat(undefined, [l(`\\pi\\equiv ${AXES[i]}=${nbL(k)}`)])],
  };
}

function etapeDroiteEcrire(e: E): EtapeA {
  const j = e.axeDroite;
  const fixes = [0, 1, 2].filter((x) => x !== j);
  const q = [e.Q.x, e.Q.y, e.Q.z];
  const u = v3(j === 0 ? 1 : 0, j === 1 ? 1 : 0, j === 2 ? 1 : 0);
  const sys = `\\begin{cases}${fixes.map((x) => `${AXES[x]}=${nbL(q[x])}`).join("\\\\")}\\end{cases}`;
  return {
    id: "droite",
    libelle: "La droite d",
    consigne: [t("Écris des équations cartésiennes de la droite d : deux équations, une par case.")],
    saisie: { type: "droiteCart", A: e.Q, u, placeholders: EX_DROITE },
    aide1: { texte: [t(e.formulationDroite === "parallele" ? `La droite est parallèle à l'axe ${AXE_NOM[j]} : seule la coordonnée ${AXES[j]} varie, les deux autres sont fixes.` : `Une droite perpendiculaire au plan ${PLAN_NOM[j]} est parallèle à l'axe ${AXE_NOM[j]} : seule la coordonnée ${AXES[j]} varie.`)] },
    aide2: { texte: [t(`Lis les deux coordonnées de Q autres que ${AXES[j]} : chacune donne une équation.`)] },
    reponse: [l(`d\\equiv ${sys}`)],
    recap: [l(`d\\equiv ${sys}`)],
    corrige: [utilise(undefined, [t(`d est parallèle à l'axe ${AXE_NOM[j]} : ${AXES[j]} est libre, les deux autres coordonnées sont celles de Q.`)]), resultat(undefined, [l(`d\\equiv ${sys}`)]), piege(undefined, [t("Une droite de l'espace a deux équations ; une seule (x = …) décrirait un plan.")])],
  };
}

function etapeFigure(e: E): EtapeA {
  const s = e.ens;
  return {
    id: "equation",
    libelle: "L'équation",
    consigne: [t(s.genre === "plan" ? "Quelle équation caractérise le plan dessiné ?" : "Quel système d'équations caractérise la droite d dessinée ?")],
    saisie: {
      type: "choix",
      options: e.options.map((o, i) => ({ id: `o${i}`, fragments: [l(ensembleL(o))] })),
      bonne: `o${e.bonne}`,
      messages: Object.fromEntries(
        e.options.map((o, i) => [
          `o${i}`,
          o.genre !== s.genre ? (s.genre === "plan" ? "Deux équations décrivent une droite ; le dessin montre un plan." : "Une seule équation décrit un plan ; le dessin montre une droite.") : "Lis les graduations : x se lit sur l'axe qui vient vers toi (en bas à gauche), y vers la droite, z vers le haut.",
        ]),
      ),
      explication: "Lis sur la figure les coordonnées fixes (ou les points où le plan coupe les axes).",
    },
    aide1: { texte: regle },
    aide2: { texte: [t(s.genre === "plan" ? "Repère sur quels axes le plan s'appuie et les graduations où il les coupe." : "Suis les pointillés : ils mènent aux deux coordonnées fixes de la droite.")] },
    reponse: [l(ensembleL(s))],
    recap: [l(ensembleL(s))],
    corrige: [utilise(undefined, regle), resultat(undefined, [l(ensembleL(s)), t(` : ${nature(s)}.`)])],
  };
}

export function etapesEPa64(e: E): EtapeA[] {
  if (e.famille === "lire") return [etapeNature(e), etapePoint(e)];
  if (e.famille === "ecrire") return [etapePlanEcrire(e), etapeDroiteEcrire(e)];
  return [etapeFigure(e)];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "lire") return [t(`${nature(e.ens).charAt(0).toUpperCase()}${nature(e.ens).slice(1)} ; par exemple `), l(pointL("P", e.points[e.bonPoint])), t(".")];
  if (e.famille === "ecrire") {
    const j = e.axeDroite;
    const q = [e.Q.x, e.Q.y, e.Q.z];
    return [l(`\\pi\\equiv ${eqPlanL({ n: (e.ens as { n: V3 }).n, d: (e.ens as { d: number }).d })}`), t(" ; "), l(`d\\equiv\\begin{cases}${[0, 1, 2].filter((x) => x !== j).map((x) => `${AXES[x]}=${nbL(q[x])}`).join("\\\\")}\\end{cases}`)];
  }
  return [l(ensembleL(e.ens))];
}
